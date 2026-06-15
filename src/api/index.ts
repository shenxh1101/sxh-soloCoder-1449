import api from './client';
import type {
  Member,
  Appointment,
  ServiceItem,
  RechargeRule,
  RechargeLog,
  ServiceRecord,
  DashboardData,
  MonthlyReportItem,
  ServiceRankingItem,
  ConflictCheckResult,
  CreateAppointmentData,
  CreateMemberData,
  CompleteServiceData,
} from '../types';

export const memberApi = {
  getAll: (search?: string) =>
    api.get<Member[]>('/members', { params: { search } }).then(r => r.data),
  
  getById: (id: number) =>
    api.get<{ member: Member; rechargeLogs: RechargeLog[]; serviceRecords: ServiceRecord[]; appointments: Appointment[] }>(`/members/${id}`).then(r => r.data),
  
  create: (data: CreateMemberData) =>
    api.post<{ success: boolean; id: number }>('/members', data).then(r => r.data),
  
  update: (id: number, data: Partial<Member>) =>
    api.put<{ success: boolean }>(`/members/${id}`, data).then(r => r.data),
  
  recharge: (id: number, amount: number) =>
    api.post<{ success: boolean; bonus: number; newBalance: number; error?: string }>(`/recharge/member/${id}`, { amount }).then(r => r.data),
};

export const appointmentApi = {
  getAll: (params?: { date?: string; startDate?: string; endDate?: string }) =>
    api.get<Appointment[]>('/appointments', { params }).then(r => r.data),
  
  getById: (id: number) =>
    api.get<Appointment>(`/appointments/${id}`).then(r => r.data),
  
  checkConflict: (params: { date: string; startTime: string; endTime: string; excludeId?: number }) =>
    api.get<ConflictCheckResult>('/appointments/check-conflict', { params }).then(r => r.data),
  
  create: (data: CreateAppointmentData) =>
    api.post<{ success: boolean; id?: number; conflict?: ConflictCheckResult; error?: string }>('/appointments', data).then(r => r.data),
  
  update: (id: number, data: Partial<Appointment>) =>
    api.put<{ success: boolean; conflict?: ConflictCheckResult; error?: string }>(`/appointments/${id}`, data).then(r => r.data),
  
  delete: (id: number) =>
    api.delete<{ success: boolean }>(`/appointments/${id}`).then(r => r.data),
};

export const serviceItemApi = {
  getAll: () =>
    api.get<ServiceItem[]>('/service-items').then(r => r.data),
  
  create: (data: Omit<ServiceItem, 'id'>) =>
    api.post<{ success: boolean; id: number }>('/service-items', data).then(r => r.data),
  
  update: (id: number, data: Partial<ServiceItem>) =>
    api.put<{ success: boolean }>(`/service-items/${id}`, data).then(r => r.data),
  
  delete: (id: number) =>
    api.delete<{ success: boolean }>(`/service-items/${id}`).then(r => r.data),
};

export const rechargeApi = {
  getRules: (activeOnly = true) =>
    api.get<RechargeRule[]>('/recharge/rules', { params: { activeOnly } }).then(r => r.data),
  
  createRule: (data: Omit<RechargeRule, 'id'>) =>
    api.post<{ success: boolean; id: number }>('/recharge/rules', data).then(r => r.data),
  
  updateRule: (id: number, data: Partial<RechargeRule>) =>
    api.put<{ success: boolean }>(`/recharge/rules/${id}`, data).then(r => r.data),
  
  deleteRule: (id: number) =>
    api.delete<{ success: boolean }>(`/recharge/rules/${id}`).then(r => r.data),
  
  calculateBonus: (amount: number) =>
    api.get<{ ruleId: number | null; bonus: number }>('/recharge/calculate-bonus', { params: { amount } }).then(r => r.data),
  
  getLogs: (memberId?: number) =>
    api.get<RechargeLog[]>('/recharge/logs', { params: { memberId } }).then(r => r.data),
};

export const serviceRecordApi = {
  getAll: (params?: { memberId?: number; startDate?: string; endDate?: string }) =>
    api.get<ServiceRecord[]>('/service-records', { params }).then(r => r.data),
  
  getById: (id: number) =>
    api.get<ServiceRecord>(`/service-records/${id}`).then(r => r.data),
  
  complete: (data: CompleteServiceData) =>
    api.post<{ success: boolean; newBalance?: number; error?: string }>('/service-records/complete', data).then(r => r.data),
  
  create: (data: { member_id: number; service_item_id: number; shampoo_used?: string; pet_behavior?: string; remark?: string }) =>
    api.post<{ success: boolean; newBalance?: number; error?: string }>('/service-records', data).then(r => r.data),
};

export const reportApi = {
  getDashboard: () =>
    api.get<DashboardData>('/reports/dashboard').then(r => r.data),
  
  getMonthlyReport: (month?: string) =>
    api.get<MonthlyReportItem[]>('/reports/monthly', { params: { month } }).then(r => r.data),
  
  getServiceRanking: (month?: string) =>
    api.get<ServiceRankingItem[]>('/reports/service-ranking', { params: { month } }).then(r => r.data),
  
  getMonthlyTrend: (months?: number) =>
    api.get<{ month: string; revenue: number; count: number }[]>('/reports/monthly-trend', { params: { months } }).then(r => r.data),
};
