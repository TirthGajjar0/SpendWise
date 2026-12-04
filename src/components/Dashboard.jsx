import {
  Award,
  Calculator,
  IndianRupee,
  ListOrdered,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import {
  calculateCategoryBreakdown,
  calculateDashboardKPIs,
  calculateMonthComparison,
  calculateSixMonthTrend,
  formatINR,
  formatMonthLabel,
  getExpensesForMonth,
} from '../utils/analytics';
import ExpenseCharts from './ExpenseCharts';
import AIInsights from './AIInsights';
import ExpenseList from './ExpenseList';

export default function Dashboard({
  expenses,
  selectedYear,
  selectedMonth,
  storageWarning,
  onDismissStorageWarning,
  onEditExpense,
  onDeleteExpense,
  onAddExpense,
  onLoadDemo,
}) {
  const monthLabel = formatMonthLabel(selectedYear, selectedMonth);
  const monthExpenses = getExpensesForMonth(expenses, selectedYear, selectedMonth);
  const kpis = calculateDashboardKPIs(monthExpenses);
  const categoryBreakdown = calculateCategoryBreakdown(monthExpenses);
  const sixMonthTrend = calculateSixMonthTrend(expenses, selectedYear, selectedMonth);
  const comparison = calculateMonthComparison(expenses, selectedYear, selectedMonth);

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      {storageWarning && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800 sm:text-sm">
          <span>
            Some previously saved browser data was corrupted and safely ignored. Your valid expenses remain intact.
          </span>
          <button
            type="button"
            onClick={onDismissStorageWarning}
            className="shrink-0 font-semibold text-amber-900 underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* 4 KPI Summary Cards */}
      <section aria-label="Monthly KPI summary" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* Card 1: Total Monthly Spending */}
        <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium tracking-wide text-slate-500 uppercase">
              Total Spending
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <IndianRupee className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2.5 text-2xl font-bold text-slate-900 tabular-nums">
            {formatINR(kpis.totalSpending)}
          </p>
          <div className="mt-1.5 flex items-center gap-1 text-xs text-slate-500">
            {comparison.changePercent !== null ? (
              <>
                {comparison.changePercent > 0 ? (
                  <TrendingUp className="h-3.5 w-3.5 text-red-500" />
                ) : (
                  <TrendingDown className="h-3.5 w-3.5 text-emerald-600" />
                )}
                <span
                  className={
                    comparison.changePercent > 0
                      ? 'font-medium text-red-600'
                      : 'font-medium text-emerald-700'
                  }
                >
                  {comparison.changePercent > 0 ? '+' : ''}
                  {comparison.changePercent}%
                </span>
                <span>vs {comparison.previousMonthLabel}</span>
              </>
            ) : (
              <span>For {monthLabel}</span>
            )}
          </div>
        </div>

        {/* Card 2: Number of Transactions */}
        <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium tracking-wide text-slate-500 uppercase">
              Transactions
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-50 text-teal-600">
              <ListOrdered className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2.5 text-2xl font-bold text-slate-900 tabular-nums">
            {kpis.transactionCount}
          </p>
          <p className="mt-1.5 text-xs text-slate-500">
            {kpis.transactionCount === 0
              ? `No entries in ${monthLabel}`
              : `Recorded in ${monthLabel}`}
          </p>
        </div>

        {/* Card 3: Average Expense */}
        <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium tracking-wide text-slate-500 uppercase">
              Average Expense
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <Calculator className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2.5 text-2xl font-bold text-slate-900 tabular-nums">
            {formatINR(kpis.averageSpending)}
          </p>
          <p className="mt-1.5 text-xs text-slate-500">
            {kpis.transactionCount > 0
              ? `Per transaction (${kpis.transactionCount} total)`
              : 'No transactions to average'}
          </p>
        </div>

        {/* Card 4: Highest Spending Category */}
        <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium tracking-wide text-slate-500 uppercase">
              Highest Category
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
              <Award className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2.5 truncate text-xl font-bold text-slate-900 sm:text-2xl">
            {kpis.highestCategory ? kpis.highestCategory.name : 'No data'}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
            {kpis.highestCategory
              ? `${formatINR(kpis.highestCategory.amount)} (${kpis.highestCategory.percentage}% of spend)`
              : `Add expenses in ${monthLabel}`}
          </p>
        </div>
      </section>

      {/* Charts */}
      <ExpenseCharts
        monthLabel={monthLabel}
        categoryBreakdown={categoryBreakdown}
        sixMonthTrend={sixMonthTrend}
      />

      {/* AI Spending Insights */}
      <AIInsights
        expenses={expenses}
        selectedYear={selectedYear}
        selectedMonth={selectedMonth}
      />

      {/* Expense Transaction List */}
      <ExpenseList
        allExpenses={expenses}
        monthExpenses={monthExpenses}
        monthLabel={monthLabel}
        onEdit={onEditExpense}
        onDelete={onDeleteExpense}
        onAddExpense={onAddExpense}
        onLoadDemo={onLoadDemo}
      />
    </main>
  );
}
