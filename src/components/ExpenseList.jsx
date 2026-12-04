import { useMemo, useState } from 'react';
import {
  ArrowDownUp,
  Pencil,
  Plus,
  Receipt,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { CATEGORIES } from '../utils/storage';
import { CATEGORY_META, formatINR } from '../utils/analytics';

function formatDisplayDate(dateStr) {
  const [year, month, day] = dateStr.split('-').map(Number);
  const dateObj = new Date(year, month - 1, day);
  return dateObj.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export default function ExpenseList({
  allExpenses,
  monthExpenses,
  monthLabel,
  onEdit,
  onDelete,
  onAddExpense,
  onLoadDemo,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortOrder, setSortOrder] = useState('newest');
  const [scopeAllMonths, setScopeAllMonths] = useState(false);

  const sourceList = scopeAllMonths ? allExpenses : monthExpenses;

  const filteredExpenses = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = sourceList.filter((expense) => {
      if (selectedCategory !== 'All' && expense.category !== selectedCategory) {
        return false;
      }
      if (query) {
        const noteMatch = expense.note.toLowerCase().includes(query);
        const catMatch = expense.category.toLowerCase().includes(query);
        return noteMatch || catMatch;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (a.date === b.date) {
        return sortOrder === 'newest' ? b.id.localeCompare(a.id) : a.id.localeCompare(b.id);
      }
      return sortOrder === 'newest'
        ? b.date.localeCompare(a.date)
        : a.date.localeCompare(b.date);
    });
  }, [sourceList, selectedCategory, searchQuery, sortOrder]);

  const filteredTotal = useMemo(
    () => filteredExpenses.reduce((sum, item) => sum + item.amount, 0),
    [filteredExpenses]
  );

  const hasActiveFilters = searchQuery.trim() !== '' || selectedCategory !== 'All';

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
  };

  return (
    <section className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs">
      {/* Header & Controls */}
      <div className="flex flex-col gap-4 border-b border-slate-100 pb-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-semibold text-slate-900">Transactions</h2>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
              {filteredExpenses.length} {filteredExpenses.length === 1 ? 'item' : 'items'}
            </span>
            {filteredExpenses.length > 0 && (
              <span className="text-xs font-medium text-emerald-700 tabular-nums">
                Total: {formatINR(filteredTotal)}
              </span>
            )}
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            {scopeAllMonths ? 'Showing across all recorded months' : `Showing expenses for ${monthLabel}`}
          </p>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
          {/* Search */}
          <div className="relative flex-1 sm:w-56 sm:flex-none">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search note or category..."
              aria-label="Search transactions"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pr-8 pl-9 text-sm text-slate-800 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Category filter */}
          <select
            aria-label="Filter by category"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 focus:outline-none"
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          {/* Month Scope toggle */}
          <button
            type="button"
            onClick={() => setScopeAllMonths((prev) => !prev)}
            className={`rounded-lg border px-3 py-2 text-xs font-medium transition sm:text-sm ${
              scopeAllMonths
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {scopeAllMonths ? 'All Months' : 'Selected Month'}
          </button>

          {/* Date Sort */}
          <button
            type="button"
            onClick={() => setSortOrder((prev) => (prev === 'newest' ? 'oldest' : 'newest'))}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 sm:text-sm"
            title="Toggle date sort order"
          >
            <ArrowDownUp className="h-3.5 w-3.5 text-slate-500" />
            <span>{sortOrder === 'newest' ? 'Newest First' : 'Oldest First'}</span>
          </button>
        </div>
      </div>

      {/* Empty States */}
      {allExpenses.length === 0 ? (
        <div className="mt-6 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-6 py-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <Receipt className="h-6 w-6" />
          </div>
          <h3 className="mt-3 text-base font-semibold text-slate-900">No expenses recorded yet</h3>
          <p className="mt-1 max-w-md text-sm text-slate-500">
            Start tracking your daily spending in INR, or load 45 sample transactions to explore charts and AI insights right away.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            <button
              type="button"
              onClick={onAddExpense}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
            >
              <Plus className="h-4 w-4" />
              <span>Add First Expense</span>
            </button>
            <button
              type="button"
              onClick={onLoadDemo}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Load Demo Data
            </button>
          </div>
        </div>
      ) : filteredExpenses.length === 0 ? (
        <div className="mt-6 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-6 py-10 text-center">
          <Receipt className="h-8 w-8 text-slate-300" />
          <p className="mt-2 text-sm font-medium text-slate-700">
            {hasActiveFilters
              ? 'No transactions match your search or category filter'
              : `No expenses recorded in ${monthLabel}`}
          </p>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Reset Filters
              </button>
            )}
            {!scopeAllMonths && (
              <button
                type="button"
                onClick={() => setScopeAllMonths(true)}
                className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-100"
              >
                View All Months
              </button>
            )}
          </div>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="mt-4 hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                  <th className="py-3 pr-4">Date</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Note</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                  <th className="py-3 pl-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredExpenses.map((expense) => {
                  const badgeStyle =
                    CATEGORY_META[expense.category]?.badge || CATEGORY_META.Other.badge;
                  return (
                    <tr key={expense.id} className="transition hover:bg-slate-50/80">
                      <td className="py-3.5 pr-4 whitespace-nowrap text-slate-600 tabular-nums">
                        {formatDisplayDate(expense.date)}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${badgeStyle}`}
                        >
                          {expense.category}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-slate-800">
                        <div className="flex items-center gap-2">
                          <span className="line-clamp-1">{expense.note}</span>
                          {expense.isDemo && (
                            <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium tracking-wide text-slate-500 uppercase">
                              Demo
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-right font-semibold whitespace-nowrap text-slate-900 tabular-nums">
                        {formatINR(expense.amount)}
                      </td>
                      <td className="py-3.5 pl-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onEdit(expense)}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-emerald-50 hover:text-emerald-700"
                            aria-label={`Edit ${expense.note}`}
                            title="Edit expense"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete(expense)}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600"
                            aria-label={`Delete ${expense.note}`}
                            title="Delete expense"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="mt-4 space-y-3 md:hidden">
            {filteredExpenses.map((expense) => {
              const badgeStyle =
                CATEGORY_META[expense.category]?.badge || CATEGORY_META.Other.badge;
              return (
                <div
                  key={expense.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/40 p-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-medium text-slate-900 break-words">{expense.note}</p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${badgeStyle}`}
                        >
                          {expense.category}
                        </span>
                        <span className="text-xs text-slate-500 tabular-nums">
                          {formatDisplayDate(expense.date)}
                        </span>
                        {expense.isDemo && (
                          <span className="rounded bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 uppercase">
                            Demo
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="shrink-0 text-base font-semibold text-slate-900 tabular-nums">
                      {formatINR(expense.amount)}
                    </p>
                  </div>

                  <div className="mt-3 flex justify-end gap-2 border-t border-slate-200/70 pt-2.5">
                    <button
                      type="button"
                      onClick={() => onEdit(expense)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(expense)}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
