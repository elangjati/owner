/**
 * Report Service
 * Handle all report-related queries
 * Ready untuk integration dengan database via Prisma
 */

import { Order, OrderItem } from '@/lib/types';
import { 
  getCompletedOrders,
  filterOrdersByMonthYear,
  filterOrdersByDate,
  calculateRevenueByMethod,
  getTopItems,
  generateMonthlyBreakdown,
  getAvailableYears,
  calculateTotalRevenue,
} from '@/lib/utils/calculations';

const MONTH_NAMES: Record<number, string> = {
  1: 'Januari',
  2: 'Februari',
  3: 'Maret',
  4: 'April',
  5: 'Mei',
  6: 'Juni',
  7: 'Juli',
  8: 'Agustus',
  9: 'September',
  10: 'Oktober',
  11: 'November',
  12: 'Desember',
};

interface GetReportParams {
  mode: 'monthly' | 'daily';
  year: number;
  month: number;
  date: string;
}

/**
 * Get comprehensive report data
 * 
 * Usage with Prisma:
 * const orders = await prisma.order.findMany({
 *   where: { status: 'completed' },
 *   include: { items: { include: { menu: true } } }
 * });
 * return generateReportData(orders, params);
 */
export async function generateReportData(
  orders: Order[],
  { mode, year, month, date }: GetReportParams
) {
  // Get completed orders
  const completedOrders = getCompletedOrders(orders);

  // Filter by mode
  let filteredOrders: Order[];
  let periodLabel: string;

  if (mode === 'daily') {
    const dateObj = new Date(date);
    filteredOrders = filterOrdersByDate(completedOrders, dateObj);
    periodLabel = dateObj.toLocaleDateString('id-ID', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } else {
    filteredOrders = filterOrdersByMonthYear(completedOrders, year, month);
    periodLabel = `${MONTH_NAMES[month]} ${year}`;
  }

  // Calculate summary
  const totalOrders = filteredOrders.length;
  const totalRevenue = calculateTotalRevenue(filteredOrders);

  // Revenue by payment method
  const revenueByMethod = calculateRevenueByMethod(filteredOrders);
  const tunaiRevenue = revenueByMethod.tunai?.total_revenue || 0;
  const qrisRevenue = revenueByMethod.qris?.total_revenue || 0;
  const tunaiOrders = revenueByMethod.tunai?.total_orders || 0;
  const qrisOrders = revenueByMethod.qris?.total_orders || 0;

  // Top items
  const allOrderItems = filteredOrders.flatMap(order => order.items || []);
  const topItems = getTopItems(allOrderItems, 5);

  // Monthly breakdown (for monthly view)
  const monthlyData = mode === 'monthly' ? generateMonthlyBreakdown(completedOrders, year) : undefined;

  // Available years
  const years = getAvailableYears(orders);

  return {
    summary: {
      total_orders: totalOrders,
      total_revenue: totalRevenue,
    },
    revenueByMethod: {
      tunai: revenueByMethod.tunai,
      qris: revenueByMethod.qris,
    },
    tunaiRevenue,
    qrisRevenue,
    tunaiOrders,
    qrisOrders,
    topItems,
    monthlyData,
    completedOrders: filteredOrders.slice(0, 50),
    years,
    periodLabel,
    mode,
  };
}

/**
 * Format currency untuk display
 */
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(value);
}

/**
 * Export report to CSV
 * Nanti bisa implement untuk download
 */
export function exportReportToCSV(
  orders: Order[],
  filename: string
): string {
  const headers = ['No', 'ID', 'Tanggal', 'Pelanggan', 'Item', 'Total', 'Metode Bayar'];
  const rows = orders.map((order, idx) => [
    idx + 1,
    order.id,
    new Date(order.created_at).toLocaleString('id-ID'),
    order.customer_name,
    order.items?.map(i => `${i.menu?.name || 'Unknown'} x${i.quantity}`).join(', ') || '',
    order.total_price,
    order.payment_method || '-',
  ]);

  const csv = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(',')),
  ].join('\n');

  return csv;
}
