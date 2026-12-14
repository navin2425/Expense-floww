import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  getDashboardCategories,
  getDashboardMonthly,
  getDashboardSummary,
} from '../services/dashboardService';
import { getExpenses } from '../services/expenseService';
import { formatCurrency, formatDate, formatMonthYear } from '../utils/formatters';

const CATEGORY_COLORS = [
  '#38bdf8',
  '#818cf8',
  '#34d399',
  '#fbbf24',
  '#f472b6',
  '#a78bfa',
  '#2dd4bf',
  '#fb7185',
];

function computeForecast(summary, monthly) {
  const now = new Date();
  const year = summary?.year || now.getUTCFullYear();
  const month = summary?.month || now.getUTCMonth() + 1;
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();

  const isCurrentUtcMonth =
    year === now.getUTCFullYear() && month === now.getUTCMonth() + 1;
  const elapsedDays = isCurrentUtcMonth ? Math.max(now.getUTCDate(), 1) : daysInMonth;
  const daysRemaining = Math.max(daysInMonth - elapsedDays, 0);

  const currentSpend = summary?.currentMonthSpending ?? 0;
  const dailyBurnRate = currentSpend / elapsedDays;
  const projectedMonthEnd = dailyBurnRate * daysInMonth;

  const hasBudget =
    summary?.currentMonthBudget !== null && summary?.currentMonthBudget !== undefined;
  const remainingBudget = summary?.remainingBudget ?? 0;
  const safeDailyAllowance =
    hasBudget && remainingBudget > 0 && daysRemaining > 0
      ? remainingBudget / daysRemaining
      : 0;
  const projectedVariance = hasBudget
    ? summary.currentMonthBudget - projectedMonthEnd
    : null;

  const currentMonthBucket = monthly[monthly.length - 1];
  const prevMonthBucket = monthly[monthly.length - 2];
  let momDeltaPct = null;
  if (prevMonthBucket && prevMonthBucket.total > 0 && currentMonthBucket) {
    momDeltaPct =
      Math.round(((currentMonthBucket.total - prevMonthBucket.total) / prevMonthBucket.total) * 1000) /
      10;
  }

  return {
    elapsedDays,
    daysInMonth,
    daysRemaining,
    dailyBurnRate,
    projectedMonthEnd,
    safeDailyAllowance,
    projectedVariance,
    momDeltaPct,
    prevMonthLabel: prevMonthBucket?.label || 'last month',
  };
}

function buildDonutGradient(categoryEntries, totalSpend) {
  if (!totalSpend || categoryEntries.length === 0) {
    return 'rgba(148, 163, 184, 0.16)';
  }

  let cumulative = 0;
  const stops = categoryEntries.map(([, amount], idx) => {
    const start = cumulative;
    const slice = (amount / totalSpend) * 100;
    cumulative += slice;
    const color = CATEGORY_COLORS[idx % CATEGORY_COLORS.length];
    return `${color} ${start.toFixed(2)}% ${cumulative.toFixed(2)}%`;
  });

  return `conic-gradient(${stops.join(', ')})`;
}

export default function DashboardPage() {
  const [summary, setSummary] = useState(null);
  const [categories, setCategories] = useState({});
  const [monthly, setMonthly] = useState([]);
  const [recentExpenses, setRecentExpenses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      setIsLoading(true);
      setError('');
      try {
        const [summaryData, categoryData, monthlyData, recentData] = await Promise.all([
          getDashboardSummary(),
          getDashboardCategories(),
          getDashboardMonthly(),
          getExpenses({ limit: 5 }),
        ]);

        if (!active) return;
        setSummary(summaryData);
        setCategories(categoryData || {});
        setMonthly(monthlyData?.months || []);
        setRecentExpenses(recentData?.expenses || []);
      } catch (err) {
        if (active) {
          setError(err.message || 'Failed to load dashboard data.');
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  if (isLoading) {
    return (
      <section className="card">
        <p className="empty-hint">Loading dashboard...</p>
      </section>
    );
  }

  if (error) {
    return (
      <div className="alert-error" role="alert">
        {error}
      </div>
    );
  }

  const categoryEntries = Object.entries(categories);
  const maxCategoryAmount = categoryEntries.reduce((max, [, val]) => Math.max(max, val), 0);
  const maxMonthlyAmount = monthly.reduce((max, item) => Math.max(max, item.total), 0);
  const hasBudget = summary?.currentMonthBudget !== null && summary?.currentMonthBudget !== undefined;
  const forecast = computeForecast(summary, monthly);
  const donutGradient = buildDonutGradient(categoryEntries, summary?.currentMonthSpending ?? 0);

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Dashboard</h2>
          <p className="page-subtitle">
            Financial overview &amp; spending intelligence for{' '}
            {formatMonthYear(summary?.month, summary?.year)}
          </p>
        </div>
        <Link to="/expenses" className="btn btn-primary" style={{ width: 'auto' }}>
          + Add Expense
        </Link>
      </div>

      {summary?.budgetStatus === 'exceeded' && (
        <div className="alert-error" role="alert">
          <strong>Budget Exceeded:</strong> You have spent{' '}
          {formatCurrency(Math.abs(summary.remainingBudget))} over your monthly budget of{' '}
          {formatCurrency(summary.currentMonthBudget)}.
        </div>
      )}

      {summary?.budgetStatus === 'warning' && (
        <div className="alert-warning" role="status">
          <strong>Budget Warning:</strong> You have used {summary.budgetUsagePercentage}% of your
          monthly budget ({formatCurrency(summary.remainingBudget)} remaining).
        </div>
      )}

      <section className="stats-grid">
        <article className="stat-card">
          <span className="stat-label">Total Expenses</span>
          <strong className="stat-value">{summary?.totalExpenses ?? 0}</strong>
          <span className="stat-meta">
            All-time total: {formatCurrency(summary?.totalSpending ?? 0)}
          </span>
        </article>

        <article className="stat-card">
          <span className="stat-label">Current Month Spending</span>
          <strong className="stat-value">
            {formatCurrency(summary?.currentMonthSpending ?? 0)}
          </strong>
          <span className="stat-meta">{formatMonthYear(summary?.month, summary?.year)}</span>
        </article>

        <article className="stat-card">
          <span className="stat-label">Monthly Budget</span>
          <strong className="stat-value">
            {hasBudget ? formatCurrency(summary.currentMonthBudget) : 'Not set'}
          </strong>
          <span className="stat-meta">
            <Link to="/budget">{hasBudget ? 'Adjust budget' : 'Set monthly budget'}</Link>
          </span>
        </article>

        <article className="stat-card">
          <span className="stat-label">Remaining Budget</span>
          <strong
            className="stat-value"
            style={{
              color: !hasBudget
                ? 'var(--text-muted)'
                : summary.remainingBudget < 0
                  ? 'var(--accent-red)'
                  : 'var(--accent-green)',
            }}
          >
            {hasBudget ? formatCurrency(summary.remainingBudget) : '—'}
          </strong>
          <span className="stat-meta">
            {hasBudget ? `${summary.budgetUsagePercentage}% used` : 'Configure a budget first'}
          </span>
        </article>

        <article className="stat-card">
          <span className="stat-label">Highest Spending Category</span>
          <strong className="stat-value" style={{ fontSize: '1.25rem' }}>
            {summary?.highestSpendingCategory
              ? summary.highestSpendingCategory.category
              : 'None yet'}
          </strong>
          <span className="stat-meta">
            {summary?.highestSpendingCategory
              ? formatCurrency(summary.highestSpendingCategory.amount)
              : 'Add expenses to track'}
          </span>
        </article>
      </section>

      <section className="card analysis-panel">
        <div className="analysis-header">
          <div>
            <h3 className="section-title" style={{ marginBottom: '0.15rem' }}>
              Predictive &amp; Trend Analysis
            </h3>
            <p className="page-subtitle">
              Real-time projections computed from your current spending velocity
            </p>
          </div>
          <span className="telemetry-badge">Live Telemetry</span>
        </div>

        <div className="analysis-grid">
          <div className="analysis-metric">
            <p className="analysis-metric-title">Daily Burn Rate</p>
            <p className="analysis-metric-value">{formatCurrency(forecast.dailyBurnRate)}/day</p>
            <p className="analysis-metric-note">
              Averaged over {forecast.elapsedDays} of {forecast.daysInMonth} days
            </p>
          </div>

          <div className="analysis-metric">
            <p className="analysis-metric-title">Projected Month-End</p>
            <p
              className="analysis-metric-value"
              style={{
                color:
                  forecast.projectedVariance === null
                    ? 'var(--text-primary)'
                    : forecast.projectedVariance < 0
                      ? 'var(--accent-red)'
                      : 'var(--accent-green)',
              }}
            >
              {formatCurrency(forecast.projectedMonthEnd)}
            </p>
            <p className="analysis-metric-note">
              {forecast.projectedVariance === null
                ? 'Set a budget to see variance'
                : forecast.projectedVariance >= 0
                  ? `On track: ${formatCurrency(forecast.projectedVariance)} under budget`
                  : `At risk: ${formatCurrency(Math.abs(forecast.projectedVariance))} over budget`}
            </p>
          </div>

          <div className="analysis-metric">
            <p className="analysis-metric-title">Safe Daily Allowance</p>
            <p className="analysis-metric-value" style={{ color: 'var(--accent-cyan)' }}>
              {!hasBudget
                ? '—'
                : summary.remainingBudget <= 0
                  ? formatCurrency(0)
                  : `${formatCurrency(forecast.safeDailyAllowance)}/day`}
            </p>
            <p className="analysis-metric-note">
              {!hasBudget
                ? 'Configure monthly budget first'
                : summary.remainingBudget <= 0
                  ? 'Monthly budget already reached'
                  : `${forecast.daysRemaining} days remaining this month`}
            </p>
          </div>

          <div className="analysis-metric">
            <p className="analysis-metric-title">Monthly Momentum</p>
            <p
              className="analysis-metric-value"
              style={{
                color:
                  forecast.momDeltaPct === null
                    ? 'var(--text-primary)'
                    : forecast.momDeltaPct > 0
                      ? 'var(--accent-amber)'
                      : 'var(--accent-green)',
              }}
            >
              {forecast.momDeltaPct === null
                ? 'Baseline'
                : `${forecast.momDeltaPct > 0 ? '+' : ''}${forecast.momDeltaPct}%`}
            </p>
            <p className="analysis-metric-note">
              {forecast.momDeltaPct === null
                ? `No spending recorded in ${forecast.prevMonthLabel}`
                : `Compared to ${forecast.prevMonthLabel}`}
            </p>
          </div>
        </div>
      </section>

      <div className="dashboard-columns">
        <section className="card">
          <h3 className="section-title">Spending by Category (This Month)</h3>
          {categoryEntries.length === 0 ? (
            <p className="empty-hint">No expenses recorded for this month yet.</p>
          ) : (
            <div className="category-visual-wrap">
              <div className="donut-row">
                <div className="donut-ring" style={{ background: donutGradient }}>
                  <div className="donut-hole">
                    <span className="donut-hole-label">Total</span>
                    <span className="donut-hole-val">
                      {formatCurrency(summary?.currentMonthSpending ?? 0)}
                    </span>
                  </div>
                </div>
                <div className="donut-legend">
                  {categoryEntries.map(([category], idx) => (
                    <span key={category} className="legend-item">
                      <span
                        className="legend-dot"
                        style={{
                          backgroundColor: CATEGORY_COLORS[idx % CATEGORY_COLORS.length],
                        }}
                      />
                      {category}
                    </span>
                  ))}
                </div>
              </div>

              <div className="bar-chart">
                {categoryEntries.map(([category, total], idx) => {
                  const widthPct = maxCategoryAmount > 0 ? (total / maxCategoryAmount) * 100 : 0;
                  const sharePct =
                    summary.currentMonthSpending > 0
                      ? Math.round((total / summary.currentMonthSpending) * 100)
                      : 0;
                  const barColor = CATEGORY_COLORS[idx % CATEGORY_COLORS.length];

                  return (
                    <div key={category} className="bar-row">
                      <div className="bar-row-header">
                        <span style={{ fontWeight: 500 }}>{category}</span>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                          {formatCurrency(total)} ({sharePct}%)
                        </span>
                      </div>
                      <div className="bar-track">
                        <div
                          className="bar-fill"
                          style={{ width: `${widthPct}%`, background: barColor }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        <section className="card">
          <h3 className="section-title">Recent Monthly Spending</h3>
          {monthly.every((m) => m.total === 0) ? (
            <p className="empty-hint">No spending recorded across recent months.</p>
          ) : (
            <div className="monthly-chart">
              {monthly.map((item) => {
                const heightPct = maxMonthlyAmount > 0 ? (item.total / maxMonthlyAmount) * 100 : 0;
                return (
                  <div key={`${item.year}-${item.month}`} className="monthly-col">
                    <span className="monthly-amount">{formatCurrency(item.total)}</span>
                    <div className="monthly-bar-wrap">
                      <div
                        className="monthly-bar"
                        style={{ height: `${Math.max(heightPct, item.total > 0 ? 6 : 0)}%` }}
                      />
                    </div>
                    <span className="monthly-label">{item.label}</span>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <section className="card" style={{ marginTop: '1.5rem' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '1rem',
          }}
        >
          <h3 className="section-title" style={{ marginBottom: 0 }}>
            Recent Expenses
          </h3>
          <Link to="/expenses" style={{ fontSize: '0.875rem', fontWeight: 500 }}>
            Manage all expenses &rarr;
          </Link>
        </div>

        {recentExpenses.length === 0 ? (
          <p className="empty-hint">
            No expenses yet. <Link to="/expenses">Add your first expense</Link> to get started.
          </p>
        ) : (
          <div className="recent-list">
            {recentExpenses.map((expense) => (
              <div key={expense._id} className="recent-row">
                <div>
                  <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                    {expense.title}
                  </span>
                  <div
                    style={{
                      display: 'flex',
                      gap: '0.5rem',
                      alignItems: 'center',
                      marginTop: '0.2rem',
                    }}
                  >
                    <span className="category-badge">{expense.category}</span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {formatDate(expense.date)}
                    </span>
                  </div>
                </div>
                <strong style={{ color: 'var(--text-primary)' }}>
                  {formatCurrency(expense.amount)}
                </strong>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
