import db from '../db';
import type { Appointment, ConflictCheckResult } from '../../shared/types';

export function checkConflict(
  date: string,
  startTime: string,
  endTime: string,
  excludeId?: number
): ConflictCheckResult {
  const sql = `
    SELECT a.*, m.name as member_name, m.pet_name, si.name as service_name
    FROM appointments a
    LEFT JOIN members m ON a.member_id = m.id
    LEFT JOIN service_items si ON a.service_item_id = si.id
    WHERE a.appointment_date = ?
    AND a.status IN ('confirmed', 'pending')
    AND a.id != ?
  `;
  
  const appointments = db.prepare(sql).all(date, excludeId || 0) as Appointment[];
  
  for (const apt of appointments) {
    if (startTime < apt.end_time && endTime > apt.start_time) {
      return {
        hasConflict: true,
        conflictingAppointment: apt
      };
    }
  }
  
  return { hasConflict: false };
}

export function getAppointments(date?: string, startDate?: string, endDate?: string): Appointment[] {
  let sql = `
    SELECT a.*, m.name as member_name, m.phone as member_phone, 
           m.pet_name, m.pet_breed, si.name as service_name, 
           si.price as service_price, si.duration as service_duration
    FROM appointments a
    LEFT JOIN members m ON a.member_id = m.id
    LEFT JOIN service_items si ON a.service_item_id = si.id
  `;
  
  const params: any[] = [];
  const conditions: string[] = [];
  
  if (date) {
    conditions.push('a.appointment_date = ?');
    params.push(date);
  }
  
  if (startDate && endDate) {
    conditions.push('a.appointment_date BETWEEN ? AND ?');
    params.push(startDate, endDate);
  }
  
  if (conditions.length > 0) {
    sql += ' WHERE ' + conditions.join(' AND ');
  }
  
  sql += ' ORDER BY a.appointment_date DESC, a.start_time DESC';
  
  return db.prepare(sql).all(...params) as Appointment[];
}

export function getAppointmentById(id: number): Appointment | undefined {
  const apt = db.prepare(`
    SELECT a.*, m.name as member_name, m.phone as member_phone,
           m.pet_name, m.pet_breed, m.balance as member_balance,
           si.name as service_name, si.price as service_price, 
           si.duration as service_duration
    FROM appointments a
    LEFT JOIN members m ON a.member_id = m.id
    LEFT JOIN service_items si ON a.service_item_id = si.id
    WHERE a.id = ?
  `).get(id) as Appointment | undefined;
  
  return apt;
}

export function createAppointment(data: {
  member_id: number;
  service_item_id: number;
  appointment_date: string;
  start_time: string;
  end_time: string;
  status?: string;
  remark?: string | null;
}): { success: boolean; id?: number; conflict?: ConflictCheckResult } {
  const conflict = checkConflict(
    data.appointment_date,
    data.start_time,
    data.end_time
  );
  
  if (conflict.hasConflict) {
    return { success: false, conflict };
  }
  
  const result = db.prepare(`
    INSERT INTO appointments (member_id, service_item_id, appointment_date, start_time, end_time, status, remark)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    data.member_id,
    data.service_item_id,
    data.appointment_date,
    data.start_time,
    data.end_time,
    data.status || 'confirmed',
    data.remark || null
  );
  
  return { success: true, id: Number(result.lastInsertRowid) };
}

export function updateAppointment(id: number, data: Partial<Omit<Appointment, 'id' | 'created_at'>>): { success: boolean; conflict?: ConflictCheckResult } {
  const existing = getAppointmentById(id);
  if (!existing) {
    return { success: false };
  }
  
  const date = data.appointment_date || existing.appointment_date;
  const startTime = data.start_time || existing.start_time;
  const endTime = data.end_time || existing.end_time;
  
  if (data.appointment_date || data.start_time || data.end_time) {
    const conflict = checkConflict(date, startTime, endTime, id);
    if (conflict.hasConflict) {
      return { success: false, conflict };
    }
  }
  
  const fields = Object.keys(data).filter(k => k !== 'id' && k !== 'created_at');
  if (fields.length === 0) return { success: true };
  
  const setClause = fields.map(f => `${f} = ?`).join(', ');
  const values = fields.map(f => (data as any)[f]);
  values.push(id);
  
  const result = db.prepare(`UPDATE appointments SET ${setClause} WHERE id = ?`).run(...values);
  return { success: result.changes > 0 };
}

export function deleteAppointment(id: number): boolean {
  const result = db.prepare('DELETE FROM appointments WHERE id = ?').run(id);
  return result.changes > 0;
}

export function updateAppointmentStatus(id: number, status: string): boolean {
  const result = db.prepare('UPDATE appointments SET status = ? WHERE id = ?').run(status, id);
  return result.changes > 0;
}
