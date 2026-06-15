import db from '../db';
import type { Member } from '../../shared/types';

export function getAllMembers(search?: string): Member[] {
  let sql = `
    SELECT m.*, 
      (SELECT MAX(service_date) FROM service_records WHERE member_id = m.id) as last_visit_date
    FROM members m
  `;
  const params: any[] = [];
  
  if (search) {
    sql += ' WHERE m.name LIKE ? OR m.phone LIKE ? OR m.pet_name LIKE ? OR m.pet_breed LIKE ?';
    const searchTerm = `%${search}%`;
    params.push(searchTerm, searchTerm, searchTerm, searchTerm);
  }
  
  sql += ' ORDER BY m.created_at DESC';
  
  return db.prepare(sql).all(...params) as Member[];
}

export function getMemberById(id: number): Member | undefined {
  const member = db.prepare(`
    SELECT m.*, 
      (SELECT MAX(service_date) FROM service_records WHERE member_id = m.id) as last_visit_date
    FROM members m WHERE m.id = ?
  `).get(id) as Member | undefined;
  
  return member;
}

export function getMemberWithDetails(id: number) {
  const member = getMemberById(id);
  if (!member) return undefined;
  
  const rechargeLogs = db.prepare(`
    SELECT rl.*, rr.recharge_amount as rule_recharge_amount, rr.bonus_amount as rule_bonus_amount
    FROM recharge_logs rl
    LEFT JOIN recharge_rules rr ON rl.rule_id = rr.id
    WHERE rl.member_id = ?
    ORDER BY rl.created_at DESC
    LIMIT 20
  `).all(id);
  
  const serviceRecords = db.prepare(`
    SELECT sr.*, si.name as service_name, si.price as service_price
    FROM service_records sr
    LEFT JOIN service_items si ON sr.service_item_id = si.id
    WHERE sr.member_id = ?
    ORDER BY sr.service_date DESC
    LIMIT 20
  `).all(id);
  
  const appointments = db.prepare(`
    SELECT a.*, si.name as service_name, si.price as service_price, si.duration as service_duration
    FROM appointments a
    LEFT JOIN service_items si ON a.service_item_id = si.id
    WHERE a.member_id = ?
    ORDER BY a.appointment_date DESC, a.start_time DESC
    LIMIT 20
  `).all(id);
  
  return {
    member,
    rechargeLogs,
    serviceRecords,
    appointments
  };
}

export function createMember(data: Omit<Member, 'id' | 'created_at' | 'balance'> & { balance?: number }): number {
  const result = db.prepare(`
    INSERT INTO members (name, phone, pet_name, pet_breed, pet_gender, balance, remark)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    data.name,
    data.phone,
    data.pet_name || null,
    data.pet_breed || null,
    data.pet_gender || null,
    data.balance || 0,
    data.remark || null
  );
  
  return Number(result.lastInsertRowid);
}

export function updateMember(id: number, data: Partial<Omit<Member, 'id' | 'created_at'>>): boolean {
  const fields = Object.keys(data).filter(k => k !== 'id' && k !== 'created_at');
  if (fields.length === 0) return false;
  
  const setClause = fields.map(f => `${f} = ?`).join(', ');
  const values = fields.map(f => (data as any)[f]);
  values.push(id);
  
  const result = db.prepare(`UPDATE members SET ${setClause} WHERE id = ?`).run(...values);
  return result.changes > 0;
}

export function updateMemberBalance(id: number, newBalance: number): boolean {
  const result = db.prepare('UPDATE members SET balance = ? WHERE id = ?').run(newBalance, id);
  return result.changes > 0;
}
