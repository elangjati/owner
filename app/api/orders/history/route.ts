import { NextRequest, NextResponse } from 'next/server';
import { mockOrders } from '@/lib/mockData';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const tab = searchParams.get('tab') || 'pending';
    const search = (searchParams.get('search') || '').toLowerCase();

    // Filter by status
    let filtered = mockOrders.filter((order) => {
      if (tab === 'pending') {
        return order.status === 'pending';
      } else if (tab === 'completed') {
        return order.status === 'completed';
      }
      return true;
    });

    // Filter by search term
    if (search) {
      filtered = filtered.filter((order) =>
        order.customer_name.toLowerCase().includes(search)
      );
    }

    return NextResponse.json({
      success: true,
      orders: filtered,
      stats: {
        totalPending: mockOrders.filter((o) => o.status === 'pending').length,
        totalCompleted: mockOrders.filter((o) => o.status === 'completed').length,
        totalCancelled: mockOrders.filter((o) => o.status === 'cancelled').length,
      },
    });
  } catch (error) {
    console.error('Error fetching order history:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch orders' },
      { status: 500 }
    );
  }
}
