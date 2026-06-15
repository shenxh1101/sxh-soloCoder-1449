import db from '../db';
import type { ServiceRecord } from '../../shared/types';
import { updateMemberBalance } from './memberService';
import { updateAppointmentStatus } from './appointmentService';

export function getServiceRecords(memberId?: number, startDate?: string, endDate?: string): ServiceRecord[] {
  let sql = `
    SELECT sr.*, m.name as member_name, m.phone as member_phone,
           m.pet_name, si.name as service_name, si.price as service_price
    FROM service_records sr
    LEFT JOIN members m ON sr.member_id = m.id
    LEFT JOIN service_items si ON sr.service_item_id = si.id
  `;
  
  const params: any[] = [];
  const conditions: string[] = [];
  
  if (memberId) {
    conditions.push('sr.member_id = ?');
    params.push(memberId);
  }
  
  if (startDate && endDate) {
    conditions.push('DATE(sr.service_date) BETWEEN ? AND ?');
    params.push(startDate, endDate);
  }
  
  if (conditions.length > 0) {
    sql += ' WHERE ' + conditions.join(' AND ');
  }
  
  sql += ' ORDER BY sr.service_date DESC LIMIT 100';
  
  return db.prepare(sql).all(...params) as ServiceRecord[];
}

export function getServiceRecordById(id: number): ServiceRecord | undefined {
  return db.prepare(`
    SELECT sr.*, m.name as member_name, m.phone as member_phone,
           m.pet_name, si.name as service_name, si.price as service_price
    FROM service_records sr
    LEFT JOIN members m ON sr.member_id = m.id
    LEFT JOIN service_items si ON sr.service_item_id = si.id
    WHERE sr.id = ?
  `).get(id) as ServiceRecord | undefined;
}

export function completeService(data: {
  appointment_id: number;
  shampoo_used?: string | null;
  pet_behavior?: string | null;
  remark?: string | null;
}): {
  success: boolean;
  newBalance?: number;
  error?: string;
} {
  const appointment = db.prepare(`
    SELECT a.*, m.balance as member_balance, si.price as service_price
    FROM appointments a
    LEFT JOIN members m ON a.member_id = m.id
    LEFT JOIN service_items si ON a.service_item_id = si.id
    WHERE a.id = ?
  `).get(data.appointment_id) as any;
  
  if (!appointment) {
    return { success: false, error: '预约不存在' };
  }
  
  if (appointment.status === 'completed') {
    return { success: false, error: '该服务已完成' };
  }
  
  if (appointment.member_balance < appointment.service_price) {
    return { success: false, error: '余额不足，请先充值' };
  }
  
  const newBalance = appointment.member_balance - appointment.service_price;
  
  const updateBalanceResult = updateMemberBalance(appointment.member_id, newBalance);
  if (!updateBalanceResult) {
    return { success: false, error: '更新余额失败' };
  }
  
  db.prepare(`
    INSERT INTO service_records (
      appointment_id, member_id, service_item_id, 
      shampoo_used, pet_behavior, amount_charged, 
      balance_after, remark
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    data.appointment_id,
    appointment.member_id,
    appointment.service_item_id,
    data.shampoo_used || null,
    data.pet_behavior || null,
    appointment.service_price,
    newBalance,
    data.remark || null
  );
  
  updateAppointmentStatus(data.appointment_id, 'completed');
  
  return { success: true, newBalance };
}

export function createServiceRecordWithoutAppointment(data: {
  member_id: number;
  service_item_id: number;
  shampoo_used?: string | null;
  pet_behavior?: string | null;
  remark?: string | null;
}): {
  success: boolean;
  newBalance?: number;
  error?: string;
} {
  const member = db.prepare('SELECT balance FROM members WHERE id = ?').get(data.member_id) as any;
  const serviceItem = db.prepare('SELECT price FROM service_items WHERE id = ?').get(data.service_item_id) as any;
  
  if (!member) {
    return { success: false, error: '会员不存在' };
  }
  
  if (!serviceItem) {
    return { success: false, error: '服务项目不存在' };
  }
  
  if (member.balance < serviceItem.price) {
    return { success: false, error: '余额不足，请先充值' };
  }
  
  const newBalance = member.balance - serviceItem.price;
  
  const updateBalanceResult = updateMemberBalance(data.member_id, newBalance);
  if (!updateBalanceResult) {
    return { success: false, error: '更新余额失败' };
  }
  
  db.prepare(`
    INSERT INTO service_records (
      member_id, service_item_id, shampoo_used, 
      pet_behavior, amount_charged, balance_after, remark
    ) VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    data.member_id,
    data.service_item_id,
    data.shampoo_used || null,
    data.pet_behavior || null,
    serviceItem.price,
    newBalance,
    data.remark || null
  );
  
  return { success: true, newBalance };
}
