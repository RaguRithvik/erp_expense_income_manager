import React, { useState } from 'react';
import { FaEdit, FaFolderPlus, FaPlus, FaTag, FaTimes, FaTrash } from 'react-icons/fa';
import * as AllIcons from 'react-icons/fa';
import * as BiIcons from 'react-icons/bi';
import * as MdIcons from 'react-icons/md';
import {
  useGetSubCategoriesQuery,
  useGetCategoriesQuery,
  useAddSubCategoryMutation,
  useUpdateSubCategoryMutation,
  useDeleteSubCategoryMutation,
} from '../services/api';
import IconPicker from './IconPicker';
import ConfirmDialog from './ConfirmDialog';
import toast from 'react-hot-toast';
import '../styles/Manager.css';

function SubCategoryIcon({ iconName }) {
  const iconMap = { ...AllIcons, ...BiIcons, ...MdIcons };
  const Icon = iconMap[iconName] || FaTag;
  return <Icon className="h-6 w-6 text-emerald-600" />;
}

function SubCategoryManager() {
  const { data: subCategories = [], isLoading, isError, error } = useGetSubCategoriesQuery();
  const { data: categories = [] } = useGetCategoriesQuery();
  const [addSubCategory] = useAddSubCategoryMutation();
  const [updateSubCategory] = useUpdateSubCategoryMutation();
  const [deleteSubCategory] = useDeleteSubCategoryMutation();

  const [formData, setFormData] = useState({ categories_id: '', name: '', description: '', icon: 'FaTag' });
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
    setFormData({ categories_id: '', name: '', description: '', icon: 'FaTag' });
    setFormOpen(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.categories_id || !formData.name.trim()) {
      setFormError('Category and sub-category name are required');
      return;
    }

    try {
      if (editingId) {
        await updateSubCategory({ id: editingId, body: formData }).unwrap();
        toast.success('Sub-category updated successfully');
      } else {
        await addSubCategory(formData).unwrap();
        toast.success('Sub-category added successfully');
      }
      resetForm();
      setFormError('');
    } catch (err) {
      setFormError('Failed to save sub-category: ' + (err?.data?.message || err.message));
    }
  };

  const handleEdit = (subCat) => {
    setFormData({
      categories_id: subCat.categories_id._id || subCat.categories_id,
      name: subCat.name,
      description: subCat.description,
      icon: subCat.icon || 'FaTag',
    });
    setEditingId(subCat._id);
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
      await deleteSubCategory(deleteTarget).unwrap();
      toast.success('Sub-category deleted successfully');
      setDeleteTarget(null);
    } catch (err) {
      setFormError('Failed to delete sub-category: ' + (err?.data?.message || err.message));
    } finally {
      setDeleting(false);
    }
  };

  const getCategoryName = (categoryId) => {
    const category = categories.find((c) => c._id === categoryId);
    return category ? category.name : 'Unknown';
  };

  return (
    <div className="overflow-hidden rounded-3xl bg-white p-3 md:p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-slate-800 md:text-2xl">Manage Sub-Categories</h2>
          <p className="text-sm text-slate-500">Create category-specific labels.</p>
        </div>
        <button
          type="button"
          className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-slate-900 text-white"
          onClick={() => setFormOpen((open) => !open)}
          aria-label={formOpen ? 'Close sub-category form' : 'Open sub-category form'}
        >
          {formOpen ? <FaTimes className="h-4 w-4" /> : <FaPlus className="h-4 w-4" />}
        </button>
      </div>

      {formError && <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{formError}</div>}

      {formOpen && (
        <form onSubmit={handleSubmit} className="mb-6 rounded-3xl border border-slate-200 bg-slate-50 p-4 md:p-6">
          <div className="mb-5">
            <label className="mb-2 block text-sm font-semibold text-slate-700">Category *</label>
            <select
              name="categories_id"
              value={formData.categories_id}
              onChange={handleInputChange}
              className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-base transition focus:border-emerald-400 focus:outline-none"
            >
              <option value="">Select a category</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="mb-5">
            <label className="mb-2 block text-sm font-semibold text-slate-700">Sub-Category Name *</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              placeholder="Enter sub-category name"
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
              {editingId ? 'Update' : 'Add'} Sub-Category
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
          <p className="mt-2 text-gray-600">Loading sub-categories...</p>
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Failed to load sub-categories: {error?.data?.message || error?.message || 'Unknown error'}
        </div>
      ) : (
        <>
        <div className="space-y-3 md:hidden">
          {subCategories.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-sm text-gray-500">
              No sub-categories found. Create one to get started!
            </div>
          ) : (
            subCategories.map((subCat) => (
              <div key={subCat._id} className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-2xl bg-white">
                    <SubCategoryIcon iconName={subCat.icon} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-slate-800">{subCat.name}</p>
                    <p className="mt-1 text-sm text-slate-500">{getCategoryName(subCat.categories_id._id || subCat.categories_id)}</p>
                    <p className="mt-1 line-clamp-2 text-sm text-slate-500">{subCat.description || 'No description'}</p>
                    <p className="mt-2 text-xs text-slate-400">{new Date(subCat.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="mt-4 flex gap-2">
                  <button className="flex flex-1 items-center justify-center gap-1 rounded-full bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-700" onClick={() => handleEdit(subCat)}>
                    <FaEdit className="h-3 w-3" />
                    Edit
                  </button>
                  <button className="flex flex-1 items-center justify-center gap-1 rounded-full bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700" onClick={() => handleDelete(subCat._id)}>
                    <FaTrash className="h-3 w-3" />
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[820px]">
            <thead className="border-b-2 border-gray-300 bg-gray-100">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">Icon</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">Category</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">Name</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">Description</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">Created</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {subCategories.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-4 py-8 text-center text-gray-500">
                    No sub-categories found. Create one to get started!
                  </td>
                </tr>
              ) : (
                subCategories.map((subCat) => (
                  <tr key={subCat._id} className="border-b transition hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm">
                      <SubCategoryIcon iconName={subCat.icon} />
                    </td>
                    <td className="px-4 py-3 text-sm font-medium text-slate-800">
                      {getCategoryName(subCat.categories_id._id || subCat.categories_id)}
                    </td>
                    <td className="px-4 py-3 text-sm font-medium text-slate-800">{subCat.name}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{subCat.description}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{new Date(subCat.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-3 text-sm">
                      <div className="flex flex-wrap gap-2">
                        <button className="flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1.5 text-sm font-semibold text-emerald-700" onClick={() => handleEdit(subCat)}>
                          <FaEdit className="h-3 w-3" />
                          Edit
                        </button>
                        <button className="flex items-center gap-1 rounded-full bg-rose-50 px-3 py-1.5 text-sm font-semibold text-rose-700" onClick={() => handleDelete(subCat._id)}>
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
        title="Delete sub-category"
        message="Are you sure you want to delete this sub-category? This action cannot be undone."
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={cancelDelete}
      />
    </div>
  );
}

export default SubCategoryManager;
