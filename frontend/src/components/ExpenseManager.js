import React, { useState } from 'react';
import { FaEdit, FaFilter, FaPlus, FaTrash } from 'react-icons/fa';
import toast from 'react-hot-toast';
import {
  useGetExpensesQuery,
  useGetCategoriesQuery,
  useGetSubCategoriesQuery,
  useAddExpenseMutation,
  useUpdateExpenseMutation,
  useDeleteExpenseMutation,
} from '../services/api';
import EntryModal from './EntryModal';
import Pagination from './Pagination';
import ConfirmDialog from './ConfirmDialog';
import '../styles/Manager.css';

const DEFAULT_FILTERS = { category: '', sub_category: '', dateFrom: '', dateTo: '' };

function ExpenseManager() {
  const [formData, setFormData] = useState({
    category: '',
    sub_category: '',
    date: new Date().toISOString().split('T')[0],
    amount: '',
    description: '',
  });
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const listQuery = useGetExpensesQuery({ ...filters, page, limit });
  const { data: categories = [] } = useGetCategoriesQuery();
  const { data: subCategoriesData = [] } = useGetSubCategoriesQuery();

  const [addExpense] = useAddExpenseMutation();
  const [updateExpense] = useUpdateExpenseMutation();
  const [deleteExpense] = useDeleteExpenseMutation();

  const loading = listQuery.isLoading || listQuery.isFetching;
  const expenses = listQuery.data?.items || [];
  const trend = listQuery.data?.trend || [];
  const pagination = listQuery.data?.pagination;
  const totalItems = pagination?.totalItems || 0;
  const totalPages = pagination?.totalPages || 1;

  const subCategories = subCategoriesData.filter(
    (sub) => sub.categories_id === formData.category || sub.categories_id?._id === formData.category
  );

  const openModal = (expense = null) => {
    if (expense) {
      setFormData({
        category: expense.category._id || expense.category,
        sub_category: expense.sub_category?._id || expense.sub_category || '',
        date: new Date(expense.date).toISOString().split('T')[0],
        amount: expense.amount,
        description: expense.description,
      });
      setEditingId(expense._id);
    } else {
      setFormData({
        category: '',
        sub_category: '',
        date: new Date().toISOString().split('T')[0],
        amount: '',
        description: '',
      });
      setEditingId(null);
    }
    setError('');
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingId(null);
    setFormData({
      category: '',
      sub_category: '',
      date: new Date().toISOString().split('T')[0],
      amount: '',
      description: '',
    });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name === 'amount') {
      const cleaned = value.replace(/[^\d.]/g, '');
      const [whole, ...rest] = cleaned.split('.');
      const normalized = rest.length ? `${whole || '0'}.${rest.join('')}` : whole || '';
      setFormData((prev) => ({ ...prev, amount: normalized === '' ? '' : `${Math.max(0, Number(normalized))}` }));
      return;
    }

    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters({ ...filters, [name]: value });
  };

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    setPage(1);
  };

  const resetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setPage(1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const amountValue = Number(formData.amount);
    if (!formData.category || !formData.amount || Number.isNaN(amountValue) || amountValue < 0) {
      setError('Category and a valid non-negative amount are required');
      return;
    }

    try {
      setSaving(true);
      if (editingId) {
        await updateExpense({ id: editingId, body: { ...formData, amount: amountValue } }).unwrap();
        toast.success('Expense updated successfully');
      } else {
        await addExpense({ ...formData, amount: amountValue }).unwrap();
        toast.success('Expense added successfully');
      }
      closeModal();
      setError('');
    } catch (err) {
      toast.error('Failed to save expense: ' + (err?.data?.message || err.message));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (id) => setDeleteTarget(id);

  const cancelDelete = () => {
    setDeleteTarget(null);
    setError('');
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const nextPage = page > 1 && expenses.length === 1 ? page - 1 : page;
    setPage(nextPage);
    setDeleting(true);
    try {
      await deleteExpense(deleteTarget).unwrap();
      toast.success('Expense deleted successfully');
      setDeleteTarget(null);
    } catch (err) {
      toast.error('Failed to delete expense: ' + (err?.data?.message || err.message));
    } finally {
      setDeleting(false);
    }
  };

  const handlePageChange = (newPage) => setPage(newPage);
  const handleLimitChange = (newLimit) => {
    setLimit(newLimit);
    setPage(1);
  };

  const getCategoryName = (categoryId) => {
    const category = categories.find((c) => c._id === categoryId);
    return category ? category.name : 'Unknown';
  };

  const formatCurrency = (value) =>
    `₹${Number(value || 0).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const monthData = trend.map((item) => ({ label: item.label, total: Number(item.total) || 0 }));

  const maxAmount = Math.max(...monthData.map((item) => item.total), 1);

  return (
    <div className="soft-card rounded-3xl p-4 md:p-8">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-slate-800 md:text-3xl">Manage Expenses</h2>
          <p className="mt-1 text-sm text-slate-500">Filter entries and add new expenses from a clean modal.</p>
        </div>
        <div className="flex flex-shrink-0 gap-2">
          <button
            type="button"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 md:hidden"
            onClick={() => setFiltersOpen((open) => !open)}
            aria-label="Filter expenses"
          >
            <FaFilter className="h-4 w-4" />
          </button>
          <button className="flex h-11 items-center gap-2 rounded-full bg-slate-900 px-4 text-sm font-semibold text-white" onClick={() => openModal()}>
            <FaPlus className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Add Expense</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="mt-5 rounded-lg border border-red-400 bg-red-100 p-4 text-red-700">
          {error}
        </div>
      )}

      <div className="mt-6 grid gap-4 lg:grid-cols-[1.3fr_0.7fr]">
        <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-slate-800">Monthly Trend</h3>
            <span className="text-sm text-slate-500">This year</span>
          </div>
          <div className="flex h-40 items-end gap-1.5 overflow-x-auto">
            {monthData.map((item) => (
              <div key={item.label} className="flex min-w-[18px] flex-1 flex-col items-center justify-end gap-2">
                <div
                  className="w-full rounded-t-lg bg-emerald-500"
                  style={{ height: `${(item.total / maxAmount) * 100}%`, minHeight: item.total ? '8px' : '3px', opacity: item.total ? 1 : 0.35 }}
                />
                <span className="text-xs font-medium text-slate-500">{item.label}</span>
              </div>
            ))}
          </div>
        </div>

        <form onSubmit={handleFilterSubmit} className={`${filtersOpen ? 'block' : 'hidden'} rounded-3xl border border-slate-200 bg-slate-50 p-4 md:block`}>
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-slate-800">Filters</h3>
            <FaFilter className="h-4 w-4 text-slate-500" />
          </div>
          <div className="mt-4 space-y-3">
            <select name="category" value={filters.category} onChange={handleFilterChange} className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm">
              <option value="">All categories</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
            <input type="date" name="dateFrom" value={filters.dateFrom} onChange={handleFilterChange} className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm" />
            <input type="date" name="dateTo" value={filters.dateTo} onChange={handleFilterChange} className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm" />
          </div>
          <div className="mt-4 flex gap-2">
            <button type="submit" className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white flex-1">
              Apply
            </button>
            <button type="button" className="rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700" onClick={resetFilters}>
              Reset
            </button>
          </div>
        </form>
      </div>

      <EntryModal
        isOpen={modalOpen}
        title={editingId ? 'Edit Expense' : 'Add Expense'}
        submitLabel={editingId ? 'Update Expense' : 'Add Expense'}
        formData={formData}
        onChange={handleInputChange}
        categories={categories}
        subCategories={subCategories}
        onSubmit={handleSubmit}
        onClose={closeModal}
        loading={saving}
        error={error}
        editingId={editingId}
      />

      {loading ? (
        <div className="mt-8 py-8 text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-b-2 border-blue-500"></div>
          <p className="mt-2 text-gray-600">Loading expenses...</p>
        </div>
      ) : (
        <>
          <div className="mt-6 space-y-3 md:hidden">
            {expenses.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-500">
                No expenses found. Add one to get started!
              </div>
            ) : (
              expenses.map((expense) => (
                <div key={expense._id} className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-slate-800">{getCategoryName(expense.category._id || expense.category)}</p>
                      <p className="mt-1 text-sm text-slate-500">
                        {expense.sub_category?.name || 'No sub category'} - {new Date(expense.date).toLocaleDateString()}
                      </p>
                    </div>
                    <p className="flex-shrink-0 font-semibold text-red-600">{formatCurrency(expense.amount)}</p>
                  </div>
                  {expense.description && <p className="mt-3 text-sm text-slate-600">{expense.description}</p>}
                  <div className="mt-4 flex gap-2">
                    <button className="flex flex-1 items-center justify-center gap-2 rounded-full bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-700" onClick={() => openModal(expense)}>
                      <FaEdit className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button className="flex flex-1 items-center justify-center gap-2 rounded-full bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700" onClick={() => handleDelete(expense._id)}>
                      <FaTrash className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="mt-8 hidden overflow-x-auto md:block">
          <table className="w-full min-w-[820px]">
            <thead className="border-b-2 border-gray-300 bg-gray-100">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">Category</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">Sub Category</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">Date</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">Amount</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">Description</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {expenses.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-4 py-8 text-center text-gray-500">
                    No expenses found. Add one to get started!
                  </td>
                </tr>
              ) : (
                expenses.map((expense) => (
                  <tr key={expense._id} className="border-b transition hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium text-slate-800">{getCategoryName(expense.category._id || expense.category)}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{expense.sub_category?.name || 'Unknown'}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{new Date(expense.date).toLocaleDateString()}</td>
                    <td className="px-4 py-3 text-sm font-semibold text-red-600">{formatCurrency(expense.amount)}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{expense.description}</td>
                    <td className="px-4 py-3 text-sm">
                      <div className="flex flex-wrap gap-2">
                        <button className="rounded-full bg-emerald-50 px-3 py-1.5 text-sm font-semibold text-emerald-700" onClick={() => openModal(expense)}>
                          Edit
                        </button>
                        <button className="rounded-full bg-rose-50 px-3 py-1.5 text-sm font-semibold text-rose-700" onClick={() => handleDelete(expense._id)}>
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

          <Pagination
            page={page}
            totalPages={totalPages}
            totalItems={totalItems}
            limit={limit}
            onPageChange={handlePageChange}
            onLimitChange={handleLimitChange}
          />
        </>
      )}

      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete expense"
        message="Are you sure you want to delete this expense? This action cannot be undone."
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={cancelDelete}
      />
    </div>
  );
}

export default ExpenseManager;
