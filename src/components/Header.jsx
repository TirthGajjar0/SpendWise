import {
  ChevronLeft,
  ChevronRight,
  Database,
  Plus,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { MONTH_NAMES } from '../utils/analytics';

export default function Header({
  selectedYear,
  selectedMonth,
  availableYears,
  hasExpenses,
  hasDemo,
  onSelectMonth,
  onSelectYear,
  onStepMonth,
  onAddExpense,
  onLoadDemo,
  onClearAll,
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3.5 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        {/* Brand */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-xs">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                SpendWise
              </h1>
              <p className="text-xs text-slate-500">AI Expense Tracker</p>
            </div>
          </div>

          {/* Mobile primary CTA */}
          <button
            type="button"
            onClick={onAddExpense}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-emerald-700 lg:hidden"
          >
            <Plus className="h-4 w-4" />
            <span>Add</span>
          </button>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 lg:justify-end">
          {/* Month and Year Selector */}
          <div
            className="flex items-center rounded-lg border border-slate-200 bg-slate-50 p-1"
            aria-label="Month and year selector"
          >
            <button
              type="button"
              onClick={() => onStepMonth(-1)}
              className="rounded-md p-1.5 text-slate-600 hover:bg-white hover:text-slate-900"
              aria-label="Previous month"
              title="Previous month"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <select
              aria-label="Select month"
              value={selectedMonth}
              onChange={(e) => onSelectMonth(Number(e.target.value))}
              className="bg-transparent px-1.5 py-1 text-sm font-medium text-slate-800 focus:outline-none"
            >
              {MONTH_NAMES.map((name, index) => (
                <option key={name} value={index}>
                  {name}
                </option>
              ))}
            </select>

            <select
              aria-label="Select year"
              value={selectedYear}
              onChange={(e) => onSelectYear(Number(e.target.value))}
              className="bg-transparent px-1.5 py-1 text-sm font-medium text-slate-800 focus:outline-none"
            >
              {availableYears.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => onStepMonth(1)}
              className="rounded-md p-1.5 text-slate-600 hover:bg-white hover:text-slate-900"
              aria-label="Next month"
              title="Next month"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* Utility Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onLoadDemo}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 sm:text-sm"
              title={hasDemo ? 'Demo data loaded' : 'Load 45 sample Indian expense records'}
            >
              <Database className="h-4 w-4 text-emerald-600" />
              <span>{hasDemo ? 'Demo Loaded' : 'Load Demo Data'}</span>
            </button>

            <button
              type="button"
              onClick={onClearAll}
              disabled={!hasExpenses}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-45 sm:text-sm"
              title="Clear all saved expenses"
            >
              <Trash2 className="h-4 w-4" />
              <span>Clear All</span>
            </button>

            <button
              type="button"
              onClick={onAddExpense}
              className="hidden items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-emerald-700 lg:inline-flex"
            >
              <Plus className="h-4 w-4" />
              <span>Add Expense</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
