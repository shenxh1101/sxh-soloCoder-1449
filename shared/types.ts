export interface Member {
  id: number;
  name: string;
  phone: string;
  pet_name: string | null;
  pet_breed: string | null;
  pet_gender: string | null;
  balance: number;
  remark: string | null;
  created_at: string;
  last_visit_date?: string | null;
}

export interface ServiceItem {
  id: number;
  name: string;
  price: number;
  duration: number;
  description: string | null;
}

export interface RechargeRule {
  id: number;
  recharge_amount: number;
  bonus_amount: number;
  is_active: number;
}

export interface Appointment {
  id: number;
  member_id: number;
  service_item_id: number;
  appointment_date: string;
  start_time: string;
  end_time: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  remark: string | null;
  created_at: string;
  member?: Member;
  service_item?: ServiceItem;
}

export interface RechargeLog {
  id: number;
  member_id: number;
  rule_id: number | null;
  recharge_amount: number;
  bonus_amount: number;
  balance_after: number;
  created_at: string;
  member?: Member;
  rule?: RechargeRule;
}

export interface ServiceRecord {
  id: number;
  appointment_id: number | null;
  member_id: number;
  service_item_id: number;
  shampoo_used: string | null;
  pet_behavior: string | null;
  amount_charged: number;
  balance_after: number;
  service_date: string;
  remark: string | null;
  member?: Member;
  service_item?: ServiceItem;
  appointment?: Appointment;
}

export interface DashboardData {
  todayAppointments: number;
  pendingServices: number;
  monthlyRevenue: number;
  totalMembers: number;
  todayList: Appointment[];
}

export interface MonthlyReportItem {
  service_item_id: number;
  service_name: string;
  count: number;
  revenue: number;
}

export interface ServiceRankingItem {
  service_item_id: number;
  service_name: string;
  count: number;
  revenue: number;
  percentage: number;
}

export interface ConflictCheckResult {
  hasConflict: boolean;
  conflictingAppointment?: Appointment;
}
