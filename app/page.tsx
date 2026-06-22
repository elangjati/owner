'use client';

import { Download } from 'lucide-react';
import Navbar from './components/Navbar';
import StatCard from './components/StatCard';
import MenuChart from './components/MenuChart';
import RecapChart from './components/RecapChart';
import {
  FileText,
  TrendingUp,
  Banknote,
  QrCode,
  BarChart3,
} from 'lucide-react';
import { useState, useEffect } from 'react';

interface ReportData {
  summary: { total_orders: number; total_revenue: number };
  revenueByMethod: {
    tunai: { total_orders: number; total_revenue: number } | null;
    qris: { total_orders: number; total_revenue: number } | null;
  };
  tunaiRevenue: number;
  qrisRevenue: number;
  tunaiOrders: number;
  qrisOrders: number;
  topItems: any[];
  monthlyData?: any[];
  completedOrders: any[];
  years: number[];
  periodLabel: string;
}

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState('bulan');
  const [year, setYear] = useState('2026');
  const [month, setMonth] = useState('6');
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);

  const months = [
    { num: '1', name: 'Januari' },
    { num: '2', name: 'Februari' },
    { num: '3', name: 'Maret' },
    { num: '4', name: 'April' },
    { num: '5', name: 'Mei' },
    { num: '6', name: 'Juni' },
    { num: '7', name: 'Juli' },
    { num: '8', name: 'Agustus' },
    { num: '9', name: 'September' },
    { num: '10', name: 'Oktober' },
    { num: '11', name: 'November' },
    { num: '12', name: 'Desember' },
  ];

  const fetchReport = async () => {
    setLoading(true);
    try {
      const mode = activeTab === 'bulan' ? 'monthly' : 'daily';
      let params = `?mode=${mode}&year=${year}&month=${month}`;

      if (activeTab === 'hari') {
        const today = new Date().toISOString().split('T')[0];
        params = `?mode=daily&date=${today}`;
      }

      const response = await fetch(`/api/reports${params}`);
      const data = await response.json();
      setReportData(data);
    } catch (error) {
      console.error('Error fetching report:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [activeTab, year, month]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(value);
  };

  if (loading || !reportData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block w-8 h-8 border-4 border-gray-300 border-t-[#1a3a1a] rounded-full animate-spin mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  const avgRevenuePerOrder = reportData.summary.total_orders > 0
    ? Math.floor(reportData.summary.total_revenue / reportData.summary.total_orders)
    : 0;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-6 lg:px-6">
        {/* Header Section */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-1">Rekap Penjualan</h2>
          <p className="text-sm text-gray-600 mb-6">Laporan penjualan yang sudah selesai</p>

          {/* Tabs */}
          <div className="flex gap-2 mb-6">
            <button
              onClick={() => setActiveTab('bulan')}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition ${
                activeTab === 'bulan'
                  ? 'bg-[#1a3a1a] text-white shadow-sm'
                  : 'bg-white text-gray-700 border border-gray-200 hover:border-gray-300'
              }`}
            >
              Per Bulan
            </button>
            <button
              onClick={() => setActiveTab('hari')}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition ${
                activeTab === 'hari'
                  ? 'bg-[#1a3a1a] text-white shadow-sm'
                  : 'bg-white text-gray-700 border border-gray-200 hover:border-gray-300'
              }`}
            >
              Per Hari
            </button>
          </div>

          {/* Filters */}
          {activeTab === 'bulan' && (
            <div className="flex flex-wrap items-end gap-3 mb-6">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">Tahun</label>
                <select
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white cursor-pointer hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-[#1a3a1a]/20"
                >
                  {reportData.years.map((y) => (
                    <option key={y} value={String(y)}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">Bulan</label>
                <select
                  value={month}
                  onChange={(e) => setMonth(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white cursor-pointer hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-[#1a3a1a]/20"
                >
                  {months.map((m) => (
                    <option key={m.num} value={m.num}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>

              <button
                onClick={fetchReport}
                className="px-4 py-2 bg-[#1a3a1a] text-white rounded-lg text-sm font-medium hover:bg-[#2d3d2d] transition shadow-sm"
              >
                Tampilkan
              </button>

              <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition flex items-center gap-2">
                <Download size={16} />
                <span className="hidden sm:inline">Export CSV</span>
                <span className="sm:hidden">Export</span>
              </button>
            </div>
          )}
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 mb-6">
          <StatCard
            title="PESANAN SELESAI"
            value={reportData.summary.total_orders.toString()}
            subtitle={reportData.periodLabel}
            icon={FileText}
            bgColor="bg-red-100"
            iconColor="text-red-600"
          />
          <StatCard
            title="TOTAL PENDAPATAN"
            value={formatCurrency(reportData.summary.total_revenue)}
            subtitle={reportData.periodLabel}
            icon={TrendingUp}
            bgColor="bg-green-100"
            iconColor="text-green-600"
          />
          <StatCard
            title="TUNAI"
            value={formatCurrency(reportData.tunaiRevenue)}
            subtitle={`${reportData.tunaiOrders} pesanan`}
            icon={Banknote}
            bgColor="bg-emerald-100"
            iconColor="text-emerald-600"
          />
          <StatCard
            title="QRIS"
            value={formatCurrency(reportData.qrisRevenue)}
            subtitle={`${reportData.qrisOrders} pesanan`}
            icon={QrCode}
            bgColor="bg-blue-100"
            iconColor="text-blue-600"
          />
          <StatCard
            title="RATA-RATA / PESANAN"
            value={formatCurrency(avgRevenuePerOrder)}
            subtitle={reportData.periodLabel}
            icon={BarChart3}
            bgColor="bg-amber-100"
            iconColor="text-amber-600"
          />
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <MenuChart topItems={reportData.topItems} periodLabel={reportData.periodLabel} />
          <RecapChart monthlyData={reportData.monthlyData} year={parseInt(year)} />
        </div>
      </div>
    </div>
  );
}
