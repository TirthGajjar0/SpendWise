import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { CATEGORIES, isValidDateString } from '../utils/storage';
import { getTodayDateString } from '../utils/analytics';

export default function ExpenseForm({ isOpen, initialExpense, onSubmit, onClose }) {
  const isEditing = Boolean(initialExpense);

  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [date, setDate] = useState(getTodayDateString());
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isOpen) return;
    if (initialExpense) {
      setAmount(String(initialExpense.amount));
      setCategory(initialExpense.category);
      setDate(initialExpense.date);
      setNote(initialExpense.note);
    } else {
      setAmount('');
      setCategory(CATEGORIES[0]);
      setDate(getTodayDateString());
      setNote('');
    }
    setErrors({});
  }, [isOpen, initialExpense]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const validate = () => {
    const nextErrors = {};
    const parsedAmount = Number(amount);

    if (amount === '' || !Number.isFinite(parsedAmount)) {
      nextErrors.amount = 'Enter a valid expense amount.';
    } else if (parsedAmount <= 0) {
      nextErrors.amount = 'Amount must be greater than ₹0.';
    } else if (parsedAmount > 10000000) {
      nextErrors.amount = 'Amount looks unusually large (max ₹1,00,00,000).';
    }

    if (!CATEGORIES.includes(category)) {
      nextErrors.category = 'Please choose a valid category.';
    }

    if (!isValidDateString(date)) {
      nextErrors.date = 'Select a valid transaction date.';
    }

    const trimmedNote = note.trim();
    if (!trimmedNote) {
      nextErrors.note = 'Add a short note describing this expense.';
    } else if (trimmedNote.length > 120) {
      nextErrors.note = 'Note must be 120 characters or fewer.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!validate()) return;

    onSubmit({
      amount: Math.round(Number(amount) * 100) / 100,
      category,
      date,
      note: note.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="expense-form-title"
    >
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 shadow-xl sm:p-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
          <div>
            <h2 id="expense-form-title" className="text-lg font-semibold text-slate-900">
              {isEditing ? 'Edit Expense' : 'Add New Expense'}
            </h2>
            <p className="text-xs text-slate-500">
              {isEditing
                ? 'Update transaction details below.'
                : 'Record an expense in Indian Rupees (INR).'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close form"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
          {/* Amount */}
          <div>
            <label htmlFor="expense-amount" className="block text-sm font-medium text-slate-700">
              Amount (INR) <span className="text-red-500">*</span>
            </label>
            <div className="relative mt-1.5">
              <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-sm font-medium text-slate-500">
                ₹
              </span>
              <input
                id="expense-amount"
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                autoFocus
                className={`w-full rounded-lg border py-2.5 pr-3 pl-7 text-sm text-slate-900 focus:ring-2 focus:outline-none ${
                  errors.amount
                    ? 'border-red-300 focus:border-red-500 focus:ring-red-100'
                    : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-100'
                }`}
              />
            </div>
            {errors.amount && <p className="mt-1 text-xs text-red-600">{errors.amount}</p>}
          </div>

          {/* Category & Date */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="expense-category" className="block text-sm font-medium text-slate-700">
                Category <span className="text-red-500">*</span>
              </label>
              <select
                id="expense-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={`mt-1.5 w-full rounded-lg border bg-white px-3 py-2.5 text-sm text-slate-900 focus:ring-2 focus:outline-none ${
                  errors.category
                    ? 'border-red-300 focus:border-red-500 focus:ring-red-100'
                    : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-100'
                }`}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              {errors.category && <p className="mt-1 text-xs text-red-600">{errors.category}</p>}
            </div>

            <div>
              <label htmlFor="expense-date" className="block text-sm font-medium text-slate-700">
                Date <span className="text-red-500">*</span>
              </label>
              <input
                id="expense-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className={`mt-1.5 w-full rounded-lg border px-3 py-2.5 text-sm text-slate-900 focus:ring-2 focus:outline-none ${
                  errors.date
                    ? 'border-red-300 focus:border-red-500 focus:ring-red-100'
                    : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-100'
                }`}
              />
              {errors.date && <p className="mt-1 text-xs text-red-600">{errors.date}</p>}
            </div>
          </div>

          {/* Note */}
          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="expense-note" className="block text-sm font-medium text-slate-700">
                Note <span className="text-red-500">*</span>
              </label>
              <span className="text-xs text-slate-400">{note.trim().length}/120</span>
            </div>
            <input
              id="expense-note"
              type="text"
              maxLength={120}
              placeholder="e.g., College canteen lunch, Auto fare, Jio recharge"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className={`mt-1.5 w-full rounded-lg border px-3 py-2.5 text-sm text-slate-900 focus:ring-2 focus:outline-none ${
                errors.note
                  ? 'border-red-300 focus:border-red-500 focus:ring-red-100'
                  : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-100'
              }`}
            />
            {errors.note && <p className="mt-1 text-xs text-red-600">{errors.note}</p>}
          </div>

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white shadow-xs hover:bg-emerald-700"
            >
              {isEditing ? 'Save Changes' : 'Add Expense'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
