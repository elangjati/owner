import { NextRequest, NextResponse } from 'next/server';
import { mockOrders } from '@/lib/mockData';

interface ProductSummary {
  name: string;
  qty: number;
  revenue: number;
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const dateParam = searchParams.get('date');

    // Get date (default to today)
    let targetDate = new Date();
    if (dateParam) {
      const parts = dateParam.split('-');
      targetDate = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
    }
    targetDate.setHours(0, 0, 0, 0);

    const nextDay = new Date(targetDate);
    nextDay.setDate(nextDay.getDate() + 1);

    // Filter completed orders for the date
    const orders = mockOrders.filter((order) => {
      const orderDate = new Date(order.created_at);
      orderDate.setHours(0, 0, 0, 0);
      return orderDate.getTime() === targetDate.getTime() && order.status === 'completed';
    });

    // Calculate product summary
    const productMap = new Map<string, ProductSummary>();
    orders.forEach((order) => {
      order.items?.forEach((item) => {
        const productName = item.menu?.name || 'Unknown Menu';
        if (!productMap.has(productName)) {
          productMap.set(productName, { name: productName, qty: 0, revenue: 0 });
        }
        const product = productMap.get(productName)!;
        product.qty += item.quantity;
        product.revenue += item.price * item.quantity;
      });
    });

    const productSummary = Array.from(productMap.values());

    // Calculate statistics
    const stats = {
      totalOrders: orders.length,
      totalRevenue: orders.reduce((sum, o) => sum + o.total_price, 0),
      tunaiRevenue: orders
        .filter((o) => o.payment_method === 'tunai')
        .reduce((sum, o) => sum + o.total_price, 0),
      qrisRevenue: orders
        .filter((o) => o.payment_method === 'qris')
        .reduce((sum, o) => sum + o.total_price, 0),
      tunaiOrders: orders.filter((o) => o.payment_method === 'tunai').length,
      qrisOrders: orders.filter((o) => o.payment_method === 'qris').length,
    };

    return NextResponse.json({
      success: true,
      date: dateParam || targetDate.toISOString().split('T')[0],
      orders,
      productSummary,
      stats,
    });
  } catch (error) {
    console.error('Error fetching daily report:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch daily report' },
      { status: 500 }
    );
  }
}
