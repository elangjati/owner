// Database Models Types
export interface Order {
  id: number;
  customer_name: string;
  table_number?: string;
  notes?: string;
  total_price: number;
  status: 'pending' | 'processing' | 'completed' | 'cancelled';
  payment_method?: 'tunai' | 'qris';
  created_at: string;
  updated_at: string;
  items?: OrderItem[];
}

export interface OrderItem {
  id: number;
  order_id: number;
  menu_id: number;
  quantity: number;
  price: number;
  created_at: string;
  updated_at: string;
  menu?: Menu;
}

export interface Menu {
  id: number;
  name: string;
  description?: string;
  price: number;
  image?: string;
  category: string;
  is_available: boolean;
  created_at: string;
  updated_at: string;
}

// Report Summary
export interface ReportSummary {
  total_orders: number;
  total_revenue: number;
}

// Revenue Breakdown
export interface RevenueByMethod {
  payment_method: 'tunai' | 'qris';
  total_orders: number;
  total_revenue: number;
}

// Top Items
export interface TopItem {
  menu_id: number;
  total_qty: number;
  total_revenue: number;
  menu: {
    id: number;
    name: string;
  };
}

// Report Response
export interface ReportData {
  summary: ReportSummary;
  revenueByMethod: {
    tunai: RevenueByMethod | null;
    qris: RevenueByMethod | null;
  };
  topItems: TopItem[];
  monthlyData?: Array<{
    month: number;
    total_orders: number;
    total_revenue: number;
  }>;
  completedOrders: Order[];
  years: number[];
  periodLabel: string;
}

// Dashboard Stats
export interface DashboardStats {
  todayOrders: number;
  todayRevenue: number;
  pendingOrders: number;
  totalMenus: number;
  recentOrders: Order[];
}
