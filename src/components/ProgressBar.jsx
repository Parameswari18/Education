import React from 'react';
import { getProgressColor } from '../utils/helpers';

export default function ProgressBar({ percentage = 0, showLabel = true, height = 'h-2', className = '' }) {
  const color = getProgressColor(percentage);

  return (
    <div className={className}>
      {showLabel && (
        <div className="flex justify-between items-center mb-1">
          <span className="text-xs text-gray-600 dark:text-gray-400">Progress</span>
          <span className="text-xs font-semibold text-gray-800 dark:text-gray-200">{percentage}%</span>
        </div>
      )}
      <div className={`w-full bg-gray-200 dark:bg-gray-700 rounded-full ${height}`}>
        <div
          className={`${color} ${height} rounded-full progress-bar`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
