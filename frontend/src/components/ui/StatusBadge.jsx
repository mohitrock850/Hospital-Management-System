import React from 'react';

const STATUS_STYLES = {
  // Appointment statuses
  scheduled:  'bg-blue-50 text-blue-700 border-blue-200',
  confirmed:  'bg-green-50 text-green-700 border-green-200',
  completed:  'bg-slate-100 text-slate-600 border-slate-200',
  cancelled:  'bg-red-50 text-red-600 border-red-200',
  'no-show':  'bg-orange-50 text-orange-600 border-orange-200',
  // Bill statuses
  pending:    'bg-yellow-50 text-yellow-700 border-yellow-200',
  paid:       'bg-green-50 text-green-700 border-green-200',
  partial:    'bg-blue-50 text-blue-700 border-blue-200',
  // Doctor status
  active:     'bg-green-50 text-green-700 border-green-200',
  inactive:   'bg-slate-100 text-slate-500 border-slate-200',
  // Generic
  true:       'bg-green-50 text-green-700 border-green-200',
  false:      'bg-slate-100 text-slate-500 border-slate-200',
};

export default function StatusBadge({ status }) {
  const key = String(status).toLowerCase();
  const style = STATUS_STYLES[key] || 'bg-slate-100 text-slate-600 border-slate-200';
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${style}`}>
      {String(status).charAt(0).toUpperCase() + String(status).slice(1)}
    </span>
  );
}
