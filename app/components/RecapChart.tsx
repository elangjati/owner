'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface MonthlyData {
  month: number;
  total_orders: number;
  total_revenue: number;
}

interface RecapChartProps {
  monthlyData?: MonthlyData[];
  year: number;
}

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function RecapChart({ monthlyData, year }: RecapChartProps) {
  // Format data for recharts
  const chartData = monthlyData?.map((item, idx) => ({
    name: MONTH_NAMES[idx],
    value: item.total_revenue,
  })) || [];

  return (
    <div className="bg-white rounded-lg p-5 border border-gray-100 shadow-sm">
      <h3 className="text-sm font-semibold text-gray-900 mb-4">Rekap Per Bulan — {year}</h3>
      {chartData.length > 0 ? (
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" vertical={false} />
            <XAxis dataKey="name" stroke="#999" tick={{ fontSize: 12 }} />
            <YAxis stroke="#999" tick={{ fontSize: 12 }} />
            <Tooltip
              contentStyle={{ backgroundColor: '#fff', border: '1px solid #e0e0e0', borderRadius: '8px' }}
              formatter={(value: any) => {
                if (!value || value === 0) return 'Rp 0';
                return `Rp ${(Number(value) / 1000000).toFixed(1)}M`;
              }}
            />
            <Bar dataKey="value" fill="#1a3a1a" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      ) : (
        <div className="h-64 flex items-center justify-center text-gray-400">
          <p className="text-sm">Belum ada data grafik</p>
        </div>
      )}
    </div>
  );
}
