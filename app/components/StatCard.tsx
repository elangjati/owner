import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon: LucideIcon;
  bgColor: string;
  iconColor: string;
}

export default function StatCard({ title, value, subtitle, icon: Icon, bgColor, iconColor }: StatCardProps) {
  return (
    <div className="bg-white rounded-lg p-4 border border-gray-100 shadow-sm hover:shadow-md transition">
      <div className="flex justify-between items-start gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-gray-600 text-xs font-semibold mb-1.5 uppercase tracking-wide">{title}</p>
          <p className="text-2xl font-bold text-gray-900 break-words">{value}</p>
          {subtitle && <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>}
        </div>
        <div className={`${bgColor} p-2.5 rounded-lg flex-shrink-0`}>
          <Icon size={18} className={iconColor} />
        </div>
      </div>
    </div>
  );
}
