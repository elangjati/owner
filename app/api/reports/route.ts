import { NextRequest, NextResponse } from 'next/server';
import { mockOrders } from '@/lib/mockData';
import { generateReportData } from '@/lib/services/reportService';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const mode = (searchParams.get('mode') || 'monthly') as 'monthly' | 'daily';
    const year = parseInt(searchParams.get('year') || String(new Date().getFullYear()));
    const month = parseInt(searchParams.get('month') || String(new Date().getMonth() + 1));
    const dateStr = searchParams.get('date') || new Date().toISOString().split('T')[0];

    // TODO: Replace mockOrders dengan database query
    // const orders = await prisma.order.findMany({
    //   where: { status: 'completed' },
    //   include: { items: { include: { menu: true } } }
    // });
    
    const orders = mockOrders;

    // Generate report data
    const reportData = await generateReportData(orders, {
      mode,
      year,
      month,
      date: dateStr,
    });

    return NextResponse.json(reportData);
  } catch (error) {
    console.error('Report API Error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch report data', details: String(error) },
      { status: 500 }
    );
  }
}

