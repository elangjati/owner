'use client';

import { useState, useEffect } from 'react';
import Navbar from '@/app/components/Navbar';
import { Order } from '@/lib/types';
import { formatCurrency } from '@/lib/utils/calculations';
import { Calendar, Printer } from 'lucide-react';

interface ProductSummary {
  name: string;
  qty: number;
  revenue: number;
}

export default function DailyReportPage() {
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [productSummary, setProductSummary] = useState<ProductSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReport();
  }, [date]);

  const fetchReport = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/kasir/daily-report?date=${date}`);
      const data = await response.json();
      setOrders(data.orders || []);
      setProductSummary(data.productSummary || []);
    } catch (error) {
      console.error('Error fetching report:', error);
    } finally {
      setLoading(false);
    }
  };

  const stats = {
    totalOrders: orders.filter((o) => o.status === 'completed').length,
    totalRevenue: orders
      .filter((o) => o.status === 'completed')
      .reduce((sum, o) => sum + o.total_price, 0),
    tunaiRevenue: orders
      .filter((o) => o.status === 'completed' && o.payment_method === 'tunai')
      .reduce((sum, o) => sum + o.total_price, 0),
    qrisRevenue: orders
      .filter((o) => o.status === 'completed' && o.payment_method === 'qris')
      .reduce((sum, o) => sum + o.total_price, 0),
    tunaiOrders: orders.filter((o) => o.status === 'completed' && o.payment_method === 'tunai').length,
    qrisOrders: orders.filter((o) => o.status === 'completed' && o.payment_method === 'qris').length,
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString + 'T00:00:00').toLocaleDateString('id-ID', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block w-8 h-8 border-4 border-gray-300 border-t-[#1a3a1a] rounded-full animate-spin mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-5xl mx-auto px-4 py-6 lg:px-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-1">Laporan Harian</h2>
            <p className="text-sm text-gray-600">Ringkasan pesanan selesai per hari</p>
          </div>
          {stats.totalOrders > 0 && (
            <div className="flex gap-2">
              <button className="flex items-center gap-2 bg-[#1a3a1a] hover:bg-[#2d3d2d] text-white text-sm font-medium px-4 py-2.5 rounded-xl transition shadow-sm">
                <Printer size={16} />
                <span className="hidden sm:inline">Cetak A4</span>
              </button>
              <button className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium px-4 py-2.5 rounded-xl transition shadow-sm">
                <Printer size={16} />
                <span className="hidden sm:inline">Print Thermal</span>
              </button>
            </div>
          )}
        </div>

        {/* Filter Tanggal */}
        <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6 shadow-sm">
          <div className="flex flex-col sm:flex-row gap-3 items-end">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1.5">Tanggal</label>
              <div className="relative">
                <Calendar size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="pl-10 pr-3.5 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1a3a1a]/20 bg-white"
                />
              </div>
            </div>
            <button
              onClick={fetchReport}
              className="bg-[#1a3a1a] hover:bg-[#2d3d2d] text-white text-sm font-medium px-5 py-2.5 rounded-xl transition shadow-sm"
            >
              Tampilkan
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <SummaryCard
            label="Pesanan Selesai"
            value={stats.totalOrders}
            color="text-blue-600 bg-blue-50"
          />
          <SummaryCard
            label="Total Pendapatan"
            value={formatCurrency(stats.totalRevenue)}
            color="text-green-600 bg-green-50"
          />
          <SummaryCard
            label="Tunai"
            value={formatCurrency(stats.tunaiRevenue)}
            subtext={`${stats.tunaiOrders} pesanan`}
            color="text-emerald-600 bg-emerald-50"
          />
          <SummaryCard
            label="QRIS"
            value={formatCurrency(stats.qrisRevenue)}
            subtext={`${stats.qrisOrders} pesanan`}
            color="text-blue-600 bg-blue-50"
          />
        </div>

        {stats.totalOrders === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
            <Calendar size={48} className="mx-auto text-gray-300 mb-3" />
            <p className="text-gray-400 text-sm">Belum ada pesanan selesai pada tanggal ini</p>
          </div>
        ) : (
          <>
            {/* Rekap Produk Terjual */}
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm mb-6">
              <div className="px-5 py-4 border-b border-gray-100 bg-gray-50">
                <h3 className="text-sm font-semibold text-gray-700">Rekap Produk Terjual</h3>
              </div>
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Produk</th>
                    <th className="px-5 py-3 text-center text-xs font-semibold text-gray-500 uppercase">
                      Qty Terjual
                    </th>
                    <th className="px-5 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {productSummary.length > 0 ? (
                    productSummary.map((product, idx) => (
                      <tr key={idx} className="hover:bg-gray-50">
                        <td className="px-5 py-3 font-medium text-gray-900">{product.name}</td>
                        <td className="px-5 py-3 text-center text-gray-700 font-semibold">{product.qty}</td>
                        <td className="px-5 py-3 text-right font-semibold text-[#1a3a1a]">
                          {formatCurrency(product.revenue)}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={3} className="text-center py-8 text-gray-400 text-sm">
                        Belum ada produk terjual
                      </td>
                    </tr>
                  )}
                </tbody>
                {productSummary.length > 0 && (
                  <tfoot className="bg-gray-50 border-t-2 border-gray-200">
                    <tr>
                      <td className="px-5 py-3 font-bold text-gray-800">Total</td>
                      <td className="px-5 py-3 text-center font-bold text-gray-800">
                        {productSummary.reduce((sum, p) => sum + p.qty, 0)}
                      </td>
                      <td className="px-5 py-3 text-right font-bold text-green-600">
                        {formatCurrency(stats.totalRevenue)}
                      </td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>

            {/* Detail Pesanan */}
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
              <div className="px-5 py-4 border-b border-gray-100 bg-gray-50">
                <h3 className="text-sm font-semibold text-gray-700">
                  Detail Pesanan — {formatDate(date)}
                </h3>
              </div>

              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase">#</th>
                      <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase">
                        Pelanggan
                      </th>
                      <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase">Item</th>
                      <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase">Total</th>
                      <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase">Bayar</th>
                      <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase">Waktu</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {orders
                      .filter((o) => o.status === 'completed')
                      .map((order) => (
                        <tr key={order.id} className="hover:bg-gray-50">
                          <td className="px-5 py-3.5 text-gray-400 text-xs font-mono">
                            #{String(order.id).padStart(4, '0')}
                          </td>
                          <td className="px-5 py-3.5 font-medium text-gray-900">{order.customer_name}</td>
                          <td className="px-5 py-3.5 text-gray-500 text-xs max-w-xs">
                            {order.items?.map((item) => `${item.menu?.name || 'Menu'} x${item.quantity}`).join(', ')}
                          </td>
                          <td className="px-5 py-3.5 font-semibold text-[#1a3a1a]">
                            {formatCurrency(order.total_price)}
                          </td>
                          <td className="px-5 py-3.5 text-xs capitalize text-gray-500">
                            {order.payment_method || '—'}
                          </td>
                          <td className="px-5 py-3.5 text-gray-400 text-xs">{formatTime(order.updated_at)}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="md:hidden divide-y divide-gray-100">
                {orders
                  .filter((o) => o.status === 'completed')
                  .map((order) => (
                    <div key={order.id} className="p-4 hover:bg-gray-50">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs text-gray-400">#{String(order.id).padStart(4, '0')}</span>
                            <span className="font-semibold text-gray-900">{order.customer_name}</span>
                          </div>
                          <p className="text-xs text-gray-500">
                            {order.items?.map((item) => `${item.menu?.name || 'Menu'} x${item.quantity}`).join(', ')}
                          </p>
                          <p className="text-xs text-gray-400 mt-1">
                            {order.payment_method || '—'} • {formatTime(order.updated_at)}
                          </p>
                        </div>
                        <span className="font-bold text-[#1a3a1a] ml-3 shrink-0">
                          {formatCurrency(order.total_price)}
                        </span>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

interface SummaryCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  color: string;
}

function SummaryCard({ label, value, subtext, color }: SummaryCardProps) {
  return (
    <div className={`${color} rounded-xl p-5 border border-gray-200`}>
      <p className="text-xs font-medium text-gray-600 uppercase tracking-wide mb-2">{label}</p>
      <p className="text-2xl font-bold mb-1">{value}</p>
      {subtext && <p className="text-xs text-gray-500">{subtext}</p>}
    </div>
  );
}
