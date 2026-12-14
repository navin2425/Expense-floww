import { useCallback, useEffect, useState } from 'react';
import { createBudget, getCurrentBudget, updateBudget } from '../services/budgetService';
import { formatCurrency, formatMonthYear } from '../utils/formatters';

export default function BudgetPage() {
  const [budgetInfo, setBudgetInfo] = useState(null);
  const [amountInput, setAmountInput] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const loadBudget = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await getCurrentBudget();
      setBudgetInfo(data);
      setAmountInput(data?.budget ? String(data.budget.amount) : '');
    } catch (err) {
      setError(err.message || 'Failed to load budget.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBudget();
  }, [loadBudget]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setFeedback('');

    const parsedAmount = Number(amountInput);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError('Budget amount must be greater than 0.');
      return;
    }

    setIsSubmitting(true);
    try {
      const hasExisting = Boolean(budgetInfo?.budget);
      const updated = hasExisting
        ? await updateBudget(parsedAmount)
        : await createBudget(parsedAmount);

      setBudgetInfo(updated);
      setAmountInput(String(updated.budget.amount));
      setFeedback(
        hasExisting
          ? 'Monthly budget updated successfully.'
          : 'Monthly budget created successfully.'
      );
    } catch (err) {
      setError(err.message || 'Unable to save budget.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <section className="card">
        <p style={{ color: 'var(--text-muted)' }}>Loading budget...</p>
      </section>
    );
  }

  const hasBudget = Boolean(budgetInfo?.budget);
  const budgetAmount = budgetInfo?.budget?.amount ?? 0;
  const spent = budgetInfo?.spent ?? 0;
  const remaining = budgetInfo?.remaining ?? 0;
  const percentUsed = budgetInfo?.percentUsed ?? 0;
  const status = budgetInfo?.status ?? 'not_set';

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Monthly Budget</h2>
          <p className="page-subtitle">
            Budget overview for {formatMonthYear(budgetInfo?.month, budgetInfo?.year)}
          </p>
        </div>
      </div>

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

      {status === 'exceeded' && (
        <div className="alert-error" role="alert">
          <strong>Budget Exceeded:</strong> Spending ({formatCurrency(spent)}) has exceeded your
          monthly budget of {formatCurrency(budgetAmount)} by {formatCurrency(Math.abs(remaining))}.
        </div>
      )}

      {status === 'warning' && (
        <div className="alert-warning" role="status">
          <strong>Approaching Budget Limit:</strong> You have used {percentUsed}% of your monthly
          budget.
        </div>
      )}

      <section className="card" style={{ marginBottom: '1.5rem' }}>
        {!hasBudget ? (
          <div>
            <h3 className="section-title">No Budget Configured</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
              You have spent <strong>{formatCurrency(spent)}</strong> so far this month. Set a
              monthly budget below to track your remaining allowance.
            </p>
          </div>
        ) : (
          <div>
            <div className="budget-metrics">
              <div>
                <span className="stat-label">Monthly Budget</span>
                <strong className="stat-value">{formatCurrency(budgetAmount)}</strong>
              </div>
              <div>
                <span className="stat-label">Spent</span>
                <strong className="stat-value">{formatCurrency(spent)}</strong>
              </div>
              <div>
                <span className="stat-label">
                  {remaining < 0 ? 'Over Budget By' : 'Remaining'}
                </span>
                <strong
                  className="stat-value"
                  style={{ color: remaining < 0 ? 'var(--accent-red)' : 'var(--accent-green)' }}
                >
                  {formatCurrency(remaining < 0 ? Math.abs(remaining) : remaining)}
                </strong>
              </div>
            </div>

            <div style={{ marginTop: '1.25rem' }}>
              <div className="bar-row-header" style={{ marginBottom: '0.35rem' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Budget Usage</span>
                <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{percentUsed}%</span>
              </div>
              <div className="bar-track" style={{ height: '10px' }}>
                <div
                  className={`bar-fill ${
                    status === 'exceeded'
                      ? 'bar-danger'
                      : status === 'warning'
                        ? 'bar-warning'
                        : ''
                  }`}
                  style={{ width: `${Math.min(percentUsed, 100)}%` }}
                />
              </div>
            </div>
          </div>
        )}
      </section>

      <section className="card" style={{ maxWidth: '480px' }}>
        <h3 className="section-title">
          {hasBudget ? 'Update Monthly Budget' : 'Set Monthly Budget'}
        </h3>
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label className="form-label" htmlFor="budget-amount">
              Budget Amount (INR)
            </label>
            <input
              id="budget-amount"
              type="number"
              min="1"
              step="1"
              className="form-input"
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value)}
              placeholder="e.g. 20000"
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: 'auto', minWidth: '160px' }}
            disabled={isSubmitting}
          >
            {isSubmitting
              ? 'Saving...'
              : hasBudget
                ? 'Update Budget'
                : 'Create Budget'}
          </button>
        </form>
      </section>
    </div>
  );
}
