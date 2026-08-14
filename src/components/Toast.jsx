import React from 'react';
import { colors } from '../utils/theme';

export default function Toast({ toast }) {
  if (!toast) return null;
  const isError = toast.type === 'error';
  return (
    <div className="fixed top-5 right-5 z-[100]">
      <div
        style={{
          background: isError ? colors.errorContainer : colors.primaryFixed,
          color: isError ? colors.error : colors.primary,
          border: `1px solid ${isError ? colors.error + '33' : colors.outlineVariant}`,
        }}
        className="flex items-center gap-2 px-4 py-3 rounded-lg shadow-lg text-sm font-medium"
      >
        <span className="material-symbols-outlined text-[18px]">
          {isError ? 'error' : toast.type === 'success' ? 'check_circle' : 'info'}
        </span>
        <span>{toast.message}</span>
      </div>
    </div>
  );
}
