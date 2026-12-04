import { useEffect, useMemo, useRef, useState } from 'react';
import ConfirmDialog from './components/ConfirmDialog';
import Dashboard from './components/Dashboard';
import ExpenseForm from './components/ExpenseForm';
import Header from './components/Header';
import { generateDemoExpenses, hasDemoExpenses } from './utils/demoData';
import {
  clearStoredExpenses,
  generateId,
  loadExpenses,
  saveExpenses,
} from './utils/storage';

export default function App() {
  const [initialState] = useState(() => loadExpenses());
  const [expenses, setExpenses] = useState(initialState.expenses);
  const [storageWarning, setStorageWarning] = useState(initialState.corrupted);

  const now = new Date();
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth());

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [confirmState, setConfirmState] = useState(null);
  const [statusBanner, setStatusBanner] = useState('');

  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    saveExpenses(expenses);
  }, [expenses]);

  useEffect(() => {
    if (!statusBanner) return;
    const timer = window.setTimeout(() => setStatusBanner(''), 4000);
    return () => window.clearTimeout(timer);
  }, [statusBanner]);

  const availableYears = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const yearSet = new Set([
      currentYear - 2,
      currentYear - 1,
      currentYear,
      currentYear + 1,
      selectedYear,
    ]);
    for (const expense of expenses) {
      const y = Number(expense.date.slice(0, 4));
      if (Number.isInteger(y) && y > 1990 && y < 2100) {
        yearSet.add(y);
      }
    }
    return Array.from(yearSet).sort((a, b) => b - a);
  }, [expenses, selectedYear]);

  const hasDemo = useMemo(() => hasDemoExpenses(expenses), [expenses]);

  const handleStepMonth = (delta) => {
    const nextDate = new Date(selectedYear, selectedMonth + delta, 1);
    setSelectedYear(nextDate.getFullYear());
    setSelectedMonth(nextDate.getMonth());
  };

  const handleOpenAddForm = () => {
    setEditingExpense(null);
    setIsFormOpen(true);
  };

  const handleOpenEditForm = (expense) => {
    setEditingExpense(expense);
    setIsFormOpen(true);
  };

  const handleFormSubmit = (formValues) => {
    if (editingExpense) {
      setExpenses((prev) =>
        prev.map((item) =>
          item.id === editingExpense.id
            ? { ...item, ...formValues }
            : item
        )
      );
      setStatusBanner('Expense updated.');
    } else {
      const newExpense = {
        id: generateId(),
        ...formValues,
        isDemo: false,
      };
      setExpenses((prev) => [newExpense, ...prev]);

      // Jump to the expense's month so the newly added entry is visible right away
      const [expYear, expMonth] = formValues.date.split('-').map(Number);
      setSelectedYear(expYear);
      setSelectedMonth(expMonth - 1);
      setStatusBanner('Expense added.');
    }

    setIsFormOpen(false);
    setEditingExpense(null);
  };

  const handleDeleteRequest = (expense) => {
    setConfirmState({
      type: 'delete-expense',
      expense,
      title: 'Delete Expense?',
      message: `Are you sure you want to delete "${expense.note}" (${expense.category})? This action cannot be undone.`,
      confirmLabel: 'Delete',
      variant: 'danger',
    });
  };

  const handleClearAllRequest = () => {
    if (expenses.length === 0) return;
    setConfirmState({
      type: 'clear-all',
      title: 'Clear All Expenses?',
      message: `This will permanently remove all ${expenses.length} saved expense records from your browser storage.`,
      confirmLabel: 'Clear All Data',
      variant: 'danger',
    });
  };

  const handleLoadDemoRequest = () => {
    if (expenses.length === 0) {
      const demo = generateDemoExpenses();
      const today = new Date();
      setExpenses(demo);
      setSelectedYear(today.getFullYear());
      setSelectedMonth(today.getMonth());
      setStatusBanner(`Loaded ${demo.length} realistic Indian demo expenses.`);
      return;
    }

    if (hasDemo) {
      setConfirmState({
        type: 'reset-demo',
        title: 'Demo Data Already Loaded',
        message:
          'Sample demo expenses are already in your list. To prevent duplicate entries, you can reset demo records to default while keeping your own expenses.',
        confirmLabel: 'Reset Demo Records',
        variant: 'warning',
      });
      return;
    }

    setConfirmState({
      type: 'load-demo-existing',
      title: 'Existing Expenses Found',
      message: `You already have ${expenses.length} recorded ${
        expenses.length === 1 ? 'expense' : 'expenses'
      }. Would you like to add the 45 demo records alongside your data or replace existing records?`,
      confirmLabel: 'Replace All',
      secondaryLabel: 'Keep Mine & Add Demo',
      variant: 'danger',
    });
  };

  const handleConfirmAction = () => {
    if (!confirmState) return;
    const today = new Date();

    if (confirmState.type === 'delete-expense' && confirmState.expense) {
      setExpenses((prev) => prev.filter((item) => item.id !== confirmState.expense.id));
      setStatusBanner('Expense deleted.');
    } else if (confirmState.type === 'clear-all') {
      setExpenses([]);
      clearStoredExpenses();
      setStatusBanner('All expense data cleared.');
    } else if (confirmState.type === 'reset-demo') {
      const demo = generateDemoExpenses();
      setExpenses((prev) => [...prev.filter((item) => !item.isDemo), ...demo]);
      setSelectedYear(today.getFullYear());
      setSelectedMonth(today.getMonth());
      setStatusBanner('Demo records refreshed without duplicates.');
    } else if (confirmState.type === 'load-demo-existing') {
      const demo = generateDemoExpenses();
      setExpenses(demo);
      setSelectedYear(today.getFullYear());
      setSelectedMonth(today.getMonth());
      setStatusBanner(`Replaced with ${demo.length} demo expenses.`);
    }

    setConfirmState(null);
  };

  const handleSecondaryConfirmAction = () => {
    if (!confirmState) return;
    if (confirmState.type === 'load-demo-existing') {
      const demo = generateDemoExpenses();
      const today = new Date();
      setExpenses((prev) => [...prev.filter((item) => !item.isDemo), ...demo]);
      setSelectedYear(today.getFullYear());
      setSelectedMonth(today.getMonth());
      setStatusBanner(`Added ${demo.length} demo expenses alongside your records.`);
    }
    setConfirmState(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Header
        selectedYear={selectedYear}
        selectedMonth={selectedMonth}
        availableYears={availableYears}
        hasExpenses={expenses.length > 0}
        hasDemo={hasDemo}
        onSelectMonth={setSelectedMonth}
        onSelectYear={setSelectedYear}
        onStepMonth={handleStepMonth}
        onAddExpense={handleOpenAddForm}
        onLoadDemo={handleLoadDemoRequest}
        onClearAll={handleClearAllRequest}
      />

      {statusBanner && (
        <div className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
          <div
            role="status"
            className="flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800 sm:text-sm"
          >
            <span>{statusBanner}</span>
            <button
              type="button"
              onClick={() => setStatusBanner('')}
              className="ml-3 text-emerald-700 underline"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      <Dashboard
        expenses={expenses}
        selectedYear={selectedYear}
        selectedMonth={selectedMonth}
        storageWarning={storageWarning}
        onDismissStorageWarning={() => setStorageWarning(false)}
        onEditExpense={handleOpenEditForm}
        onDeleteExpense={handleDeleteRequest}
        onAddExpense={handleOpenAddForm}
        onLoadDemo={handleLoadDemoRequest}
      />

      <footer className="mx-auto max-w-7xl px-4 pb-8 pt-2 text-center text-xs text-slate-400 sm:px-6 lg:px-8">
        SpendWise • Data saved locally in your browser • AI insights powered by Gemini via Netlify Functions
      </footer>

      <ExpenseForm
        isOpen={isFormOpen}
        initialExpense={editingExpense}
        onSubmit={handleFormSubmit}
        onClose={() => {
          setIsFormOpen(false);
          setEditingExpense(null);
        }}
      />

      <ConfirmDialog
        isOpen={Boolean(confirmState)}
        title={confirmState?.title || ''}
        message={confirmState?.message || ''}
        confirmLabel={confirmState?.confirmLabel}
        secondaryLabel={confirmState?.secondaryLabel}
        variant={confirmState?.variant}
        onConfirm={handleConfirmAction}
        onSecondary={handleSecondaryConfirmAction}
        onCancel={() => setConfirmState(null)}
      />
    </div>
  );
}
