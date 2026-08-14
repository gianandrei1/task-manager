import React from 'react';
import { colors } from '../utils/theme';

export default function PriorityBadge({ priority }) {
  const styles = {
    high: { bg: colors.errorContainer, color: colors.error, border: colors.error + '33' },
    medium: { bg: '#fff8e1', color: '#b45309', border: '#b4530933' },
    low: { bg: colors.surfaceContainerHigh, color: colors.onSurfaceVariant, border: colors.outlineVariant },
  }[priority] || { bg: colors.surfaceContainer, color: colors.onSurfaceVariant, border: colors.outlineVariant };

  return (
    <span
      style={{ background: styles.bg, color: styles.color, border: `1px solid ${styles.border}` }}
      className="inline-flex items-center px-2 py-0.5 rounded text-[12px] font-medium leading-4 uppercase tracking-wider"
    >
      {priority}
    </span>
  );
}
