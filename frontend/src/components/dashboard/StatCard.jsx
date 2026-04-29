import React from 'react';
import { TrendingUp } from 'lucide-react';

export default function StatCard({ title, value, icon: Icon, color = 'blue', trend, subtitle }) {
  const colors = {
    blue:   { bg: 'bg-blue-50',   icon: 'text-blue-600',   val: 'text-blue-700' },
    green:  { bg: 'bg-green-50',  icon: 'text-green-600',  val: 'text-green-700' },
    purple: { bg: 'bg-purple-50', icon: 'text-purple-600', val: 'text-purple-700' },
    orange: { bg: 'bg-orange-50', icon: 'text-orange-600', val: 'text-orange-700' },
    red:    { bg: 'bg-red-50',    icon: 'text-red-600',    val: 'text-red-700' },
    slate:  { bg: 'bg-slate-100', icon: 'text-slate-600',  val: 'text-slate-700' },
  };

  const c = colors[color] || colors.blue;

  return (
    <div className="card p-5 flex items-start gap-4">
      <div className={`${c.bg} p-3 rounded-xl flex-shrink-0`}>
        {Icon && <Icon size={22} className={c.icon} />}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">{title}</p>
        <p className={`text-2xl font-bold mt-0.5 ${c.val}`}>{value ?? '—'}</p>
        {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
        {trend && (
          <p className="flex items-center gap-1 text-xs text-green-600 mt-1">
            <TrendingUp size={12} />{trend}
          </p>
        )}
      </div>
    </div>
  );
}
