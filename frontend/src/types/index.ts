export type Role = 'admin' | 'employee';
export type AppointmentStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export interface User {
  id: string;
  name: string;
  role: Role;
}

export interface Client {
  id: string;
  name: string;
  phone: string;
  email?: string;
  notes?: string;
  created_at: string;
}

export interface Service {
  id: string;
  name: string;
  price: number;
  duration_minutes: number;
}

export interface Appointment {
  id: string;
  client_id: string;
  service_id: string;
  employee_id: string;
  date: string;
  time: string;
  discount: number;
  status: AppointmentStatus;
  client_name?: string;
  service_name?: string;
  employee_name?: string;
  client_phone?: string;
  client_email?: string;
  delete_reason?: string;
  cancel_reason?: string;
  deleted_at?: string;
  deleted_by_name?: string;
  created_at?: string;
}

export interface InventoryItem {
  id: string;
  product_name: string;
  category: string;
  quantity: number;
  low_stock_limit: number;
}

export interface DashboardStats {
  today_clients: number;
  today_revenue: number;
  low_stock_count: number;
  best_employee: string;
}