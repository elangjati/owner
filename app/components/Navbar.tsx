'use client';

import { LogOut } from 'lucide-react';
import { useState } from 'react';

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav className="bg-[#1a3a1a] text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 py-3">
        <div className="flex items-center justify-between">
          {/* Logo & Brand */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-white/20 rounded flex items-center justify-center text-white font-bold text-sm">
              K
            </div>
            <div>
              <h1 className="font-bold text-base">Kopay</h1>
            </div>
            <span className="text-amber-300 text-xs px-2 py-0.5 rounded bg-black/20">Owner</span>
          </div>

          {/* Desktop Menu */}
          <div className="hidden lg:flex items-center gap-1">
            <NavLink href="/" active>Dashboard</NavLink>
            <NavLink href="/orders/today">Riwayat Hari Ini</NavLink>
            <NavLink href="/orders/history">Riwayat Pesanan</NavLink>
            <NavLink href="/kasir/daily-report">Laporan Harian</NavLink>
            <NavLink href="#" report>📊 Laporan</NavLink>
          </div>

          {/* Right Side */}
          <div className="hidden lg:flex items-center gap-4">
            <span className="text-xs text-green-300 bg-green-900/30 px-3 py-1.5 rounded-lg font-medium">✓ Verify It's you</span>
            <button className="text-white/70 hover:text-white transition">
              <LogOut size={18} />
            </button>
          </div>

          {/* Mobile Menu Button */}
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden text-white/70 hover:text-white transition p-2"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={mobileMenuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
            </svg>
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden mt-3 pt-3 pb-2 border-t border-white/10 space-y-1">
            <a href="/" className="block px-3 py-2 rounded text-white/90 text-sm font-medium hover:bg-white/10">Dashboard</a>
            <a href="/orders/today" className="block px-3 py-2 rounded text-white/70 text-sm font-medium hover:bg-white/10">Riwayat Hari Ini</a>
            <a href="/orders/history" className="block px-3 py-2 rounded text-white/70 text-sm font-medium hover:bg-white/10">Riwayat Pesanan</a>
            <a href="/kasir/daily-report" className="block px-3 py-2 rounded text-white/70 text-sm font-medium hover:bg-white/10">Laporan Harian</a>
            <a href="#" className="block px-3 py-2 rounded text-amber-300 text-sm font-medium hover:bg-white/10">📊 Laporan</a>
          </div>
        )}
      </div>
    </nav>
  );
}

function NavLink({ href, active, report, children }: { href: string; active?: boolean; report?: boolean; children: React.ReactNode }) {
  const baseClass = "px-3 py-2 rounded text-sm font-medium transition";
  const activeClass = active ? "bg-white/10 text-white" : "text-white/70 hover:bg-white/10 hover:text-white";
  const reportClass = report ? "text-amber-300 hover:bg-white/10" : "";
  
  return (
    <a href={href} className={`${baseClass} ${activeClass} ${reportClass}`}>
      {children}
    </a>
  );
}
