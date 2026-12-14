import { useEffect, useState } from 'react';
import { EXPENSE_CATEGORIES } from '../services/expenseService';

const getTodayDateInput = () => new Date().toISOString().slice(0, 10);

const toDateInputValue = (value) => {
  if (!value) {
    return getTodayDateInput();
  }
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? getTodayDateInput() : parsed.toISOString().slice(0, 10);
};

export default function ExpenseForm({ initialExpense = null, onSubmit, onCancel }) {
  const isEditing = Boolean(initialExpense);

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [date, setDate] = useState(getTodayDateInput());
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (initialExpense) {
      setTitle(initialExpense.title || '');
      setAmount(initialExpense.amount !== undefined ? String(initialExpense.amount) : '');
      setCategory(initialExpense.category || EXPENSE_CATEGORIES[0]);
      setDate(toDateInputValue(initialExpense.date));
      setDescription(initialExpense.description || '');
    } else {
      setTitle('');
      setAmount('');
      setCategory(EXPENSE_CATEGORIES[0]);
      setDate(getTodayDateInput());
      setDescription('');
    }
    setError('');
  }, [initialExpense]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    const trimmedTitle = title.trim();
    const numericAmount = Number(amount);

    if (!trimmedTitle) {
      setError('Title is required.');
      return;
    }
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError('Amount must be greater than 0.');
      return;
    }
    if (!EXPENSE_CATEGORIES.includes(category)) {
      setError('Please select a valid category.');
      return;
    }
    if (!date) {
      setError('Date is required.');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        title: trimmedTitle,
        amount: numericAmount,
        category,
        date,
        description: description.trim(),
      });

      if (!isEditing) {
        setTitle('');
        setAmount('');
        setCategory(EXPENSE_CATEGORIES[0]);
        setDate(getTodayDateInput());
        setDescription('');
      }
    } catch (err) {
      setError(err.message || 'Unable to save expense.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="card" style={{ marginBottom: '1.5rem' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1rem',
        }}
      >
        <h2 style={{ fontSize: '1.125rem', fontWeight: 600 }}>
          {isEditing ? 'Edit Expense' : 'Add Expense'}
        </h2>
        {isEditing && onCancel && (
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Cancel edit
          </button>
        )}
      </div>

      {error && (
        <div className="alert-error" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label" htmlFor="expense-title">
              Title
            </label>
            <input
              id="expense-title"
              type="text"
              className="form-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Grocery run"
              maxLength={120}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="expense-amount">
              Amount
            </label>
            <input
              id="expense-amount"
              type="number"
              step="0.01"
              min="0.01"
              className="form-input"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="expense-category">
              Category
            </label>
            <select
              id="expense-category"
              className="form-input"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {EXPENSE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="expense-date">
              Date
            </label>
            <input
              id="expense-date"
              type="date"
              className="form-input"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="expense-description">
            Description (optional)
          </label>
          <textarea
            id="expense-description"
            rows={2}
            className="form-input"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional notes about this expense"
            maxLength={500}
          />
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: 'auto', minWidth: '140px' }}
            disabled={isSubmitting}
          >
            {isSubmitting
              ? isEditing
                ? 'Saving...'
                : 'Adding...'
              : isEditing
                ? 'Save Changes'
                : 'Add Expense'}
          </button>
          {isEditing && onCancel && (
            <button type="button" className="btn btn-secondary" onClick={onCancel}>
              Cancel
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
