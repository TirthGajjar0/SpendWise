export const STORAGE_KEY = 'spendwise_expenses_v1';

export const CATEGORIES = [
  'Food & Dining',
  'Transport',
  'Groceries',
  'Shopping',
  'Education',
  'Bills & Utilities',
  'Entertainment',
  'Health',
  'Other',
];

export function generateId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `exp-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function isValidDateString(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const [year, month, day] = value.split('-').map(Number);
  const parsed = new Date(year, month - 1, day);
  return (
    parsed.getFullYear() === year &&
    parsed.getMonth() === month - 1 &&
    parsed.getDate() === day
  );
}

export function normalizeExpense(raw) {
  if (!raw || typeof raw !== 'object') {
    return null;
  }

  const amount = Number(raw.amount);
  if (!Number.isFinite(amount) || amount <= 0) {
    return null;
  }

  if (!isValidDateString(raw.date)) {
    return null;
  }

  const category = CATEGORIES.includes(raw.category) ? raw.category : 'Other';
  const note = typeof raw.note === 'string' ? raw.note.trim() : '';
  const id = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : generateId();

  return {
    id,
    amount: Math.round(amount * 100) / 100,
    category,
    date: raw.date,
    note: note || category,
    isDemo: Boolean(raw.isDemo),
  };
}

export function loadExpenses() {
  try {
    const rawValue = window.localStorage.getItem(STORAGE_KEY);
    if (rawValue === null) {
      return { expenses: [], corrupted: false };
    }

    const parsed = JSON.parse(rawValue);
    if (!Array.isArray(parsed)) {
      return { expenses: [], corrupted: true };
    }

    const expenses = [];
    let hadInvalidItems = false;

    for (const item of parsed) {
      const normalized = normalizeExpense(item);
      if (normalized) {
        expenses.push(normalized);
      } else {
        hadInvalidItems = true;
      }
    }

    return { expenses, corrupted: hadInvalidItems };
  } catch {
    return { expenses: [], corrupted: true };
  }
}

export function saveExpenses(expenses) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
    return { ok: true };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'Storage write failed' };
  }
}

export function clearStoredExpenses() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    return { ok: true };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'Storage clear failed' };
  }
}
