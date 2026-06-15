import db from '../db';
import type { DashboardData, MonthlyReportItem, ServiceRankingItem } from '../../shared/types';

export function getDashboardData(): DashboardData {
  const today = new Date().toISOString().split('T')[0];
  const thisMonth = new Date().toISOString().slice(0, 7);
  
  const todayAppointments = db.prepare(`
    SELECT COUNT(*) as count FROM appointments 
    WHERE appointment_date = ? AND status IN ('confirmed', 'pending')
  `).get(today) as { count: number };
  
  const pendingServices = db.prepare(`
    SELECT COUNT(*) as count FROM appointments 
    WHERE status = 'confirmed' OR status = 'pending'
  `).get() as { count: number };
  
  const monthlyRevenue = db.prepare(`
    SELECT COALESCE(SUM(amount_charged), 0) as total 
    FROM service_records 
    WHERE strftime('%Y-%m', service_date) = ?
  `).get(thisMonth) as { total: number };
  
  const totalMembers = db.prepare('SELECT COUNT(*) as count FROM members').get() as { count: number };
  
  const todayList = db.prepare(`
    SELECT a.*, m.name as member_name, m.pet_name, 
           si.name as service_name, si.duration as service_duration
    FROM appointments a
    LEFT JOIN members m ON a.member_id = m.id
    LEFT JOIN service_items si ON a.service_item_id = si.id
    WHERE a.appointment_date = ?
    ORDER BY a.start_time ASC
  `).all(today);
  
  return {
    todayAppointments: todayAppointments.count,
    pendingServices: pendingServices.count,
    monthlyRevenue: monthlyRevenue.total,
    totalMembers: totalMembers.count,
    todayList
  };
}

export function getMonthlyReport(yearMonth: string): MonthlyReportItem[] {
  return db.prepare(`
    SELECT 
      sr.service_item_id,
      si.name as service_name,
      COUNT(*) as count,
      COALESCE(SUM(sr.amount_charged), 0) as revenue
    FROM service_records sr
    LEFT JOIN service_items si ON sr.service_item_id = si.id
    WHERE strftime('%Y-%m', sr.service_date) = ?
    GROUP BY sr.service_item_id, si.name
    ORDER BY revenue DESC
  `).all(yearMonth) as MonthlyReportItem[];
}

export function getServiceRanking(yearMonth?: string): ServiceRankingItem[] {
  let sql = `
    SELECT 
      sr.service_item_id,
      si.name as service_name,
      COUNT(*) as count,
      COALESCE(SUM(sr.amount_charged), 0) as revenue
    FROM service_records sr
    LEFT JOIN service_items si ON sr.service_item_id = si.id
  `;
  
  const params: any[] = [];
  if (yearMonth) {
    sql += " WHERE strftime('%Y-%m', sr.service_date) = ?";
    params.push(yearMonth);
  }
  
  sql += `
    GROUP BY sr.service_item_id, si.name
    ORDER BY revenue DESC
  `;
  
  const results = db.prepare(sql).all(...params) as any[];
  
  const totalRevenue = results.reduce((sum, r) => sum + r.revenue, 0);
  
  return results.map(r => ({
    ...r,
    percentage: totalRevenue > 0 ? Math.round((r.revenue / totalRevenue) * 100) : 0
  }));
}

export function getMonthlyTrend(months: number = 6) {
  const result = db.prepare(`
    SELECT 
      strftime('%Y-%m', service_date) as month,
      COALESCE(SUM(amount_charged), 0) as revenue,
      COUNT(*) as count
    FROM service_records
    WHERE service_date >= date('now', '-' || ? || ' months')
    GROUP BY strftime('%Y-%m', service_date)
    ORDER BY month ASC
  `).all(months);
  
  return result;
}
