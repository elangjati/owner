import { Order, OrderItem, Menu, ReportSummary, RevenueByMethod, TopItem } from '@/lib/types';

/**
 * Calculate total revenue for orders
 */
export function calculateTotalRevenue(orders: Order[]): number {
  return orders.reduce((sum, order) => sum + (order.total_price || 0), 0);
}

/**
 * Calculate total orders count
 */
export function countOrders(orders: Order[]): number {
  return orders.length;
}

/**
 * Calculate revenue by payment method
 */
export function calculateRevenueByMethod(orders: Order[]): {
  tunai: RevenueByMethod | null;
  qris: RevenueByMethod | null;
} {
  const tunaiOrders = orders.filter(o => o.payment_method === 'tunai');
  const qrisOrders = orders.filter(o => o.payment_method === 'qris');

  return {
    tunai: tunaiOrders.length > 0 ? {
      payment_method: 'tunai',
      total_orders: tunaiOrders.length,
      total_revenue: calculateTotalRevenue(tunaiOrders),
    } : null,
    qris: qrisOrders.length > 0 ? {
      payment_method: 'qris',
      total_orders: qrisOrders.length,
      total_revenue: calculateTotalRevenue(qrisOrders),
    } : null,
  };
}

/**
 * Get top N selling items
 */
export function getTopItems(orderItems: OrderItem[], limit: number = 5): TopItem[] {
  // Group items by menu_id and sum quantities
  const groupedByMenu = new Map<number, { total_qty: number; total_revenue: number; menu?: any }>();

  orderItems.forEach(item => {
    const existing = groupedByMenu.get(item.menu_id);
    const itemRevenue = item.price * item.quantity;

    if (existing) {
      groupedByMenu.set(item.menu_id, {
        total_qty: existing.total_qty + item.quantity,
        total_revenue: existing.total_revenue + itemRevenue,
        menu: existing.menu,
      });
    } else {
      groupedByMenu.set(item.menu_id, {
        total_qty: item.quantity,
        total_revenue: itemRevenue,
        menu: item.menu,
      });
    }
  });

  // Convert to array and sort by quantity DESC
  const sorted = Array.from(groupedByMenu.entries())
    .map(([menu_id, data]) => ({
      menu_id,
      total_qty: data.total_qty,
      total_revenue: data.total_revenue,
      menu: data.menu || { id: menu_id, name: 'Menu dihapus' },
    }))
    .sort((a, b) => b.total_qty - a.total_qty)
    .slice(0, limit);

  return sorted;
}

/**
 * Filter orders by date range
 */
export function filterOrdersByDateRange(
  orders: Order[],
  startDate: Date,
  endDate: Date
): Order[] {
  return orders.filter(order => {
    const orderDate = new Date(order.created_at);
    return orderDate >= startDate && orderDate <= endDate;
  });
}

/**
 * Filter orders by year and month
 */
export function filterOrdersByMonthYear(
  orders: Order[],
  year: number,
  month: number
): Order[] {
  return orders.filter(order => {
    const orderDate = new Date(order.created_at);
    return orderDate.getFullYear() === year && orderDate.getMonth() === month - 1;
  });
}

/**
 * Filter orders by date (daily)
 */
export function filterOrdersByDate(
  orders: Order[],
  date: Date
): Order[] {
  return orders.filter(order => {
    const orderDate = new Date(order.created_at);
    return orderDate.toDateString() === date.toDateString();
  });
}

/**
 * Filter completed orders only
 */
export function getCompletedOrders(orders: Order[]): Order[] {
  return orders.filter(order => order.status === 'completed');
}

/**
 * Generate monthly breakdown data
 */
export function generateMonthlyBreakdown(
  orders: Order[],
  year: number
): Array<{ month: number; total_orders: number; total_revenue: number }> {
  const monthsData = Array.from({ length: 12 }, (_, i) => ({
    month: i + 1,
    total_orders: 0,
    total_revenue: 0,
  }));

  const filteredOrders = orders.filter(
    order => new Date(order.created_at).getFullYear() === year
  );

  filteredOrders.forEach(order => {
    const month = new Date(order.created_at).getMonth();
    monthsData[month].total_orders += 1;
    monthsData[month].total_revenue += order.total_price;
  });

  return monthsData;
}

/**
 * Get available years from orders
 */
export function getAvailableYears(orders: Order[]): number[] {
  const years = new Set<number>();
  
  orders.forEach(order => {
    years.add(new Date(order.created_at).getFullYear());
  });

  if (years.size === 0) {
    years.add(new Date().getFullYear());
  }

  return Array.from(years).sort((a, b) => b - a);
}

/**
 * Format currency to Indonesian Rupiah
 */
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(value);
}

/**
 * Calculate average revenue per order
 */
export function calculateAverageRevenuePerOrder(totalRevenue: number, totalOrders: number): number {
  if (totalOrders === 0) return 0;
  return totalRevenue / totalOrders;
}
