import { useCallback, useEffect, useState } from 'react';
import ExpenseForm from '../components/ExpenseForm';
import ExpenseList from '../components/ExpenseList';
import {
  EXPENSE_CATEGORIES,
  createExpense,
  deleteExpense,
  getExpenses,
  updateExpense,
} from '../services/expenseService';

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState([]);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [editingExpense, setEditingExpense] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const loadExpenses = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await getExpenses({
        category: categoryFilter,
        search,
      });
      setExpenses(data.expenses || []);
    } catch (err) {
      setError(err.message || 'Failed to load expenses.');
    } finally {
      setIsLoading(false);
    }
  }, [categoryFilter, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadExpenses();
    }, 200);

    return () => clearTimeout(timer);
  }, [loadExpenses]);

  const handleSaveExpense = async (payload) => {
    setError('');
    setFeedback('');

    if (editingExpense) {
      await updateExpense(editingExpense._id, payload);
      setEditingExpense(null);
      setFeedback('Expense updated successfully.');
    } else {
      await createExpense(payload);
      setFeedback('Expense added successfully.');
    }

    await loadExpenses();
  };

  const handleDeleteExpense = async (id) => {
    setError('');
    setFeedback('');
    try {
      await deleteExpense(id);
      if (editingExpense && editingExpense._id === id) {
        setEditingExpense(null);
      }
      setFeedback('Expense deleted successfully.');
      await loadExpenses();
    } catch (err) {
      setError(err.message || 'Failed to delete expense.');
    }
  };

  const handleClearFilters = () => {
    setSearch('');
    setCategoryFilter('All');
  };

  const hasActiveFilters = search.trim().length > 0 || categoryFilter !== 'All';

  return (
    <div>
      {feedback && (
        <div className="alert-success" role="status">
          {feedback}
        </div>
      )}

      {error && (
        <div className="alert-error" role="alert">
          {error}
        </div>
      )}

      <ExpenseForm
        initialExpense={editingExpense}
        onSubmit={handleSaveExpense}
        onCancel={() => setEditingExpense(null)}
      />

      <section className="card" style={{ marginBottom: '1rem', padding: '1rem 1.25rem' }}>
        <div className="filter-bar">
          <div style={{ flex: '1 1 240px' }}>
            <label className="form-label" htmlFor="expense-search">
              Search by title
            </label>
            <input
              id="expense-search"
              type="search"
              className="form-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search expenses..."
            />
          </div>

          <div style={{ flex: '0 1 200px' }}>
            <label className="form-label" htmlFor="expense-filter-category">
              Filter by category
            </label>
            <select
              id="expense-filter-category"
              className="form-input"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="All">All Categories</option>
              {EXPENSE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {hasActiveFilters && (
            <div style={{ alignSelf: 'flex-end' }}>
              <button type="button" className="btn btn-secondary" onClick={handleClearFilters}>
                Clear filters
              </button>
            </div>
          )}
        </div>
      </section>

      <ExpenseList
        expenses={expenses}
        isLoading={isLoading}
        hasActiveFilters={hasActiveFilters}
        onEdit={(expense) => {
          setFeedback('');
          setError('');
          setEditingExpense(expense);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onDelete={handleDeleteExpense}
      />
    </div>
  );
}
