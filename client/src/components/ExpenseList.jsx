import { useState } from 'react';
import { formatCurrency, formatDate } from '../utils/formatters';

export default function ExpenseList({
  expenses,
  isLoading,
  hasActiveFilters,
  onEdit,
  onDelete,
}) {
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const handleConfirmDelete = async (id) => {
    setDeletingId(id);
    try {
      await onDelete(id);
      setConfirmDeleteId(null);
    } finally {
      setDeletingId(null);
    }
  };

  if (isLoading) {
    return (
      <section className="card">
        <p style={{ color: 'var(--text-muted)' }}>Loading expenses...</p>
      </section>
    );
  }

  if (expenses.length === 0) {
    return (
      <section className="card" style={{ textAlign: 'center', padding: '2.5rem 1.5rem' }}>
        <p style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>
          {hasActiveFilters ? 'No matching expenses found' : 'No expenses recorded yet'}
        </p>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
          {hasActiveFilters
            ? 'Try adjusting your search query or category filter.'
            : 'Add your first expense using the form above.'}
        </p>
      </section>
    );
  }

  return (
    <section className="card" style={{ padding: 0, overflow: 'hidden' }}>
      <div className="expense-list">
        {expenses.map((expense) => {
          const isConfirming = confirmDeleteId === expense._id;
          const isDeleting = deletingId === expense._id;

          return (
            <article key={expense._id} className="expense-row">
              <div className="expense-main">
                <div className="expense-header-line">
                  <h3 className="expense-title">{expense.title}</h3>
                  <span className="category-badge">{expense.category}</span>
                </div>
                <p className="expense-meta">{formatDate(expense.date)}</p>
                {expense.description && (
                  <p className="expense-description">{expense.description}</p>
                )}
              </div>

              <div className="expense-side">
                <span className="expense-amount">{formatCurrency(expense.amount)}</span>

                {isConfirming ? (
                  <div className="expense-actions">
                    <span style={{ fontSize: '0.8rem', color: 'var(--accent-red)', fontWeight: 500 }}>
                      Delete?
                    </span>
                    <button
                      type="button"
                      className="btn btn-danger"
                      disabled={isDeleting}
                      onClick={() => handleConfirmDelete(expense._id)}
                    >
                      {isDeleting ? 'Deleting...' : 'Confirm'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      disabled={isDeleting}
                      onClick={() => setConfirmDeleteId(null)}
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <div className="expense-actions">
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => onEdit(expense)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger-outline"
                      onClick={() => setConfirmDeleteId(expense._id)}
                    >
                      Delete
                    </button>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
