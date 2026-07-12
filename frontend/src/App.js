import React, { useState } from 'react';
import './App.css';
import logo from './images/icon.png';
import * as AllIcons from 'react-icons/fa';
import * as BiIcons from 'react-icons/bi';
import * as MdIcons from 'react-icons/md';
import CategoryManager from './components/CategoryManager';
import SubCategoryManager from './components/SubCategoryManager';
import ExpenseManager from './components/ExpenseManager';
import IncomeManager from './components/IncomeManager';
import EntryModal from './components/EntryModal';
import SWUpdateBanner from './components/SWUpdateBanner';
import PWAInstallPrompt from './components/PWAInstallPrompt';
import { useInstallPWA } from './hooks/useInstallPWA';
import toast from 'react-hot-toast';
import {
  useGetExpensesQuery,
  useGetIncomesQuery,
  useGetCategoriesQuery,
  useGetSubCategoriesQuery,
  useAddExpenseMutation,
  useAddIncomeMutation,
} from './services/api';

function CategoryIcon({ iconName }) {
  const iconMap = { ...AllIcons, ...BiIcons, ...MdIcons };
  const Icon = iconMap[iconName] || AllIcons.FaTag;
  return <Icon className="h-5 w-5" />;
}

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [settingsTab, setSettingsTab] = useState('categories');
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState('expense');
  const [formData, setFormData] = useState({
    category: '',
    sub_category: '',
    date: new Date().toISOString().split('T')[0],
    amount: '',
    description: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [dashboardFilterOpen, setDashboardFilterOpen] = useState(false);
  const [dashboardFilters, setDashboardFilters] = useState({
    month: `${new Date().getMonth() + 1}`.padStart(2, '0'),
    year: `${new Date().getFullYear()}`,
    date: '',
  });
  const [appliedDashboard, setAppliedDashboard] = useState({
    month: `${new Date().getMonth() + 1}`.padStart(2, '0'),
    year: `${new Date().getFullYear()}`,
    date: '',
  });

  const installPWA = useInstallPWA();

  const getDashboardDateRange = (filters = appliedDashboard) => {
    if (filters.date) {
      const selectedDate = new Date(filters.date);
      return {
        dateFrom: new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate()).toISOString(),
        dateTo: new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate(), 23, 59, 59).toISOString(),
      };
    }

    const year = Number(filters.year) || new Date().getFullYear();
    const month = Number(filters.month) || new Date().getMonth() + 1;
    return {
      dateFrom: new Date(year, month - 1, 1).toISOString(),
      dateTo: new Date(year, month, 0, 23, 59, 59).toISOString(),
    };
  };

  const { data: expensesRaw = { items: [] } } = useGetExpensesQuery(getDashboardDateRange(appliedDashboard));
  const { data: incomesRaw = { items: [] } } = useGetIncomesQuery(getDashboardDateRange(appliedDashboard));
  const { data: categories = [] } = useGetCategoriesQuery();
  const { data: subCategoriesData = [] } = useGetSubCategoriesQuery();

  const [addExpense] = useAddExpenseMutation();
  const [addIncome] = useAddIncomeMutation();

  const recentExpenses = expensesRaw.items || [];
  const recentIncomes = incomesRaw.items || [];
  const summary = {
    expenses: recentExpenses.reduce((sum, item) => sum + Number(item.amount || 0), 0),
    incomes: recentIncomes.reduce((sum, item) => sum + Number(item.amount || 0), 0),
  };

  const handleDashboardFilterChange = (e) => {
    const { name, value } = e.target;
    setDashboardFilters((prev) => ({
      ...prev,
      [name]: value,
      ...(name === 'date' && value ? { month: '', year: '' } : {}),
      ...(name === 'month' || name === 'year' ? { date: '' } : {}),
    }));
  };

  const applyDashboardFilters = (e) => {
    e.preventDefault();
    setAppliedDashboard(dashboardFilters);
    setDashboardFilterOpen(false);
  };

  const resetDashboardFilters = () => {
    const nextFilters = {
      month: `${new Date().getMonth() + 1}`.padStart(2, '0'),
      year: `${new Date().getFullYear()}`,
      date: '',
    };
    setDashboardFilters(nextFilters);
    setAppliedDashboard(nextFilters);
    setDashboardFilterOpen(false);
  };

  const subCategories = subCategoriesData.filter(
    (sub) => sub.categories_id === formData.category || sub.categories_id?._id === formData.category
  );

  const openModal = (type) => {
    setModalType(type);
    setFormData({
      category: '',
      sub_category: '',
      date: new Date().toISOString().split('T')[0],
      amount: '',
      description: '',
    });
    setError('');
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setFormData({
      category: '',
      sub_category: '',
      date: new Date().toISOString().split('T')[0],
      amount: '',
      description: '',
    });
    setError('');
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    const amountValue = Number(formData.amount);
    if (!formData.category || !formData.amount || Number.isNaN(amountValue) || amountValue < 0) {
      setError('Category and a valid non-negative amount are required');
      return;
    }

    try {
      setSaving(true);
      if (modalType === 'expense') {
        await addExpense({ ...formData, amount: amountValue }).unwrap();
        toast.success('Expense added successfully');
      } else {
        await addIncome({ ...formData, amount: amountValue }).unwrap();
        toast.success('Income added successfully');
      }
      closeModal();
      setActiveTab(modalType === 'expense' ? 'expenses' : 'income');
    } catch (err) {
      toast.error('Failed to save record: ' + (err?.data?.message || err.message));
    } finally {
      setSaving(false);
    }
  };

  const formatCurrency = (value) =>
    `₹${Number(value || 0).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const formatCompactDate = (value) =>
    new Date(value).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

  const navItems = [
    { key: 'dashboard', label: 'Dashboard' },
    { key: 'expenses', label: 'Expenses' },
    { key: 'income', label: 'Income' },
    { key: 'settings', label: 'Settings' },
  ];

  return (
    <div className="app-shell min-h-screen">
      {/* Service Worker update notification */}
      <SWUpdateBanner />

      {/* PWA Install Prompt */}
      <PWAInstallPrompt useInstallPWA={installPWA} />

      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center">
                <img src={logo} alt="Expense Income Manager logo" className="h-8 w-8 rounded-xl object-cover" />
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-emerald-600">Finance tracker</p>
                <h1 className="text-lg font-semibold text-slate-900 sm:text-xl">Expense & Income Manager</h1>
              </div>
            </div>
            <div className="hidden rounded-full bg-emerald-50 px-3 py-1.5 text-sm font-semibold text-emerald-700 sm:block">
              {new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
            </div>
          </div>

          <div className="mt-4 hidden items-center gap-2 md:flex">
            {navItems.map((item) => (
              <button
                key={item.key}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition-all duration-200 ${
                  activeTab === item.key
                    ? 'bg-[var(--primary)] text-white shadow-lg shadow-emerald-500/20'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
                onClick={() => setActiveTab(item.key)}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="mt-4 flex items-center justify-between gap-2 rounded-2xl border border-slate-200/70 bg-slate-50/80 p-1 md:flex hidden">
            {navItems.map((item) => (
              <button
                key={item.key}
                className={`flex-1 rounded-xl px-3 py-2 text-sm font-semibold transition-all duration-200 ${
                  activeTab === item.key
                    ? 'bg-[var(--primary)] text-white shadow-lg shadow-emerald-500/20'
                    : 'bg-transparent text-slate-600'
                }`}
                onClick={() => setActiveTab(item.key)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pb-32 pt-5 sm:px-6 sm:py-6 lg:px-8 md:pb-8">
        {activeTab === 'dashboard' && (
          <div className="space-y-4">
            <section className="hero-card overflow-hidden rounded-3xl p-4 md:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.32em] text-emerald-600">Monthly overview</p>
                  <h2 className="mt-1 text-2xl font-semibold text-slate-900">Track every rupee</h2>
                  <p className="mt-2 max-w-xl text-sm text-slate-500">A clean mobile-first snapshot of your spending, income, and balance.</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button className="rounded-full bg-slate-900 px-3 py-2 text-sm font-semibold text-white" onClick={() => openModal('income')}>
                    + Income
                  </button>
                  <button className="rounded-full border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700" onClick={() => openModal('expense')}>
                    + Expense
                  </button>
                </div>
              </div>

              <div className="mt-6 grid gap-3 md:grid-cols-3">
                <div className="rounded-[22px] bg-gradient-to-br from-rose-500 to-red-600 p-4 text-white shadow-lg shadow-rose-500/20">
                  <p className="text-sm font-medium opacity-90">Expenses</p>
                  <p className="mt-2 text-2xl font-semibold">{formatCurrency(summary.expenses)}</p>
                </div>
                <div className="rounded-[22px] bg-gradient-to-br from-emerald-500 to-green-600 p-4 text-white shadow-lg shadow-emerald-500/20">
                  <p className="text-sm font-medium opacity-90">Income</p>
                  <p className="mt-2 text-2xl font-semibold">{formatCurrency(summary.incomes)}</p>
                </div>
                <div className="rounded-[22px] bg-gradient-to-br from-violet-500 to-purple-600 p-4 text-white shadow-lg shadow-violet-500/20">
                  <p className="text-sm font-medium opacity-90">Balance</p>
                  <p className="mt-2 text-2xl font-semibold">{formatCurrency(summary.incomes - summary.expenses)}</p>
                </div>
              </div>
            </section>

            <section className="soft-card rounded-3xl p-4 md:p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-semibold text-slate-800">Recent activity</h3>
                  <p className="text-sm text-slate-500">Stay on top of your latest money moves.</p>
                </div>
                <button
                  type="button"
                  className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 transition hover:bg-emerald-100"
                  onClick={() => setDashboardFilterOpen((open) => !open)}
                  aria-label="Filter recent activity"
                  title="Filter"
                >
                  <AllIcons.FaFilter className="h-4 w-4" />
                </button>
              </div>

              {dashboardFilterOpen && (
                <form onSubmit={applyDashboardFilters} className="mt-4 rounded-3xl border border-slate-200 bg-slate-50 p-4">
                  <div className="grid gap-3 sm:grid-cols-3">
                    <select
                      name="month"
                      value={dashboardFilters.month}
                      onChange={handleDashboardFilterChange}
                      className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-emerald-400"
                    >
                      <option value="">Month</option>
                      {Array.from({ length: 12 }, (_, index) => (
                        <option key={index + 1} value={`${index + 1}`.padStart(2, '0')}>
                          {new Date(2026, index, 1).toLocaleString('en-IN', { month: 'long' })}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      name="year"
                      value={dashboardFilters.year}
                      onChange={handleDashboardFilterChange}
                      placeholder="Year"
                      min="2000"
                      max="2100"
                      className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-emerald-400"
                    />
                    <input
                      type="date"
                      name="date"
                      value={dashboardFilters.date}
                      onChange={handleDashboardFilterChange}
                      className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-emerald-400"
                    />
                  </div>
                  <div className="mt-3 flex gap-2">
                    <button type="submit" className="flex-1 rounded-full bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white">
                      Apply
                    </button>
                    <button type="button" className="rounded-full border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700" onClick={resetDashboardFilters}>
                      Reset
                    </button>
                  </div>
                </form>
              )}

              <div className="mt-4 grid gap-4 lg:grid-cols-2">
                <div className="rounded-[24px] border border-slate-200/70 bg-slate-50/70 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h4 className="font-semibold text-slate-800">Recent expenses</h4>
                      <p className="text-sm text-slate-500">Latest spending entries.</p>
                    </div>
                    <button className="rounded-full bg-slate-900 px-3 py-2 text-sm font-semibold text-white" onClick={() => openModal('expense')}>
                      Add
                    </button>
                  </div>
                  <div className="mt-4 space-y-3">
                    {recentExpenses.length === 0 ? (
                      <p className="rounded-2xl border border-dashed border-slate-200 p-4 text-sm text-slate-500">No expenses yet.</p>
                    ) : (
                      recentExpenses.map((expense) => (
                        <div key={expense._id} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white/90 p-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-100 text-rose-600">
                            <CategoryIcon iconName={expense.category?.icon} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-slate-800 truncate">{expense.category?.name || expense.category || 'Expense'}</p>
                            <p className="text-sm text-slate-500">{formatCompactDate(expense.date)}</p>
                          </div>
                          <span className="font-semibold text-rose-600 flex-shrink-0">{formatCurrency(expense.amount)}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="rounded-[24px] border border-slate-200/70 bg-slate-50/70 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h4 className="font-semibold text-slate-800">Recent income</h4>
                      <p className="text-sm text-slate-500">Latest incoming entries.</p>
                    </div>
                    <button className="rounded-full bg-slate-900 px-3 py-2 text-sm font-semibold text-white" onClick={() => openModal('income')}>
                      Add
                    </button>
                  </div>
                  <div className="mt-4 space-y-3">
                    {recentIncomes.length === 0 ? (
                      <p className="rounded-2xl border border-dashed border-slate-200 p-4 text-sm text-slate-500">No income yet.</p>
                    ) : (
                      recentIncomes.map((income) => (
                        <div key={income._id} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white/90 p-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                            <CategoryIcon iconName={income.category?.icon} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-slate-800 truncate">{income.category?.name || income.category || 'Income'}</p>
                            <p className="text-sm text-slate-500">{formatCompactDate(income.date)}</p>
                          </div>
                          <span className="font-semibold text-emerald-600 flex-shrink-0">{formatCurrency(income.amount)}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {activeTab === 'settings' && (
          <section className="soft-card overflow-hidden rounded-3xl p-3 md:p-8">
            <div className="mb-4 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
              <button
                className={`rounded-full px-3 py-2 text-sm font-semibold ${
                  settingsTab === 'categories' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'
                }`}
                onClick={() => setSettingsTab('categories')}
              >
                Categories
              </button>
              <button
                className={`rounded-full px-3 py-2 text-sm font-semibold ${
                  settingsTab === 'subcategories' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'
                }`}
                onClick={() => setSettingsTab('subcategories')}
              >
                Sub-categories
              </button>
            </div>

            {settingsTab === 'categories' ? <CategoryManager /> : <SubCategoryManager />}
          </section>
        )}

        {activeTab === 'expenses' && <ExpenseManager />}
        {activeTab === 'income' && <IncomeManager />}
      </main>

      <EntryModal
        isOpen={modalOpen}
        title={modalType === 'expense' ? 'Add Expense' : 'Add Income'}
        submitLabel={modalType === 'expense' ? 'Add Expense' : 'Add Income'}
        formData={formData}
        onChange={handleInputChange}
        categories={categories}
        subCategories={subCategories}
        onSubmit={handleSubmit}
        onClose={closeModal}
        loading={saving}
        error={error}
        editingId={null}
      />

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 border-t border-slate-200/80 bg-white/80 backdrop-blur-xl md:hidden">
        <div className="mx-auto max-w-7xl px-4">
          <div className="relative flex items-center justify-between h-20">
            {[
              { key: 'dashboard', label: 'Home', icon: AllIcons.FaHome },
              { key: 'expenses', label: 'Expenses', icon: AllIcons.FaReceipt },
              { key: 'fab', label: 'Add', icon: AllIcons.FaPlus },
              { key: 'income', label: 'Income', icon: AllIcons.FaDollarSign },
              { key: 'settings', label: 'Settings', icon: AllIcons.FaCog },
            ].map((item) => {
              if (item.key === 'fab') {
                return (
                  <div key="fab" className="absolute left-1/2 -translate-x-1/2 -top-6">
                    <button
                      onClick={() => openModal('expense')}
                      className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-green-600 text-white shadow-lg shadow-emerald-500/30 hover:shadow-emerald-500/50 transition-all duration-200 active:scale-95"
                      aria-label="Add expense"
                    >
                      <item.icon className="h-6 w-6" />
                    </button>
                  </div>
                );
              }
              return (
                <button
                  key={item.key}
                  onClick={() => setActiveTab(item.key)}
                  className={`flex-1 flex flex-col items-center justify-center gap-1 py-2 transition-colors duration-200 ${
                    activeTab === item.key ? 'text-emerald-600' : 'text-slate-500'
                  }`}
                >
                  <item.icon className="h-5 w-5" />
                  <span className="text-xs font-medium">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>
    </div>
  );
}

export default App;
