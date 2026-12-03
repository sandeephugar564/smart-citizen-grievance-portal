import React from 'react';
import { STATUS_META } from '../../utils/constants';

export const StatusBadge = ({ status, size = 'md' }) => {
  const meta = STATUS_META[status] || {
    label: status,
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
    dotClass: 'bg-slate-400',
  };

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-xs px-2.5 py-1',
    lg: 'text-sm px-3.5 py-1.5 font-medium',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold transition-colors ${
        sizeClasses[size] || sizeClasses.md
      } ${meta.badgeClass}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${meta.dotClass} animate-pulse`}></span>
      {meta.label}
    </span>
  );
};
