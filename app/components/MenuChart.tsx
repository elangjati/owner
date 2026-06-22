'use client';

interface TopItem {
  menu_id: number;
  total_qty: number;
  total_revenue: number;
  menu: {
    id: number;
    name: string;
  };
}

interface MenuChartProps {
  topItems: TopItem[];
  periodLabel: string;
}

export default function MenuChart({ topItems, periodLabel }: MenuChartProps) {
  return (
    <div className="bg-white rounded-lg p-5 border border-gray-100 shadow-sm">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-lg">⭐</span>
        <h3 className="text-sm font-semibold text-gray-900">Menu Terlaris — {periodLabel}</h3>
      </div>

      <div className="space-y-2">
        {topItems && topItems.length > 0 ? (
          topItems.map((item, idx) => (
            <div key={item.menu_id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
              <div className="flex items-center gap-3 flex-1">
                <div className="w-8 h-8 rounded-full bg-[#1a3a1a] flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                  {idx + 1}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-gray-900">{item.menu.name}</p>
                </div>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="text-sm font-bold text-gray-900">{item.total_qty} porsi</p>
                <p className="text-xs text-gray-500">Rp {(item.total_revenue / 1000).toFixed(0)}.000</p>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-8 text-gray-400">
            <p className="text-sm">Belum ada data penjualan</p>
          </div>
        )}
      </div>
    </div>
  );
}
