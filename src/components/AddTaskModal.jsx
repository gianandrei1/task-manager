import React, { useState } from 'react';
import { colors } from '../utils/theme';

export default function AddTaskModal({ onClose, onSave, initialData }) {
  const [title, setTitle] = useState(initialData?.title || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [priority, setPriority] = useState(initialData?.priority || 'medium');
  const [submitting, setSubmitting] = useState(false);

  const isEdit = !!initialData;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    await onSave({ 
      id: initialData?.id,
      title: title.trim(), 
      description: description.trim(), 
      priority 
    });
    setSubmitting(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.4)' }}>
      <div
        style={{
          background: colors.surfaceContainerLowest,
          border: `1px solid ${colors.outlineVariant}`,
          fontFamily: 'Inter, sans-serif',
        }}
        className="w-full max-w-md rounded-xl shadow-2xl overflow-hidden"
      >
        {/* Modal header */}
        <div
          style={{ borderBottom: `1px solid ${colors.outlineVariant}` }}
          className="flex items-center justify-between px-6 py-4"
        >
          <h2 style={{ color: colors.onSurface, fontSize: '18px', fontWeight: 600 }}>
            {isEdit ? 'Edit Task' : 'New Task'}
          </h2>
          <button onClick={onClose} style={{ color: colors.onSurfaceVariant }} className="p-1 rounded hover:bg-[#eff4ff] transition-colors">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* Modal body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label style={{ color: colors.onSurface, fontSize: '14px', fontWeight: 500 }} className="block mb-1">
              Title <span style={{ color: colors.error }}>*</span>
            </label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What needs to be done?"
              style={{
                background: colors.surfaceContainerLowest,
                border: `1px solid ${colors.outlineVariant}`,
                color: colors.onSurface,
                fontFamily: 'Inter, sans-serif',
                fontSize: '14px',
              }}
              className="w-full h-10 px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3525cd] focus:border-transparent transition-all placeholder:text-[#777587]"
            />
          </div>

          <div>
            <label style={{ color: colors.onSurface, fontSize: '14px', fontWeight: 500 }} className="block mb-1">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add more details (optional)..."
              rows={3}
              style={{
                background: colors.surfaceContainerLowest,
                border: `1px solid ${colors.outlineVariant}`,
                color: colors.onSurface,
                fontFamily: 'Inter, sans-serif',
                fontSize: '14px',
              }}
              className="w-full px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3525cd] focus:border-transparent transition-all resize-none placeholder:text-[#777587]"
            />
          </div>

          <div>
            <label style={{ color: colors.onSurface, fontSize: '14px', fontWeight: 500 }} className="block mb-2">
              Priority
            </label>
            <div className="flex gap-2">
              {['low', 'medium', 'high'].map((p) => {
                const isSelected = priority === p;
                const bColor = { high: colors.error, medium: '#b45309', low: colors.onSurfaceVariant }[p];
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPriority(p)}
                    style={
                      isSelected
                        ? { background: bColor + '18', color: bColor, border: `1.5px solid ${bColor}`, fontWeight: 600 }
                        : { background: 'transparent', color: colors.onSurfaceVariant, border: `1px solid ${colors.outlineVariant}` }
                    }
                    className="flex-1 py-2 text-sm rounded-lg capitalize transition-all"
                  >
                    {p === 'high' && <span className="material-symbols-outlined text-[14px] mr-1" style={{ fontVariationSettings: "'FILL' 1" }}>local_fire_department</span>}
                    {p}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              style={{
                color: colors.onSurface,
                border: `1px solid ${colors.outlineVariant}`,
                background: colors.surfaceContainerLowest,
                fontFamily: 'Inter, sans-serif',
              }}
              className="flex-1 h-10 rounded-lg text-sm font-medium hover:bg-[#eff4ff] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              style={{
                background: colors.primary,
                color: colors.onPrimary,
                fontFamily: 'Inter, sans-serif',
              }}
              className="flex-1 h-10 rounded-lg text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {submitting ? (
                <span className="material-symbols-outlined animate-spin text-[18px]">progress_activity</span>
              ) : (
                <>
                  <span className="material-symbols-outlined text-[18px]">
                    {isEdit ? 'save' : 'add'}
                  </span>
                  {isEdit ? 'Save Changes' : 'Add Task'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
