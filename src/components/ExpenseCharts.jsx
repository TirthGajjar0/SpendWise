import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, PieChart as PieChartIcon } from 'lucide-react';
import { formatINR, formatINRCompact } from '../utils/analytics';

function CategoryTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-md">
      <p className="font-semibold text-slate-900">{item.category}</p>
      <p className="mt-0.5 text-slate-600">
        {formatINR(item.total)} ({item.percentage}%)
      </p>
      <p className="text-slate-400">
        {item.count} {item.count === 1 ? 'transaction' : 'transactions'}
      </p>
    </div>
  );
}

function MonthlyTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-md">
      <p className="font-semibold text-slate-900">{item.fullLabel}</p>
      <p className="mt-0.5 text-emerald-700 font-medium">{formatINR(item.total)}</p>
      <p className="text-slate-400">
        {item.count} {item.count === 1 ? 'transaction' : 'transactions'}
      </p>
    </div>
  );
}

export default function ExpenseCharts({
  monthLabel,
  categoryBreakdown,
  sixMonthTrend,
}) {
  const hasCategoryData = categoryBreakdown.length > 0;
  const hasTrendData = sixMonthTrend.some((item) => item.total > 0);

  return (
    <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Category Doughnut Chart */}
      <div className="min-w-0 rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Category Breakdown</h2>
            <p className="text-xs text-slate-500">Spending distribution for {monthLabel}</p>
          </div>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
            <PieChartIcon className="h-4 w-4" />
          </div>
        </div>

        {!hasCategoryData ? (
          <div className="mt-6 flex h-64 flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50/60 p-6 text-center">
            <PieChartIcon className="h-8 w-8 text-slate-300" />
            <p className="mt-2 text-sm font-medium text-slate-700">No category data for {monthLabel}</p>
            <p className="mt-1 text-xs text-slate-500">
              Add an expense or load demo data to view the breakdown.
            </p>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 items-center gap-4 sm:grid-cols-2">
            <div className="h-56 w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryBreakdown}
                    dataKey="total"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={82}
                    paddingAngle={2}
                  >
                    {categoryBreakdown.map((entry) => (
                      <Cell key={entry.category} fill={entry.color} stroke="#ffffff" strokeWidth={2} />
                    ))}
                  </Pie>
                  <Tooltip content={<CategoryTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Readable Legend */}
            <ul className="max-h-56 space-y-2 overflow-y-auto pr-1">
              {categoryBreakdown.map((item) => (
                <li
                  key={item.category}
                  className="flex items-center justify-between gap-2 text-xs sm:text-sm"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="truncate font-medium text-slate-700">{item.category}</span>
                  </div>
                  <div className="shrink-0 text-right tabular-nums">
                    <span className="font-semibold text-slate-900">{formatINR(item.total)}</span>
                    <span className="ml-1.5 text-xs text-slate-500">({item.percentage}%)</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* 6-Month Bar Chart */}
      <div className="min-w-0 rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Monthly Spending Trend</h2>
            <p className="text-xs text-slate-500">
              {sixMonthTrend[0]?.shortLabel} – {sixMonthTrend[sixMonthTrend.length - 1]?.shortLabel}
            </p>
          </div>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-50 text-teal-600">
            <BarChart3 className="h-4 w-4" />
          </div>
        </div>

        {!hasTrendData ? (
          <div className="mt-6 flex h-64 flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50/60 p-6 text-center">
            <BarChart3 className="h-8 w-8 text-slate-300" />
            <p className="mt-2 text-sm font-medium text-slate-700">No monthly spending recorded yet</p>
            <p className="mt-1 text-xs text-slate-500">
              The 6-month comparison bar chart populates automatically as you track expenses.
            </p>
          </div>
        ) : (
          <div className="mt-4 h-60 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sixMonthTrend} margin={{ top: 10, right: 8, left: -8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis
                  dataKey="shortLabel"
                  tick={{ fill: '#64748b', fontSize: 12 }}
                  axisLine={{ stroke: '#e2e8f0' }}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={formatINRCompact}
                  tick={{ fill: '#64748b', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={54}
                />
                <Tooltip content={<MonthlyTooltip />} cursor={{ fill: '#f1f5f9' }} />
                <Bar dataKey="total" radius={[6, 6, 0, 0]} maxBarSize={44}>
                  {sixMonthTrend.map((entry) => (
                    <Cell
                      key={entry.monthKey}
                      fill={entry.isSelected ? '#059669' : '#99f6e4'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </section>
  );
}
