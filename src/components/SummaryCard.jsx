import { useState } from "react";
import { ProgressRing } from "./Icons.jsx";
import { formatCurrency } from "../utils/chartMath.js";

function getBudgetStatus(ratio) {
  if (ratio > 95) {
    return { color: "var(--status-danger)", label: "Over Budget", badgeClass: "danger" };
  }
  if (ratio >= 75) {
    return { color: "var(--status-warning)", label: "Near Limit", badgeClass: "warning" };
  }
  return { color: "var(--accent)", label: "On Track", badgeClass: "healthy" };
}

export default function SummaryCard({
  total,
  allTimeTotal,
  expenses,
  categories,
  monthlyBudget,
  onUpdateBudget,
}) {
  const [isEditingBudget, setIsEditingBudget] = useState(false);
  const [budgetInput, setBudgetInput] = useState(String(monthlyBudget));

  const rawRatio = monthlyBudget > 0 ? Math.round((total / monthlyBudget) * 100) : 0;
  const status = getBudgetStatus(rawRatio);

  const topCategoryAmount = Math.max(
    ...categories.map((cat) =>
      expenses
        .filter((e) => e.category === cat)
        .reduce((sum, e) => sum + Number(e.amount), 0)
    ),
    0
  );
  const topShare = total ? Math.round((topCategoryAmount / total) * 100) : 0;
  const avgExpense = expenses.length ? total / expenses.length : 0;

  const startEdit = () => {
    setBudgetInput(String(monthlyBudget));
    setIsEditingBudget(true);
  };

  const handleSaveBudget = (e) => {
    e.preventDefault();
    const parsed = Number(budgetInput);
    if (!parsed || parsed <= 0) return;
    onUpdateBudget(parsed);
    setIsEditingBudget(false);
  };

  return (
    <div className="overview">
      <h2>Your Overview</h2>

      <div className="overview-list">
        {/* CARD 1: MONTHLY BUDGET & DYNAMIC ALERT RING */}
        <div className="overview-card">
          <div
            className="overview-icon"
            style={{ color: status.color, borderColor: status.color }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
              <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </svg>
          </div>

          <div className="overview-label">
            Monthly<br />Budget
          </div>

          <ProgressRing
            percentage={rawRatio}
            label={`${rawRatio}%`}
            statusColor={status.color}
          />

          <div className="overview-value">
            {isEditingBudget ? (
              <form className="budget-edit-form" onSubmit={handleSaveBudget}>
                <input
                  type="number"
                  className="budget-input"
                  min="1"
                  step="100"
                  value={budgetInput}
                  onChange={(e) => setBudgetInput(e.target.value)}
                  autoFocus
                  aria-label="Monthly budget amount"
                />
                <button type="submit" className="budget-save-btn">✓</button>
                <button
                  type="button"
                  className="budget-cancel-btn"
                  onClick={() => setIsEditingBudget(false)}
                >
                  ×
                </button>
              </form>
            ) : (
              <>
                <button
                  type="button"
                  className="budget-trigger"
                  onClick={startEdit}
                  title="Click to edit monthly budget"
                >
                  <span className="value-main">{formatCurrency(monthlyBudget)}</span>
                  <span className="budget-edit-icon">✎</span>
                </button>
                <span className={`trend-badge small status-${status.badgeClass}`}>
                  {status.label} · {formatCurrency(Math.max(0, monthlyBudget - total))} left
                </span>
              </>
            )}
          </div>
        </div>

        {/* CARD 2: PERIOD SPEND vs ALL-TIME */}
        <div className="overview-card">
          <div className="overview-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
              <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
              <polyline points="16 7 22 7 22 13" />
            </svg>
          </div>

          <div className="overview-label">
            Period<br />Spent
          </div>

          <ProgressRing percentage={topShare} label={`${topShare}%`} />

          <div className="overview-value">
            <span className="value-main">{formatCurrency(total)}</span>
            <span className="trend-badge small">All-time {formatCurrency(allTimeTotal)}</span>
          </div>
        </div>

        {/* CARD 3: TRANSACTIONS & AVERAGE */}
        <div className="overview-card">
          <div className="overview-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
          </div>

          <div className="overview-label">Transactions</div>

          <ProgressRing
            percentage={Math.min(100, expenses.length * 10)}
            label={expenses.length}
          />

          <div className="overview-value">
            <small>Avg. per Transaction</small>
            <span className="value-main">{formatCurrency(avgExpense)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}