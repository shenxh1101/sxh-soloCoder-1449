export * from '../../shared/types';

export type AppointmentStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export interface CreateAppointmentData {
  member_id: number;
  service_item_id: number;
  appointment_date: string;
  start_time: string;
  end_time: string;
  status?: AppointmentStatus;
  remark?: string;
}

export interface CreateMemberData {
  name: string;
  phone: string;
  pet_name?: string;
  pet_breed?: string;
  pet_gender?: string;
  balance?: number;
  remark?: string;
}

export interface CompleteServiceData {
  appointment_id: number;
  shampoo_used?: string;
  pet_behavior?: string;
  remark?: string;
}

export interface ToastMessage {
  id: number;
  type: 'success' | 'error' | 'info';
  message: string;
}
