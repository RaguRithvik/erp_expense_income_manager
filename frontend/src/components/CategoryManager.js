import React, { useState } from 'react';
import { FaEdit, FaFolderPlus, FaPlus, FaTag, FaTimes, FaTrash } from 'react-icons/fa';
import * as AllIcons from 'react-icons/fa';
import * as BiIcons from 'react-icons/bi';
import * as MdIcons from 'react-icons/md';
import {
  useGetCategoriesQuery,
  useAddCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
} from '../services/api';
import IconPicker from './IconPicker';
import ConfirmDialog from './ConfirmDialog';
import toast from 'react-hot-toast';
import '../styles/Manager.css';

function CategoryIcon({ iconName }) {
  const iconMap = { ...AllIcons, ...BiIcons, ...MdIcons };
  const Icon = iconMap[iconName] || FaTag;
  return <Icon className="h-6 w-6 text-emerald-600" />;
}

function CategoryManager() {
  const { data: categories = [], isLoading, isError, error } = useGetCategoriesQuery();
  const [addCategory] = useAddCategoryMutation();
  const [updateCategory] = useUpdateCategoryMutation();
  const [deleteCategory] = useDeleteCategoryMutation();

  const [formData, setFormData] = useState({ name: '', description: '', icon: 'FaTag' });
  const [editingId, setEditingId] = useState(null);
  const [formError, setFormError] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const resetForm = () => {
    setEditingId(null);
    setFormData({ name: '', description: '', icon: 'FaTag' });
    setFormOpen(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setFormError('Category name is required');
      return;
    }

    try {
      if (editingId) {
        await updateCategory({ id: editingId, body: formData }).unwrap();
        toast.success('Category updated successfully');
      } else {
        await addCategory(formData).unwrap();
        toast.success('Category added successfully');
      }
      resetForm();
      setFormError('');
    } catch (err) {
      setFormError('Failed to save category: ' + (err?.data?.message || err.message));
    }
  };

  const handleEdit = (category) => {
    setFormData({
      name: category.name,
      description: category.description,
      icon: category.icon || 'FaTag',
    });
    setEditingId(category._id);
    setFormOpen(true);
  };

  const handleDelete = (id) => setDeleteTarget(id);

  const cancelDelete = () => {
    setDeleteTarget(null);
    setFormError('');
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteCategory(deleteTarget).unwrap();
      toast.success('Category deleted successfully');
      setDeleteTarget(null);
    } catch (err) {
      setFormError('Failed to delete category: ' + (err?.data?.message || err.message));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="overflow-hidden rounded-3xl bg-white p-3 md:p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-slate-800 md:text-2xl">Manage Categories</h2>
          <p className="text-sm text-slate-500">Create and organize category labels.</p>
        </div>
        <button
          type="button"
          className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-slate-900 text-white"
          onClick={() => setFormOpen((open) => !open)}
          aria-label={formOpen ? 'Close category form' : 'Open category form'}
        >
          {formOpen ? <FaTimes className="h-4 w-4" /> : <FaPlus className="h-4 w-4" />}
        </button>
      </div>

      {formError && <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{formError}</div>}

      {formOpen && (
        <form onSubmit={handleSubmit} className="mb-6 rounded-3xl border border-slate-200 bg-slate-50 p-4 md:p-6">
          <div className="mb-5">
            <label className="mb-2 block text-sm font-semibold text-slate-700">Category Name *</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              placeholder="Enter category name"
              className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-base transition focus:border-emerald-400 focus:outline-none"
            />
          </div>

          <div className="mb-5">
            <label className="mb-2 block text-sm font-semibold text-slate-700">Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Enter description"
              rows="3"
              className="w-full resize-none rounded-2xl border border-slate-200 bg-white px-4 py-3 text-base transition focus:border-emerald-400 focus:outline-none"
            />
          </div>

          <div className="mb-5">
            <label className="mb-2 block text-sm font-semibold text-slate-700">Icon</label>
            <IconPicker selected={formData.icon} onChange={(icon) => setFormData({ ...formData, icon })} />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <button type="submit" className="flex flex-1 items-center justify-center gap-2 rounded-full bg-slate-900 px-4 py-3 text-sm font-semibold text-white">
              {editingId ? <FaEdit className="h-3.5 w-3.5" /> : <FaFolderPlus className="h-3.5 w-3.5" />}
              {editingId ? 'Update' : 'Add'} Category
            </button>
            {editingId && (
              <button type="button" className="rounded-full border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700" onClick={resetForm}>
                Cancel
              </button>
            )}
          </div>
        </form>
      )}

      {isLoading ? (
        <div className="py-8 text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-b-2 border-emerald-500"></div>
          <p className="mt-2 text-gray-600">Loading categories...</p>
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Failed to load categories: {error?.data?.message || error?.message || 'Unknown error'}
        </div>
      ) : (
        <>
        <div className="space-y-3 md:hidden">
          {categories.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-sm text-gray-500">
              No categories found. Create one to get started!
            </div>
          ) : (
            categories.map((category) => (
              <div key={category._id} className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-2xl bg-white">
                    <CategoryIcon iconName={category.icon} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-slate-800">{category.name}</p>
                    <p className="mt-1 line-clamp-2 text-sm text-slate-500">{category.description || 'No description'}</p>
                    <p className="mt-2 text-xs text-slate-400">{new Date(category.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="mt-4 flex gap-2">
                  <button className="flex flex-1 items-center justify-center gap-1 rounded-full bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-700" onClick={() => handleEdit(category)}>
                    <FaEdit className="h-3 w-3" />
                    Edit
                  </button>
                  <button className="flex flex-1 items-center justify-center gap-1 rounded-full bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700" onClick={() => handleDelete(category._id)}>
                    <FaTrash className="h-3 w-3" />
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[720px]">
            <thead className="border-b-2 border-gray-300 bg-gray-100">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">Icon</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">Name</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">Description</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">Created</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-4 py-8 text-center text-gray-500">
                    No categories found. Create one to get started!
                  </td>
                </tr>
              ) : (
                categories.map((category) => (
                  <tr key={category._id} className="border-b transition hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm">
                      <CategoryIcon iconName={category.icon} />
                    </td>
                    <td className="px-4 py-3 text-sm font-medium text-slate-800">{category.name}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{category.description}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{new Date(category.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-3 text-sm">
                      <div className="flex flex-wrap gap-2">
                        <button className="flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1.5 text-sm font-semibold text-emerald-700" onClick={() => handleEdit(category)}>
                          <FaEdit className="h-3 w-3" />
                          Edit
                        </button>
                        <button className="flex items-center gap-1 rounded-full bg-rose-50 px-3 py-1.5 text-sm font-semibold text-rose-700" onClick={() => handleDelete(category._id)}>
                          <FaTrash className="h-3 w-3" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        </>
      )}

      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete category"
        message="Are you sure you want to delete this category? This action cannot be undone."
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={cancelDelete}
      />
    </div>
  );
}

export default CategoryManager;
