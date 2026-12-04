import { CATEGORIES } from './storage.js';

export const CATEGORY_META = {
  'Food & Dining': {
    color: '#059669',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  Transport: {
    color: '#0d9488',
    badge: 'bg-teal-50 text-teal-700 border-teal-200',
  },
  Groceries: {
    color: '#16a34a',
    badge: 'bg-green-50 text-green-700 border-green-200',
  },
  Shopping: {
    color: '#2563eb',
    badge: 'bg-blue-50 text-blue-700 border-blue-200',
  },
  Education: {
    color: '#7c3aed',
    badge: 'bg-violet-50 text-violet-700 border-violet-200',
  },
  'Bills & Utilities': {
    color: '#d97706',
    badge: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  Entertainment: {
    color: '#db2777',
    badge: 'bg-pink-50 text-pink-700 border-pink-200',
  },
  Health: {
    color: '#dc2626',
    badge: 'bg-red-50 text-red-700 border-red-200',
  },
  Other: {
    color: '#64748b',
    badge: 'bg-slate-100 text-slate-700 border-slate-200',
  },
};

export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const SHORT_MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export function formatINR(amount) {
  const numeric = Number(amount);
  if (!Number.isFinite(numeric)) {
    return inrFormatter.format(0);
  }
  return inrFormatter.format(numeric);
}

export function formatINRCompact(amount) {
  const numeric = Number(amount);
  if (!Number.isFinite(numeric) || numeric === 0) {
    return '₹0';
  }
  if (numeric >= 100000) {
    return `₹${(numeric / 100000).toFixed(1).replace(/\.0$/, '')}L`;
  }
  if (numeric >= 1000) {
    return `₹${(numeric / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  }
  return `₹${Math.round(numeric)}`;
}

export function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function makeMonthKey(year, monthIndex) {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}`;
}

export function getMonthKeyFromDate(dateStr) {
  if (typeof dateStr !== 'string' || dateStr.length < 7) {
    return '';
  }
  return dateStr.slice(0, 7);
}

export function formatMonthLabel(year, monthIndex, short = false) {
  const name = short ? SHORT_MONTH_NAMES[monthIndex] : MONTH_NAMES[monthIndex];
  return `${name ?? ''} ${year}`;
}

export function getExpensesForMonth(expenses, year, monthIndex) {
  const targetKey = makeMonthKey(year, monthIndex);
  return expenses.filter((expense) => getMonthKeyFromDate(expense.date) === targetKey);
}

export function calculateDashboardKPIs(monthExpenses) {
  if (!Array.isArray(monthExpenses) || monthExpenses.length === 0) {
    return {
      totalSpending: 0,
      transactionCount: 0,
      averageSpending: 0,
      highestCategory: null,
    };
  }

  let totalSpending = 0;
  const categoryTotals = {};

  for (const expense of monthExpenses) {
    const amount = Number(expense.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      continue;
    }
    totalSpending += amount;
    const category = CATEGORIES.includes(expense.category) ? expense.category : 'Other';
    categoryTotals[category] = (categoryTotals[category] || 0) + amount;
  }

  totalSpending = Math.round(totalSpending * 100) / 100;
  const transactionCount = monthExpenses.length;
  const averageSpending =
    transactionCount > 0 ? Math.round((totalSpending / transactionCount) * 100) / 100 : 0;

  let highestCategory = null;
  for (const [name, amount] of Object.entries(categoryTotals)) {
    if (!highestCategory || amount > highestCategory.amount) {
      highestCategory = {
        name,
        amount: Math.round(amount * 100) / 100,
        percentage: totalSpending > 0 ? Math.round((amount / totalSpending) * 1000) / 10 : 0,
      };
    }
  }

  return {
    totalSpending,
    transactionCount,
    averageSpending,
    highestCategory,
  };
}

export function calculateCategoryBreakdown(monthExpenses) {
  if (!Array.isArray(monthExpenses) || monthExpenses.length === 0) {
    return [];
  }

  const map = new Map();
  let grandTotal = 0;

  for (const expense of monthExpenses) {
    const amount = Number(expense.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      continue;
    }
    const category = CATEGORIES.includes(expense.category) ? expense.category : 'Other';
    const current = map.get(category) || { total: 0, count: 0 };
    current.total += amount;
    current.count += 1;
    map.set(category, current);
    grandTotal += amount;
  }

  if (grandTotal <= 0) {
    return [];
  }

  return Array.from(map.entries())
    .map(([category, stats]) => {
      const total = Math.round(stats.total * 100) / 100;
      const percentage = Math.round((total / grandTotal) * 1000) / 10;
      return {
        category,
        total,
        count: stats.count,
        percentage,
        color: CATEGORY_META[category]?.color || CATEGORY_META.Other.color,
      };
    })
    .sort((a, b) => b.total - a.total);
}

export function calculateSixMonthTrend(expenses, selectedYear, selectedMonthIndex) {
  const monthlyMap = new Map();

  for (const expense of expenses) {
    const key = getMonthKeyFromDate(expense.date);
    const amount = Number(expense.amount);
    if (!key || !Number.isFinite(amount) || amount <= 0) {
      continue;
    }
    const entry = monthlyMap.get(key) || { total: 0, count: 0 };
    entry.total += amount;
    entry.count += 1;
    monthlyMap.set(key, entry);
  }

  const points = [];
  for (let offset = 5; offset >= 0; offset -= 1) {
    const d = new Date(selectedYear, selectedMonthIndex - offset, 1);
    const year = d.getFullYear();
    const monthIndex = d.getMonth();
    const key = makeMonthKey(year, monthIndex);
    const stats = monthlyMap.get(key) || { total: 0, count: 0 };

    points.push({
      monthKey: key,
      shortLabel: `${SHORT_MONTH_NAMES[monthIndex]} '${String(year).slice(-2)}`,
      fullLabel: formatMonthLabel(year, monthIndex),
      total: Math.round(stats.total * 100) / 100,
      count: stats.count,
      isSelected: offset === 0,
    });
  }

  return points;
}

export function calculateMonthComparison(expenses, selectedYear, selectedMonthIndex) {
  const currentExpenses = getExpensesForMonth(expenses, selectedYear, selectedMonthIndex);
  const currentTotal = currentExpenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);

  const prevDate = new Date(selectedYear, selectedMonthIndex - 1, 1);
  const prevYear = prevDate.getFullYear();
  const prevMonthIndex = prevDate.getMonth();
  const prevExpenses = getExpensesForMonth(expenses, prevYear, prevMonthIndex);
  const previousTotal = prevExpenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);

  const roundedCurrent = Math.round(currentTotal * 100) / 100;
  const roundedPrevious = Math.round(previousTotal * 100) / 100;
  const hasPreviousData = prevExpenses.length > 0 && roundedPrevious > 0;
  const changeAmount = hasPreviousData
    ? Math.round((roundedCurrent - roundedPrevious) * 100) / 100
    : null;
  const changePercent = hasPreviousData
    ? Math.round(((roundedCurrent - roundedPrevious) / roundedPrevious) * 1000) / 10
    : null;

  return {
    previousMonthLabel: formatMonthLabel(prevYear, prevMonthIndex),
    previousTotal: hasPreviousData ? roundedPrevious : null,
    currentTotal: roundedCurrent,
    changeAmount,
    changePercent,
  };
}

export function buildInsightsPayload(expenses, selectedYear, selectedMonthIndex) {
  const monthExpenses = getExpensesForMonth(expenses, selectedYear, selectedMonthIndex);
  const kpis = calculateDashboardKPIs(monthExpenses);
  const breakdown = calculateCategoryBreakdown(monthExpenses);
  const comparison = calculateMonthComparison(expenses, selectedYear, selectedMonthIndex);

  return {
    monthKey: makeMonthKey(selectedYear, selectedMonthIndex),
    monthLabel: formatMonthLabel(selectedYear, selectedMonthIndex),
    totalSpending: kpis.totalSpending,
    transactionCount: kpis.transactionCount,
    averageSpending: kpis.averageSpending,
    highestCategory: kpis.highestCategory,
    categories: breakdown.map(({ category, total, percentage, count }) => ({
      category,
      total,
      percentage,
      count,
    })),
    previousMonthLabel: comparison.previousMonthLabel,
    previousMonthTotal: comparison.previousTotal,
    monthOverMonthChangeAmount: comparison.changeAmount,
    monthOverMonthChangePercent: comparison.changePercent,
  };
}

export function generateRuleBasedFallback(payload) {
  if (!payload || payload.transactionCount === 0) {
    return null;
  }

  const top = payload.highestCategory;
  const second = payload.categories?.[1] || null;
  const monthDiffText =
    payload.monthOverMonthChangePercent !== null
      ? payload.monthOverMonthChangePercent > 0
        ? `Spending is up by ${payload.monthOverMonthChangePercent}% compared to ${payload.previousMonthLabel} (${formatINR(payload.previousMonthTotal)}).`
        : payload.monthOverMonthChangePercent < 0
          ? `Spending is down by ${Math.abs(payload.monthOverMonthChangePercent)}% compared to ${payload.previousMonthLabel} (${formatINR(payload.previousMonthTotal)}).`
          : `Spending matches ${payload.previousMonthLabel} (${formatINR(payload.previousMonthTotal)}).`
      : 'No prior month data is available for comparison yet.';

  const summary = `In ${payload.monthLabel}, you recorded ${payload.transactionCount} transactions totaling ${formatINR(payload.totalSpending)} (average ${formatINR(payload.averageSpending)} per expense). ${
    top
      ? `${top.name} is your largest category at ${formatINR(top.amount)} (${top.percentage}% of total). `
      : ''
  }${monthDiffText}`;

  const recommendations = [];

  if (top) {
    const targetSave = Math.round(top.amount * 0.15);
    recommendations.push(
      `Review ${top.name} (${formatINR(top.amount)}, ${top.percentage}% of spending): trimming discretionary items here by ~15% could save around ${formatINR(targetSave)} next month.`
    );
  }

  if (second) {
    recommendations.push(
      `Keep an eye on your second-largest category, ${second.name} (${formatINR(second.amount)} across ${second.count} transactions), by setting a weekly cap of ${formatINR(Math.round(second.total / 4))}.`
    );
  } else {
    recommendations.push(
      `Track smaller daily expenses consistently across categories so one area does not quietly dominate your monthly budget.`
    );
  }

  if (payload.monthOverMonthChangeAmount !== null && payload.monthOverMonthChangeAmount > 0) {
    recommendations.push(
      `Your spending rose by ${formatINR(payload.monthOverMonthChangeAmount)} vs ${payload.previousMonthLabel}; compare recurring vs one-off costs before resetting next month's target.`
    );
  } else {
    recommendations.push(
      `With an average ticket size of ${formatINR(payload.averageSpending)}, batching frequent small purchases can reduce impulse spending.`
    );
  }

  return {
    summary,
    recommendations: recommendations.slice(0, 3),
  };
}
