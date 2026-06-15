import db from '../db';
import type { RechargeRule, RechargeLog } from '../../shared/types';

export function getRechargeRules(activeOnly = true): RechargeRule[] {
  let sql = 'SELECT * FROM recharge_rules';
  if (activeOnly) {
    sql += ' WHERE is_active = 1';
  }
  sql += ' ORDER BY recharge_amount DESC';
  return db.prepare(sql).all() as RechargeRule[];
}

export function createRechargeRule(data: Omit<RechargeRule, 'id'>): number {
  const result = db.prepare(`
    INSERT INTO recharge_rules (recharge_amount, bonus_amount, is_active)
    VALUES (?, ?, ?)
  `).run(data.recharge_amount, data.bonus_amount, data.is_active);
  return Number(result.lastInsertRowid);
}

export function updateRechargeRule(id: number, data: Partial<Omit<RechargeRule, 'id'>>): boolean {
  const fields = Object.keys(data).filter(k => k !== 'id');
  if (fields.length === 0) return false;
  
  const setClause = fields.map(f => `${f} = ?`).join(', ');
  const values = fields.map(f => (data as any)[f]);
  values.push(id);
  
  const result = db.prepare(`UPDATE recharge_rules SET ${setClause} WHERE id = ?`).run(...values);
  return result.changes > 0;
}

export function deleteRechargeRule(id: number): boolean {
  const result = db.prepare('DELETE FROM recharge_rules WHERE id = ?').run(id);
  return result.changes > 0;
}

export function calculateBonus(amount: number): { ruleId: number | null; bonus: number } {
  const rules = getRechargeRules(true);
  
  for (const rule of rules) {
    if (amount >= rule.recharge_amount) {
      return { ruleId: rule.id, bonus: rule.bonus_amount };
    }
  }
  
  return { ruleId: null, bonus: 0 };
}

export function rechargeMember(memberId: number, amount: number): { 
  success: boolean; 
  bonus?: number; 
  newBalance?: number;
  error?: string;
} {
  const member = db.prepare('SELECT * FROM members WHERE id = ?').get(memberId) as any;
  if (!member) {
    return { success: false, error: '会员不存在' };
  }
  
  const { ruleId, bonus } = calculateBonus(amount);
  const newBalance = member.balance + amount + bonus;
  
  const updateResult = db.prepare('UPDATE members SET balance = ? WHERE id = ?').run(newBalance, memberId);
  if (updateResult.changes === 0) {
    return { success: false, error: '更新余额失败' };
  }
  
  db.prepare(`
    INSERT INTO recharge_logs (member_id, rule_id, recharge_amount, bonus_amount, balance_after)
    VALUES (?, ?, ?, ?, ?)
  `).run(memberId, ruleId, amount, bonus, newBalance);
  
  return { success: true, bonus, newBalance };
}

export function getRechargeLogs(memberId?: number): RechargeLog[] {
  let sql = `
    SELECT rl.*, m.name as member_name, m.phone as member_phone,
           rr.recharge_amount as rule_recharge, rr.bonus_amount as rule_bonus
    FROM recharge_logs rl
    LEFT JOIN members m ON rl.member_id = m.id
    LEFT JOIN recharge_rules rr ON rl.rule_id = rr.id
  `;
  
  const params: any[] = [];
  if (memberId) {
    sql += ' WHERE rl.member_id = ?';
    params.push(memberId);
  }
  
  sql += ' ORDER BY rl.created_at DESC LIMIT 100';
  
  return db.prepare(sql).all(...params) as RechargeLog[];
}
