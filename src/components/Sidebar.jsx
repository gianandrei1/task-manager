import React from 'react';
import { colors } from '../utils/theme';

export default function Sidebar({ user, onLogout, activeView, onNavChange }) {
  const initials = user?.email?.slice(0, 2).toUpperCase() || '??';

  const navItems = [
    { icon: 'assignment', label: 'My Tasks', view: 'tasks' },
    { icon: 'group', label: 'Users', view: 'users' },
  ];

  return (
    <aside
      style={{
        background: colors.surfaceContainerLow,
        borderRight: `1px solid ${colors.outlineVariant}`,
        color: colors.primary,
        fontFamily: 'Inter, sans-serif',
      }}
      className="w-[280px] h-screen fixed left-0 top-0 flex flex-col p-4 z-50"
    >
      {/* Brand */}
      <div className="flex items-center gap-3 px-3 py-4 mb-6">
        <div
          style={{ background: colors.primary, color: colors.onPrimary }}
          className="flex-shrink-0 w-8 h-8 rounded flex items-center justify-center"
        >
          <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>
            task_alt
          </span>
        </div>
        <div>
          <h2 style={{ color: colors.primary, fontSize: '20px', fontWeight: 600, lineHeight: '28px' }}>
            TaskMaster Pro
          </h2>
          <p style={{ color: colors.onSurfaceVariant, fontSize: '14px' }}>Personal Edition</p>
        </div>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 space-y-1">
        {navItems.map(({ icon, label, view }) => {
          const isActive = activeView === view;
          return (
            <button
              key={view}
              type="button"
              onClick={() => onNavChange(view)}
              style={
                isActive
                  ? {
                    background: colors.primaryFixed,
                    color: colors.primary,
                    fontWeight: 700,
                    width: '100%',
                  }
                  : {
                    color: colors.onSurfaceVariant,
                    width: '100%',
                  }
              }
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors text-left"
            >
              <span
                className="material-symbols-outlined"
                style={isActive ? { fontVariationSettings: "'FILL' 1" } : {}}
              >
                {icon}
              </span>
              <span>{label}</span>
            </button>
          );
        })}
      </nav>

      {/* User + Logout */}
      <div
        style={{ borderTop: `1px solid ${colors.outlineVariant}` }}
        className="pt-4 mt-4 space-y-3"
      >
        <div className="flex items-center gap-3 px-3">
          <div
            style={{ background: colors.surfaceContainerHigh, color: colors.onSurfaceVariant, border: `1px solid ${colors.outlineVariant}` }}
            className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0"
          >
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <p style={{ color: colors.onSurface, fontSize: '13px', fontWeight: 500 }} className="truncate">
              {user?.email}
            </p>
            <p style={{ color: colors.onSurfaceVariant, fontSize: '12px' }}>Authenticated</p>
          </div>
        </div>
        <button
          onClick={onLogout}
          style={{ color: colors.error }}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium hover:bg-red-50 transition-colors"
        >
          <span className="material-symbols-outlined text-[18px]">logout</span>
          Sign Out
        </button>
      </div>
    </aside>
  );
}
