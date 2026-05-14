import React from 'react';

export default function StatCard({ label, value, icon: Icon, color, bg, trend }) {
  return (
    <div className={`${bg} rounded-2xl p-5 border border-gray-200 dark:border-gray-700`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">{label}</p>
          <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">{value}</p>
          {trend && <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{trend}</p>}
        </div>
        <div className={`w-12 h-12 ${color} rounded-2xl flex items-center justify-center flex-shrink-0`}>
          <Icon className="text-white" size={22} />
        </div>
      </div>
    </div>
  );
}
