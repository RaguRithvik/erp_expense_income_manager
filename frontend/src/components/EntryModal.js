import React from 'react';
import { createPortal } from 'react-dom';
import { FaTimes } from 'react-icons/fa';

function EntryModal({
  isOpen,
  title,
  submitLabel,
  formData,
  onChange,
  categories,
  subCategories,
  onSubmit,
  onClose,
  loading,
  error,
  editingId,
}) {
  if (!isOpen) return null;

  const inputClass =
    'w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-base transition focus:border-emerald-400 focus:bg-white focus:outline-none';

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 sm:items-center sm:p-4">
      <div className="flex max-h-[92svh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[24px] bg-white shadow-2xl sm:rounded-[24px]">
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <h3 className="text-lg font-semibold text-slate-800">{title}</h3>
            <p className="text-sm text-slate-500">
              {editingId ? 'Update the entry below.' : 'Add a new entry in seconds.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-200 hover:text-slate-700"
            aria-label="Close"
          >
            <FaTimes className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="overflow-y-auto p-5 pb-0 sm:p-6 sm:pb-0">
          {error && (
            <div className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">Category *</label>
              <select name="category" value={formData.category} onChange={onChange} className={inputClass}>
                <option value="">Select a category</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">Sub Category</label>
              <select name="sub_category" value={formData.sub_category} onChange={onChange} className={inputClass}>
                <option value="">Select a sub category (optional)</option>
                {subCategories.map((sub) => (
                  <option key={sub._id} value={sub._id}>
                    {sub.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">Date *</label>
              <input type="date" name="date" value={formData.date} onChange={onChange} className={inputClass} />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">Amount *</label>
              <input
                type="number"
                name="amount"
                value={formData.amount}
                onChange={onChange}
                placeholder="0.00"
                step="0.01"
                min="0"
                className={`${inputClass} no-spinner`}
              />
            </div>
          </div>

          <div className="mt-4">
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Description
              <span className="ml-2 font-normal text-slate-400">
                {formData.description.length}/1000
              </span>
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={onChange}
              placeholder="Enter description (optional)"
              rows="3"
              maxLength={1000}
              className={`${inputClass} resize-none`}
            />
          </div>

          <div className="sticky bottom-0 -mx-5 mt-6 flex gap-3 border-t border-slate-200 bg-white/95 px-5 py-4 backdrop-blur sm:-mx-6 sm:px-6">
            <button type="button" className="flex-1 rounded-full border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="flex-1 rounded-full bg-slate-900 px-4 py-3 text-sm font-semibold text-white disabled:opacity-70" disabled={loading}>
              {loading ? 'Saving...' : submitLabel}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}

export default EntryModal;
