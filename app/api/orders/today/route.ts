import { NextRequest, NextResponse } from 'next/server';
import { mockOrders } from '@/lib/mockData';

export async function GET(request: NextRequest) {
  try {
    // Get today's date
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Filter orders from today
    const todayOrders = mockOrders.filter((order) => {
      const orderDate = new Date(order.created_at);
      orderDate.setHours(0, 0, 0, 0);
      return orderDate.getTime() === today.getTime();
    });

    return NextResponse.json({
      success: true,
      orders: todayOrders,
      stats: {
        total: todayOrders.length,
        completed: todayOrders.filter((o) => o.status === 'completed').length,
        pending: todayOrders.filter((o) => o.status === 'pending').length,
        revenue: todayOrders
          .filter((o) => o.status === 'completed')
          .reduce((sum, o) => sum + o.total_price, 0),
      },
    });
  } catch (error) {
    console.error('Error fetching today orders:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch orders' },
      { status: 500 }
    );
  }
}
