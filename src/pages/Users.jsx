import React, { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import { colors } from '../utils/theme';

const PROFILES_SQL = `-- Step 1: Create the profiles table
create table public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  email text,
  full_name text,
  username text,
  created_at timestamp with time zone default now()
);

-- Step 2: Enable Row Level Security
alter table public.profiles enable row level security;

-- Step 3: Allow any signed-in user to view all profiles
create policy "Authenticated users can view all profiles"
  on public.profiles for select
  using (auth.role() = 'authenticated');

-- Step 4: Trigger — auto-insert on every new sign-up
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Step 5: Backfill users who already signed up before the trigger was added
insert into public.profiles (id, email, created_at)
select id, email, created_at
from auth.users
on conflict (id) do nothing;`;

export default function Users({ currentUser }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [setupNeeded, setSetupNeeded] = useState(false);
  const [copied, setCopied] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    setSetupNeeded(false);

    // 1️⃣ Try the profiles table first
    let { data: profilesData, error: profilesError } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });

    if (!profilesError && profilesData) {
      // profiles table exists — use it directly
      setUsers(profilesData);
      setLoading(false);
      return;
    }

    // 2️⃣ profiles table missing — fallback: collect unique user_ids from task table
    setSetupNeeded(true);
    const knownUsers = {};

    // Always include the current session user
    if (currentUser) {
      knownUsers[currentUser.id] = {
        id: currentUser.id,
        email: currentUser.email,
        created_at: currentUser.created_at,
        role: currentUser.role || 'authenticated',
        source: 'session',
      };
    }

    // Try to pull unique user_ids from the task table
    const { data: taskData } = await supabase
      .from('task')
      .select('user_id')
      .limit(200);

    if (taskData) {
      taskData.forEach((t) => {
        if (t.user_id && !knownUsers[t.user_id]) {
          knownUsers[t.user_id] = {
            id: t.user_id,
            email: t.user_id === currentUser?.id ? currentUser?.email : `user-${t.user_id.slice(0, 8)}…`,
            created_at: null,
            role: 'authenticated',
            source: 'task',
          };
        }
      });
    }

    setUsers(Object.values(knownUsers));
    setLoading(false);
  };

  const copySQL = () => {
    navigator.clipboard.writeText(PROFILES_SQL).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  };

  const filteredUsers = users.filter((u) => {
    const q = searchQuery.toLowerCase();
    return (
      u.email?.toLowerCase().includes(q) ||
      u.full_name?.toLowerCase().includes(q) ||
      u.username?.toLowerCase().includes(q)
    );
  });

  const getInitials = (email) => {
    if (!email) return '??';
    const local = email.split('@')[0];
    return local.slice(0, 2).toUpperCase();
  };

  return (
    <div className="max-w-[1200px] mx-auto space-y-6">
      {/* Page Header */}
      <div
        style={{ borderBottom: `1px solid ${colors.outlineVariant}` }}
        className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6"
      >
        <div>
          <h1 style={{ color: colors.onSurface, fontSize: '36px', fontWeight: 700, letterSpacing: '-0.02em' }}>
            User Management
          </h1>
          <p style={{ color: colors.onSurfaceVariant, fontSize: '16px' }}>
            View registered accounts and manage user access.
          </p>
        </div>
        <button
          onClick={fetchUsers}
          style={{
            border: `1px solid ${colors.outlineVariant}`,
            background: colors.surfaceContainerLowest,
            color: colors.onSurface,
            fontFamily: 'Inter, sans-serif',
          }}
          className="inline-flex items-center gap-2 h-10 px-4 py-2 text-sm font-medium rounded-md hover:bg-[#eff4ff] shadow-sm transition-colors"
        >
          <span className="material-symbols-outlined text-[18px]">refresh</span>
          Refresh
        </button>
      </div>

      {/* ── Setup Required Banner ── */}
      {setupNeeded && (
        <div
          style={{
            background: colors.errorContainer,
            border: `1px solid ${colors.error}33`,
            borderRadius: '10px',
            padding: '0',
            overflow: 'hidden',
          }}
        >
          {/* Banner header */}
          <div
            style={{ background: colors.error, color: '#fff', padding: '12px 16px' }}
            className="flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-[20px]">build</span>
            <strong style={{ fontSize: '14px', fontWeight: 600 }}>
              Setup Required: Run this SQL in your Supabase SQL Editor to see all users
            </strong>
          </div>

          {/* Instructions */}
          <div style={{ padding: '14px 16px' }}>
            <p style={{ color: colors.error, fontSize: '13px', marginBottom: '10px' }}>
              Supabase's security model doesn't allow frontend apps to query{' '}
              <code style={{ background: '#ffdad6', padding: '1px 5px', borderRadius: '4px' }}>auth.users</code>{' '}
              directly. You need to create a <code style={{ background: '#ffdad6', padding: '1px 5px', borderRadius: '4px' }}>profiles</code>{' '}
              table with a trigger that automatically saves each new user upon sign-up.
            </p>

            <ol style={{ color: colors.error, fontSize: '13px', paddingLeft: '18px', marginBottom: '12px', lineHeight: '1.8' }}>
              <li>Go to your <strong>Supabase Dashboard</strong> → <strong>SQL Editor</strong></li>
              <li>Click <strong>New Query</strong></li>
              <li>Paste the SQL below and click <strong>Run</strong></li>
              <li>Come back and click <strong>Refresh</strong> above</li>
            </ol>

            {/* SQL Block */}
            <div style={{ position: 'relative' }}>
              <pre
                style={{
                  background: '#1e1e2e',
                  color: '#cdd6f4',
                  borderRadius: '8px',
                  padding: '14px 16px',
                  fontSize: '12px',
                  overflowX: 'auto',
                  lineHeight: '1.6',
                  fontFamily: 'JetBrains Mono, monospace',
                  maxHeight: '280px',
                  overflowY: 'auto',
                }}
              >
                {PROFILES_SQL}
              </pre>
              <button
                onClick={copySQL}
                style={{
                  position: 'absolute',
                  top: '10px',
                  right: '10px',
                  background: copied ? '#a6e3a1' : 'rgba(255,255,255,0.1)',
                  color: copied ? '#1e1e2e' : '#cdd6f4',
                  border: '1px solid rgba(255,255,255,0.15)',
                  borderRadius: '6px',
                  padding: '4px 10px',
                  fontSize: '12px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  fontFamily: 'Inter, sans-serif',
                  fontWeight: 500,
                  transition: 'all 0.2s',
                }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>
                  {copied ? 'check' : 'content_copy'}
                </span>
                {copied ? 'Copied!' : 'Copy SQL'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toolbar */}
      <div
        style={{
          background: colors.surfaceContainerLowest,
          border: `1px solid ${colors.outlineVariant}`,
        }}
        className="flex flex-col sm:flex-row gap-4 justify-between items-center p-3 rounded-lg shadow-sm"
      >
        <div className="relative w-full sm:w-80 group">
          <span
            className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-[18px]"
            style={{ color: colors.onSurfaceVariant }}
          >
            search
          </span>
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter users by name or email..."
            type="text"
            style={{
              background: colors.surface,
              border: `1px solid ${colors.outlineVariant}`,
              color: colors.onSurface,
              fontFamily: 'Inter, sans-serif',
              fontSize: '14px',
            }}
            className="w-full pl-10 pr-4 h-9 rounded-md focus:outline-none focus:ring-2 focus:ring-[#3525cd] placeholder:text-[#c7c4d8]"
          />
        </div>
        <p style={{ color: colors.onSurfaceVariant, fontSize: '14px' }} className="sm:ml-auto flex-shrink-0">
          {filteredUsers.length} of {users.length} {setupNeeded ? 'detected' : 'registered'} users
        </p>
      </div>

      {/* Users Table */}
      <div
        style={{
          background: colors.surfaceContainerLowest,
          border: `1px solid ${colors.outlineVariant}`,
        }}
        className="rounded-xl shadow-sm overflow-hidden"
      >
        {loading ? (
          <div className="py-20 flex flex-col items-center gap-3" style={{ color: colors.onSurfaceVariant }}>
            <span className="material-symbols-outlined animate-spin text-[32px]">progress_activity</span>
            <p style={{ fontSize: '14px' }}>Loading users...</p>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="py-20 flex flex-col items-center gap-3" style={{ color: colors.onSurfaceVariant }}>
            <span className="material-symbols-outlined text-[40px]" style={{ color: colors.outlineVariant }}>group</span>
            <p style={{ color: colors.onSurface, fontSize: '16px', fontWeight: 500 }}>No users found</p>
            <p style={{ fontSize: '14px' }}>Try adjusting your search filter.</p>
          </div>
        ) : (
          <div className="overflow-x-auto table-scrollbar">
            <table className="w-full text-left border-collapse whitespace-nowrap min-w-[640px]">
              <thead>
                <tr style={{ background: `${colors.surfaceContainerLow}80` }}>
                  {['User', 'Email', 'Joined', 'Role', ].map((h) => (
                    <th
                      key={h}
                      scope="col"
                      style={{
                        borderBottom: `1px solid ${colors.outlineVariant}`,
                        color: colors.onSurfaceVariant,
                        fontSize: '12px',
                        fontFamily: 'JetBrains Mono, monospace',
                        fontWeight: 600,
                        letterSpacing: '0.05em',
                        textTransform: 'uppercase',
                      }}
                      className={`py-3.5 px-4 ${h === 'Actions' ? 'text-right' : ''}`}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => {
                  const isCurrentUser = u.id === currentUser?.id || u.email === currentUser?.email;
                  const joinedDate = u.created_at
                    ? new Date(u.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
                    : '—';
                  const displayName = u.full_name || u.username || u.email?.split('@')[0] || u.id?.slice(0, 8);

                  return (
                    <tr
                      key={u.id || u.email}
                      className="group transition-colors duration-150"
                      style={{ borderTop: `1px solid ${colors.outlineVariant}` }}
                      onMouseEnter={(e) => e.currentTarget.style.background = colors.surfaceContainerLow}
                      onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                    >
                      {/* Name / Avatar */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div
                            style={{
                              background: isCurrentUser ? colors.primaryFixed : colors.surfaceContainerHigh,
                              color: isCurrentUser ? colors.primary : colors.onSurfaceVariant,
                              border: `1px solid ${colors.outlineVariant}`,
                            }}
                            className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0"
                          >
                            {getInitials(u.email)}
                          </div>
                          <div>
                            <span
                              style={{ color: colors.onSurface, fontSize: '14px', fontWeight: 500 }}
                              className="group-hover:text-[#3525cd] transition-colors"
                            >
                              {displayName}
                            </span>
                            {isCurrentUser && (
                              <span
                                style={{
                                  background: colors.primaryFixed,
                                  color: colors.primary,
                                  border: `1px solid ${colors.primary}33`,
                                  fontSize: '11px',
                                  fontWeight: 600,
                                  marginLeft: '6px',
                                  padding: '1px 6px',
                                  borderRadius: '4px',
                                }}
                              >
                                You
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Email */}
                      <td className="py-3 px-4">
                        <span style={{ color: colors.onSurfaceVariant, fontSize: '14px', fontFamily: 'JetBrains Mono, monospace' }}>
                          {u.email || '—'}
                        </span>
                      </td>

                      {/* Joined Date */}
                      <td className="py-3 px-4">
                        <span style={{ color: colors.onSurfaceVariant, fontSize: '14px' }}>{joinedDate}</span>
                      </td>

                      {/* Role */}
                      <td className="py-3 px-4">
                        <span
                          style={{
                            background: colors.secondaryContainer,
                            color: colors.onSecondaryContainer,
                            border: `1px solid ${colors.onSecondaryContainer}33`,
                            fontSize: '12px',
                            fontWeight: 500,
                            padding: '2px 8px',
                            borderRadius: '4px',
                          }}
                        >
                          {u.role || 'authenticated'}
                        </span>
                      </td>


                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Footer */}
        {!loading && filteredUsers.length > 0 && (
          <div
            style={{
              borderTop: `1px solid ${colors.outlineVariant}`,
              background: `${colors.surfaceContainerLowest}80`,
            }}
            className="px-4 py-3 flex items-center justify-between"
          >
            <p style={{ color: colors.onSurfaceVariant, fontSize: '14px' }}>
              Showing{' '}
              <span style={{ fontWeight: 500, color: colors.onSurface }}>{filteredUsers.length}</span>
              {' '}of{' '}
              <span style={{ fontWeight: 500, color: colors.onSurface }}>{users.length}</span>
              {' '}{setupNeeded ? 'detected' : 'registered'} users
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
