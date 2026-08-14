import React, { useState, useEffect, useMemo } from 'react';
import { supabase } from '../supabase';
import { colors } from '../utils/theme';
import AddTaskModal from '../components/AddTaskModal';
import PriorityBadge from '../components/PriorityBadge';
import StatusBadge from '../components/StatusBadge';

export default function MyTasks({ currentUser, showToast }) {
  const [tasks, setTasks] = useState([]);
  const [loadingTasks, setLoadingTasks] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');

  useEffect(() => {
    if (currentUser) {
      fetchTasks(currentUser.id);
    }
  }, [currentUser]);

  const fetchTasks = async (userId) => {
    setLoadingTasks(true);
    let { data, error } = await supabase.from('task').select('*').eq('user_id', userId).order('created_at', { ascending: false });
    if (error?.message?.includes("Could not find the table 'public.task'")) {
      const fb = await supabase.from('tasks').select('*').eq('user_id', userId).order('created_at', { ascending: false });
      if (!fb.error) { data = fb.data; error = null; }
    }
    if (error) showToast('Error loading tasks: ' + error.message, 'error');
    else setTasks(data || []);
    setLoadingTasks(false);
  };

  const handleSaveTask = async (taskData) => {
    if (!currentUser) return;
    const isEdit = !!taskData.id;
    
    if (isEdit) {
      let { error } = await supabase.from('task').update({
        title: taskData.title,
        description: taskData.description,
        priority: taskData.priority
      }).eq('id', taskData.id);

      if (error?.message?.includes("Could not find the table")) {
        const fb = await supabase.from('tasks').update({
          title: taskData.title,
          description: taskData.description,
          priority: taskData.priority
        }).eq('id', taskData.id);
        error = fb.error;
      }
      
      if (error) showToast('Failed to update task', 'error');
      else { showToast('Task updated', 'success'); fetchTasks(currentUser.id); }
    } else {
      const newTask = { title: taskData.title, description: taskData.description, priority: taskData.priority, user_id: currentUser.id, status: 'pending' };
      let { error } = await supabase.from('task').insert([newTask]);
      if (error?.message?.includes("Could not find the table")) {
        const fb = await supabase.from('tasks').insert([newTask]);
        error = fb.error;
      }
      if (error) showToast(error.message?.includes('Could not find the table') ? "Table 'task' not found. Run SQL migration first." : 'Failed: ' + error.message, 'error');
      else { showToast('Task created', 'success'); fetchTasks(currentUser.id); }
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    setTasks((prev) => prev.map((t) => t.id === taskId ? { ...t, status: newStatus } : t));
    let { error } = await supabase.from('task').update({ status: newStatus }).eq('id', taskId);
    if (error?.message?.includes("Could not find the table")) {
      const fb = await supabase.from('tasks').update({ status: newStatus }).eq('id', taskId);
      error = fb.error;
    }
    if (error) { showToast('Failed to update status', 'error'); if (currentUser) fetchTasks(currentUser.id); }
  };

  const handleDeleteTask = async (taskId) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    let { error } = await supabase.from('task').delete().eq('id', taskId);
    if (error?.message?.includes("Could not find the table")) {
      const fb = await supabase.from('tasks').delete().eq('id', taskId);
      error = fb.error;
    }
    if (error) { showToast('Failed to delete task', 'error'); if (currentUser) fetchTasks(currentUser.id); }
    else showToast('Task deleted', 'info');
  };

  const filteredTasks = useMemo(() =>
    tasks.filter((t) => {
      const q = searchQuery.toLowerCase();
      const matchSearch = t.title?.toLowerCase().includes(q) || t.description?.toLowerCase().includes(q);
      const matchStatus = statusFilter === 'all' || t.status === statusFilter;
      const matchPriority = priorityFilter === 'all' || t.priority === priorityFilter;
      return matchSearch && matchStatus && matchPriority;
    }),
    [tasks, searchQuery, statusFilter, priorityFilter]
  );

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === 'completed').length;
    const inProgress = tasks.filter((t) => t.status === 'in-progress').length;
    const pending = tasks.filter((t) => t.status === 'pending' || !t.status).length;
    return { total, completed, inProgress, pending };
  }, [tasks]);

  return (
    <div className="max-w-[1200px] mx-auto space-y-6">
      {showModal && <AddTaskModal onClose={() => { setShowModal(false); setTaskToEdit(null); }} onSave={handleSaveTask} initialData={taskToEdit} />}

      {/* Page Header */}
      <div
        style={{ borderBottom: `1px solid ${colors.outlineVariant}` }}
        className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6"
      >
        <div>
          <h1 style={{ color: colors.onSurface, fontSize: '36px', fontWeight: 700, letterSpacing: '-0.02em' }}>
            My Tasks
          </h1>
          <p style={{ color: colors.onSurfaceVariant, fontSize: '16px' }}>
            Manage your personal tasks and track progress.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => { setTaskToEdit(null); setShowModal(true); }}
            style={{ background: colors.primary, color: colors.onPrimary, fontFamily: 'Inter, sans-serif' }}
            className="inline-flex items-center gap-2 h-10 px-4 py-2 text-sm font-medium rounded-md hover:opacity-90 shadow-sm transition-opacity focus:outline-none focus:ring-2 focus:ring-[#3525cd] focus:ring-offset-2"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            New Task
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total', value: stats.total, icon: 'assignment', color: colors.primary, bg: colors.primaryFixed },
          { label: 'In Progress', value: stats.inProgress, icon: 'pending', color: '#b45309', bg: '#fff8e1' },
          { label: 'Completed', value: stats.completed, icon: 'check_circle', color: '#166534', bg: '#dcfce7' },
          { label: 'Pending', value: stats.pending, icon: 'schedule', color: colors.onSurfaceVariant, bg: colors.surfaceContainerHigh },
        ].map(({ label, value, icon, color, bg }) => (
          <div
            key={label}
            style={{
              background: colors.surfaceContainerLowest,
              border: `1px solid ${colors.outlineVariant}`,
            }}
            className="rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex items-center gap-3 mb-3">
              <div style={{ background: bg, color }} className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0">
                <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>{icon}</span>
              </div>
              <span style={{ color: colors.onSurfaceVariant, fontSize: '12px', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase', fontFamily: 'JetBrains Mono, monospace' }}>
                {label}
              </span>
            </div>
            <div style={{ color: colors.onSurface, fontSize: '28px', fontWeight: 700 }}>{value}</div>
          </div>
        ))}
      </div>

      {/* Toolbar / Filters */}
      <div
        style={{
          background: colors.surfaceContainerLowest,
          border: `1px solid ${colors.outlineVariant}`,
        }}
        className="flex flex-col sm:flex-row gap-4 justify-between items-center p-3 rounded-lg shadow-sm"
      >
        {/* Inline search */}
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
            placeholder="Filter tasks by title or description..."
            type="text"
            style={{
              background: colors.surface,
              border: `1px solid ${colors.outlineVariant}`,
              color: colors.onSurface,
              fontFamily: 'Inter, sans-serif',
              fontSize: '14px',
            }}
            className="w-full pl-10 pr-4 h-9 rounded-md focus:outline-none focus:ring-2 focus:ring-[#3525cd] focus:border-transparent transition-shadow placeholder:text-[#c7c4d8]"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          {/* Status filter */}
          <div
            style={{
              border: `1px solid ${colors.outlineVariant}`,
              background: colors.surface,
              color: colors.onSurfaceVariant,
              fontSize: '14px',
              fontFamily: 'Inter, sans-serif',
            }}
            className="flex items-center gap-2 rounded-md px-3 h-9 cursor-pointer hover:bg-[#eff4ff] transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">filter_list</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              style={{ background: 'transparent', color: 'inherit', fontSize: '14px', fontFamily: 'Inter, sans-serif' }}
              className="focus:outline-none cursor-pointer"
            >
              <option value="all">Status: All</option>
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          {/* Priority filter */}
          <div
            style={{
              border: `1px solid ${colors.outlineVariant}`,
              background: colors.surface,
              color: colors.onSurfaceVariant,
              fontSize: '14px',
              fontFamily: 'Inter, sans-serif',
            }}
            className="flex items-center gap-2 rounded-md px-3 h-9 cursor-pointer hover:bg-[#eff4ff] transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">sort</span>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              style={{ background: 'transparent', color: 'inherit', fontSize: '14px', fontFamily: 'Inter, sans-serif' }}
              className="focus:outline-none cursor-pointer"
            >
              <option value="all">Priority: All</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Data Table */}
      <div
        style={{
          background: colors.surfaceContainerLowest,
          border: `1px solid ${colors.outlineVariant}`,
        }}
        className="rounded-xl shadow-sm overflow-hidden flex flex-col"
      >
        {loadingTasks ? (
          <div className="py-20 flex flex-col items-center gap-3" style={{ color: colors.onSurfaceVariant }}>
            <span className="material-symbols-outlined animate-spin text-[32px]">progress_activity</span>
            <p style={{ fontSize: '14px' }}>Loading your tasks...</p>
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="py-20 flex flex-col items-center gap-3 text-center px-4" style={{ color: colors.onSurfaceVariant }}>
            <span className="material-symbols-outlined text-[40px]" style={{ color: colors.outlineVariant }}>assignment</span>
            <p style={{ color: colors.onSurface, fontSize: '16px', fontWeight: 500 }}>No tasks found</p>
            <p style={{ fontSize: '14px' }}>
              {searchQuery || statusFilter !== 'all' || priorityFilter !== 'all'
                ? 'Try adjusting your filters.'
                : 'Get started by creating your first task.'}
            </p>
            {!searchQuery && statusFilter === 'all' && priorityFilter === 'all' && (
              <button
                onClick={() => { setTaskToEdit(null); setShowModal(true); }}
                style={{ background: colors.primary, color: colors.onPrimary, fontFamily: 'Inter, sans-serif', fontSize: '14px' }}
                className="mt-2 inline-flex items-center gap-2 h-9 px-4 rounded-md font-medium hover:opacity-90 transition-opacity"
              >
                <span className="material-symbols-outlined text-[16px]">add</span>
                New Task
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto table-scrollbar">
            <table className="w-full text-left border-collapse whitespace-nowrap min-w-[640px]">
              <thead>
                <tr style={{ background: `${colors.surfaceContainerLow}80` }}>
                  {['Task', 'Priority', 'Status', 'Actions'].map((h) => (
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
              <tbody style={{ borderColor: colors.outlineVariant }} className="divide-y">
                {filteredTasks.map((t) => (
                  <tr
                    key={t.id}
                    className="group transition-colors duration-150"
                    style={{ '--hover-bg': colors.surfaceContainerLow }}
                    onMouseEnter={(e) => e.currentTarget.style.background = colors.surfaceContainerLow}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                  >
                    {/* Task Title & Description */}
                    <td className="py-3 px-4 w-[45%]">
                      <div className="flex items-center gap-3">
                        {/* Checkbox circle */}
                        <button
                          type="button"
                          onClick={() => handleStatusChange(t.id, t.status === 'completed' ? 'pending' : 'completed')}
                          style={{ color: t.status === 'completed' ? '#166534' : colors.outlineVariant }}
                          className="flex-shrink-0 hover:opacity-70 transition-opacity"
                          title="Toggle complete"
                        >
                          <span
                            className="material-symbols-outlined text-[22px]"
                            style={{ fontVariationSettings: t.status === 'completed' ? "'FILL' 1" : "'FILL' 0" }}
                          >
                            {t.status === 'completed' ? 'check_circle' : 'radio_button_unchecked'}
                          </span>
                        </button>
                        <div>
                          <span
                            style={{
                              color: t.status === 'completed' ? colors.onSurfaceVariant : colors.onSurface,
                              fontSize: '14px',
                              fontWeight: 500,
                              textDecoration: t.status === 'completed' ? 'line-through' : 'none',
                            }}
                            className="group-hover:text-[#3525cd] transition-colors"
                          >
                            {t.title}
                          </span>
                          {t.description && (
                            <p style={{ color: colors.onSurfaceVariant, fontSize: '12px' }} className="mt-0.5 truncate max-w-xs">
                              {t.description}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Priority */}
                    <td className="py-3 px-4">
                      <PriorityBadge priority={t.priority || 'medium'} />
                    </td>

                    {/* Status */}
                    <td className="py-3 px-4">
                      <StatusBadge status={t.status || 'pending'} />
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        {/* Status quick change */}
                        <select
                          value={t.status || 'pending'}
                          onChange={(e) => handleStatusChange(t.id, e.target.value)}
                          style={{
                            border: `1px solid ${colors.outlineVariant}`,
                            background: colors.surfaceContainerLowest,
                            color: colors.onSurfaceVariant,
                            fontSize: '12px',
                            fontFamily: 'Inter, sans-serif',
                          }}
                          className="h-8 px-2 rounded-md focus:outline-none focus:ring-1 focus:ring-[#3525cd] mr-1 cursor-pointer"
                        >
                          <option value="pending">Pending</option>
                          <option value="in-progress">In Progress</option>
                          <option value="completed">Completed</option>
                        </select>

                        <button
                          onClick={() => { setTaskToEdit(t); setShowModal(true); }}
                          style={{ color: colors.onSurfaceVariant }}
                          className="p-1.5 rounded-md hover:text-[#3525cd] hover:bg-[#e2dfff] transition-colors"
                          title="Edit Task"
                        >
                          <span className="material-symbols-outlined text-[20px]">edit</span>
                        </button>
                        <button
                          onClick={() => handleDeleteTask(t.id)}
                          style={{ color: colors.onSurfaceVariant }}
                          className="p-1.5 rounded-md hover:text-[#ba1a1a] hover:bg-[#ffdad6] transition-colors"
                          title="Delete Task"
                        >
                          <span className="material-symbols-outlined text-[20px]">delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Table Footer Pagination-style info */}
        {filteredTasks.length > 0 && (
          <div
            style={{
              borderTop: `1px solid ${colors.outlineVariant}`,
              background: `${colors.surfaceContainerLowest}80`,
            }}
            className="px-4 py-3 flex items-center justify-between"
          >
            <p style={{ color: colors.onSurfaceVariant, fontSize: '14px' }}>
              Showing{' '}
              <span style={{ fontWeight: 500, color: colors.onSurface }}>{filteredTasks.length}</span>
              {' '}of{' '}
              <span style={{ fontWeight: 500, color: colors.onSurface }}>{tasks.length}</span>
              {' '}tasks
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
