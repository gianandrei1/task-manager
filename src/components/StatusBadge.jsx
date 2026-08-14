import React from 'react';
import { colors } from '../utils/theme';

export default function StatusBadge({ status }) {
  const styles = {
    completed: { bg: '#dcfce7', color: '#166534', border: '#16653433' },
    'in-progress': { bg: colors.primaryFixed, color: colors.primary, border: colors.primary + '33' },
    pending: { bg: colors.surfaceContainer, color: colors.onSurfaceVariant, border: colors.outlineVariant },
  }[status] || { bg: colors.surfaceContainer, color: colors.onSurfaceVariant, border: colors.outlineVariant };

  const label = {
    completed: 'Completed',
    'in-progress': 'In Progress',
    pending: 'Pending',
  }[status] || 'Pending';

  return (
    <span
      style={{ background: styles.bg, color: styles.color, border: `1px solid ${styles.border}` }}
      className="inline-flex items-center px-2 py-0.5 rounded text-[12px] font-medium leading-4"
    >
      {label}
    </span>
  );
}
