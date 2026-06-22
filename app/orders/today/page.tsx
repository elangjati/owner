'use client';

import { useState, useEffect } from 'react';
import Navbar from '@/app/components/Navbar';
import { Order } from '@/lib/types';
import { formatCurrency } from '@/lib/utils/calculations';
import { Clock, AlertCircle, CheckCircle, Printer } from 'lucide-react';

export default function TodayOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/orders/today');
      const data = await response.json();
      setOrders(data.orders || []);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-700';
      case 'processing':
        return 'bg-blue-100 text-blue-700';
      case 'completed':
        return 'bg-green-100 text-green-700';
      case 'cancelled':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'pending':
        return 'Pending';
      case 'processing':
        return 'Diproses';
      case 'completed':
        return 'Selesai';
      case 'cancelled':
        return 'Dibatalkan';
      default:
        return status;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <AlertCircle size={16} />;
      case 'completed':
        return <CheckCircle size={16} />;
      default:
        return <Clock size={16} />;
    }
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const stats = {
    total: orders.length,
    completed: orders.filter((o) => o.status === 'completed').length,
    pending: orders.filter((o) => o.status === 'pending').length,
    revenue: orders
      .filter((o) => o.status === 'completed')
      .reduce((sum, o) => sum + o.total_price, 0),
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

      <div className="max-w-7xl mx-auto px-4 py-6 lg:px-6">
        {/* Header */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-1">Riwayat Pesanan Hari Ini</h2>
          <p className="text-sm text-gray-600 mb-6">{formatDate(new Date().toISOString())}</p>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <StatCard label="Total Pesanan" value={stats.total} color="bg-blue-100 text-blue-600" />
            <StatCard label="Selesai" value={stats.completed} color="bg-green-100 text-green-600" />
            <StatCard label="Pending" value={stats.pending} color="bg-yellow-100 text-yellow-600" />
            <StatCard
              label="Pendapatan"
              value={formatCurrency(stats.revenue)}
              color="bg-emerald-100 text-emerald-600"
            />
          </div>
        </div>

        {/* Orders Content */}
        {orders.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
            <Clock size={48} className="mx-auto text-gray-300 mb-3" />
            <p className="text-gray-400 text-sm">Belum ada pesanan hari ini</p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase">#</th>
                    <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase">
                      Pelanggan
                    </th>
                    <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase">Item</th>
                    <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase">Total</th>
                    <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase">Status</th>
                    <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase">Bayar</th>
                    <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase">Waktu</th>
                    <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {orders.map((order) => (
                    <tr key={order.id} className="hover:bg-gray-50 transition">
                      <td className="px-5 py-3.5 text-gray-400 text-xs">
                        #{String(order.id).padStart(4, '0')}
                      </td>
                      <td className="px-5 py-3.5 font-medium text-gray-900">{order.customer_name}</td>
                      <td className="px-5 py-3.5 text-gray-500 text-xs max-w-xs">
                        {order.items?.map((item) => `${item.menu?.name || 'Menu'} x${item.quantity}`).join(', ')}
                      </td>
                      <td className="px-5 py-3.5 font-semibold text-[#1a3a1a]">
                        {formatCurrency(order.total_price)}
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium gap-1 ${getStatusColor(order.status)}`}
                        >
                          {getStatusIcon(order.status)}
                          {getStatusLabel(order.status)}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-gray-500 text-xs capitalize">
                        {order.payment_method ? order.payment_method : '—'}
                      </td>
                      <td className="px-5 py-3.5 text-gray-400 text-xs">{formatTime(order.updated_at)}</td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          {order.status === 'completed' && (
                            <button className="text-xs font-medium text-[#1a3a1a] hover:text-[#2d5a2d] transition flex items-center gap-1">
                              <Printer size={14} />
                              Cetak
                            </button>
                          )}
                          {order.status === 'pending' && (
                            <>
                              <button className="text-xs font-medium text-gray-600 hover:text-gray-900 transition">
                                Edit
                              </button>
                              <button className="text-xs font-medium text-red-500 hover:text-red-700 transition">
                                Batal
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden space-y-3">
              {orders.map((order) => (
                <div key={order.id} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs text-gray-400">#{String(order.id).padStart(4, '0')}</span>
                        <span className="font-semibold text-gray-900">{order.customer_name}</span>
                      </div>
                      <p className="text-xs text-gray-500">
                        {order.items?.map((item) => `${item.menu?.name || 'Menu'} x${item.quantity}`).join(', ')}
                      </p>
                    </div>
                    <span className="font-bold text-[#1a3a1a] ml-3 shrink-0">{formatCurrency(order.total_price)}</span>
                  </div>

                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium gap-1 ${getStatusColor(order.status)}`}
                      >
                        {getStatusIcon(order.status)}
                        {getStatusLabel(order.status)}
                      </span>
                      {order.payment_method && (
                        <span className="text-xs text-gray-400 capitalize">{order.payment_method}</span>
                      )}
                      <span className="text-xs text-gray-400">{formatTime(order.updated_at)}</span>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-3 border-t border-gray-100">
                    {order.status === 'completed' && (
                      <button className="flex-1 text-xs font-medium text-[#1a3a1a] border border-[#1a3a1a] px-3 py-2 rounded-lg hover:bg-[#1a3a1a] hover:text-white transition flex items-center justify-center gap-1">
                        <Printer size={14} />
                        Cetak Struk
                      </button>
                    )}
                    {order.status === 'pending' && (
                      <>
                        <button className="flex-1 text-xs font-medium text-gray-600 border border-gray-300 px-3 py-2 rounded-lg hover:bg-gray-50 transition">
                          Edit
                        </button>
                        <button className="flex-1 text-xs font-medium text-red-600 border border-red-200 px-3 py-2 rounded-lg hover:bg-red-50 transition">
                          Batal
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

interface StatCardProps {
  label: string;
  value: string | number;
  color: string;
}

function StatCard({ label, value, color }: StatCardProps) {
  return (
    <div className={`rounded-xl p-4 ${color}`}>
      <p className="text-xs font-semibold uppercase tracking-wide opacity-75">{label}</p>
      <p className="text-xl font-bold mt-1">{value}</p>
    </div>
  );
}
