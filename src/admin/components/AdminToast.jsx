import React from 'react';
import { FiCheckCircle, FiAlertCircle, FiInfo, FiAlertTriangle, FiX } from 'react-icons/fi';
import { useAuth, TOAST_TYPES } from '../../context/AuthContext';

const cfg = {
  success: { icon: FiCheckCircle, cls: 'bg-green-50 dark:bg-green-900/30 border-green-200 dark:border-green-700 text-green-800 dark:text-green-200', ic: 'text-green-500' },
  error:   { icon: FiAlertCircle, cls: 'bg-red-50 dark:bg-red-900/30 border-red-200 dark:border-red-700 text-red-800 dark:text-red-200', ic: 'text-red-500' },
  info:    { icon: FiInfo,        cls: 'bg-blue-50 dark:bg-blue-900/30 border-blue-200 dark:border-blue-700 text-blue-800 dark:text-blue-200', ic: 'text-blue-500' },
  warning: { icon: FiAlertTriangle, cls: 'bg-yellow-50 dark:bg-yellow-900/30 border-yellow-200 dark:border-yellow-700 text-yellow-800 dark:text-yellow-200', ic: 'text-yellow-500' },
};

export default function AdminToast() {
  const { toasts, removeToast } = useAuth();
  return (
    <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 max-w-sm w-full px-4">
      {toasts.map((t) => {
        const c = cfg[t.type] || cfg.info;
        const Icon = c.icon;
        return (
          <div key={t.id} className={`flex items-start gap-3 p-4 rounded-xl border shadow-lg toast-enter ${c.cls}`}>
            <Icon className={`${c.ic} flex-shrink-0 mt-0.5`} size={18} />
            <p className="flex-1 text-sm font-medium">{t.message}</p>
            <button onClick={() => removeToast(t.id)} className="opacity-60 hover:opacity-100 flex-shrink-0">
              <FiX size={16} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
