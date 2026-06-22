'use client';

import { useState, useEffect } from 'react';
import Navbar from '@/app/components/Navbar';
import { Order } from '@/lib/types';
import { formatCurrency } from '@/lib/utils/calculations';
import { Search, AlertCircle, CheckCircle, Clock, Printer, Edit2, Trash2 } from 'lucide-react';

export default function OrderHistoryPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'pending' | 'completed'>('pending');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/orders/history');
      const data = await response.json();
      setOrders(data.orders || []);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredOrders = orders.filter((order) => {
    const matchesTab = activeTab === 'pending' ? order.status === 'pending' : order.status === 'completed';
    const matchesSearch = order.customer_name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesTab && matchesSearch;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-700';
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

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const isOldOrder = (dateString: string) => {
    const orderDate = new Date(dateString);
    const today = new Date();
    return orderDate.toDateString() !== today.toDateString();
  };

  const stats = {
    pendingCount: orders.filter((o) => o.status === 'pending').length,
    completedCount: orders.filter((o) => o.status === 'completed').length,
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
          <h2 className="text-2xl font-bold text-gray-900 mb-1">Riwayat Pesanan</h2>
          <p className="text-sm text-gray-600 mb-6">Semua pesanan — pending & selesai</p>
        </div>

        {/* Search */}
        <div className="mb-6">
          <div className="relative">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Cari nama pelanggan..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1a3a1a]/20 bg-white shadow-sm"
            />
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-6 border-b border-gray-200">
          <div className="flex gap-8">
            <button
              onClick={() => setActiveTab('pending')}
              className={`pb-3.5 text-sm font-medium border-b-2 transition -mb-px ${
                activeTab === 'pending'
                  ? 'border-[#1a3a1a] text-[#1a3a1a]'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Pending
              <span
                className={`ml-2 inline-flex items-center justify-center px-2 py-0.5 rounded-full text-xs font-bold ${
                  activeTab === 'pending'
                    ? 'bg-yellow-100 text-yellow-700'
                    : 'bg-gray-100 text-gray-500'
                }`}
              >
                {stats.pendingCount}
              </span>
            </button>
            <button
              onClick={() => setActiveTab('completed')}
              className={`pb-3.5 text-sm font-medium border-b-2 transition -mb-px ${
                activeTab === 'completed'
                  ? 'border-[#1a3a1a] text-[#1a3a1a]'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Selesai
              <span
                className={`ml-2 inline-flex items-center justify-center px-2 py-0.5 rounded-full text-xs font-bold ${
                  activeTab === 'completed'
                    ? 'bg-green-100 text-green-700'
                    : 'bg-gray-100 text-gray-500'
                }`}
              >
                {stats.completedCount}
              </span>
            </button>
          </div>
        </div>

        {/* Content */}
        {filteredOrders.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
            <Search size={48} className="mx-auto text-gray-300 mb-3" />
            <p className="text-gray-400 text-sm">
              Tidak ada pesanan {activeTab === 'pending' ? 'pending' : 'selesai'}
              {searchTerm && ` untuk "${searchTerm}"`}
            </p>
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
                    {activeTab === 'completed' && (
                      <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase">
                        Metode
                      </th>
                    )}
                    <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase">Tanggal</th>
                    <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredOrders.map((order) => (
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
                      {activeTab === 'completed' && (
                        <td className="px-5 py-3.5 text-gray-500 text-xs capitalize">
                          {order.payment_method ? order.payment_method : '—'}
                        </td>
                      )}
                      <td className="px-5 py-3.5 text-gray-400 text-xs">
                        {formatDateTime(order.created_at)}
                        {isOldOrder(order.created_at) && (
                          <span className="ml-2 text-orange-500 font-medium">lama</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          {activeTab === 'completed' ? (
                            <>
                              <button className="text-xs font-medium text-[#1a3a1a] hover:text-[#2d5a2d] transition flex items-center gap-1">
                                <Printer size={14} />
                                Cetak
                              </button>
                              <button className="text-xs font-medium text-orange-500 hover:text-orange-700 transition">
                                Ganti Bayar
                              </button>
                            </>
                          ) : (
                            <>
                              <button className="text-xs font-medium text-gray-600 hover:text-gray-900 transition flex items-center gap-1">
                                <Edit2 size={14} />
                                Edit
                              </button>
                              <button className="text-xs font-medium text-red-500 hover:text-red-700 transition flex items-center gap-1">
                                <Trash2 size={14} />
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
              {filteredOrders.map((order) => (
                <div key={order.id} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs text-gray-400">#{String(order.id).padStart(4, '0')}</span>
                        <span className="font-semibold text-gray-900">{order.customer_name}</span>
                        {isOldOrder(order.created_at) && (
                          <span className="text-xs text-orange-500 font-medium">lama</span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500">
                        {order.items?.map((item) => `${item.menu?.name || 'Menu'} x${item.quantity}`).join(', ')}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">{formatDateTime(order.created_at)}</p>
                    </div>
                    <span className="font-bold text-[#1a3a1a] ml-3 shrink-0">
                      {formatCurrency(order.total_price)}
                    </span>
                  </div>

                  <div className="flex gap-2 pt-3 border-t border-gray-100">
                    {activeTab === 'completed' ? (
                      <>
                        <button className="flex-1 text-xs font-medium text-[#1a3a1a] border border-[#1a3a1a] px-3 py-2 rounded-lg hover:bg-[#1a3a1a] hover:text-white transition flex items-center justify-center gap-1">
                          <Printer size={14} />
                          Cetak
                        </button>
                        <button className="flex-1 text-xs font-medium text-orange-600 border border-orange-200 px-3 py-2 rounded-lg hover:bg-orange-50 transition">
                          Ganti Bayar
                        </button>
                      </>
                    ) : (
                      <>
                        <button className="flex-1 text-xs font-medium text-gray-600 border border-gray-300 px-3 py-2 rounded-lg hover:bg-gray-50 transition flex items-center justify-center gap-1">
                          <Edit2 size={14} />
                          Edit
                        </button>
                        <button className="flex-1 text-xs font-medium text-red-600 border border-red-200 px-3 py-2 rounded-lg hover:bg-red-50 transition flex items-center justify-center gap-1">
                          <Trash2 size={14} />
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
