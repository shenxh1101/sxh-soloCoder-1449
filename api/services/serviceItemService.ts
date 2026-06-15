import db from '../db';
import type { ServiceItem } from '../../shared/types';

export function getServiceItems(): ServiceItem[] {
  return db.prepare('SELECT * FROM service_items ORDER BY price ASC').all() as ServiceItem[];
}

export function getServiceItemById(id: number): ServiceItem | undefined {
  return db.prepare('SELECT * FROM service_items WHERE id = ?').get(id) as ServiceItem | undefined;
}

export function createServiceItem(data: Omit<ServiceItem, 'id'>): number {
  const result = db.prepare(`
    INSERT INTO service_items (name, price, duration, description)
    VALUES (?, ?, ?, ?)
  `).run(data.name, data.price, data.duration, data.description || null);
  return Number(result.lastInsertRowid);
}

export function updateServiceItem(id: number, data: Partial<Omit<ServiceItem, 'id'>>): boolean {
  const fields = Object.keys(data).filter(k => k !== 'id');
  if (fields.length === 0) return false;
  
  const setClause = fields.map(f => `${f} = ?`).join(', ');
  const values = fields.map(f => (data as any)[f]);
  values.push(id);
  
  const result = db.prepare(`UPDATE service_items SET ${setClause} WHERE id = ?`).run(...values);
  return result.changes > 0;
}

export function deleteServiceItem(id: number): boolean {
  const result = db.prepare('DELETE FROM service_items WHERE id = ?').run(id);
  return result.changes > 0;
}
