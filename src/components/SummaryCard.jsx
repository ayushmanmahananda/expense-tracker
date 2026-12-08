import { ProgressRing } from "./Icons.jsx";
import { formatCurrency } from "../utils/chartMath.js";

export default function SummaryCard({ total, allTimeTotal, expenses, categories }) {
  const budgetCap = 10000;
  const budgetRatio = Math.min(100, Math.round((total / budgetCap) * 100));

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

  return (
    <div className="overview">
      <h2>Your Overview</h2>

      <div className="overview-list">
        <div className="overview-card">
          <div className="overview-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
              <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </svg>
          </div>
          <div className="overview-label">Total<br />Expenses</div>
          <ProgressRing percentage={budgetRatio} label={`${budgetRatio}%`} />
          <div className="overview-value">
            <span className="value-main">{formatCurrency(allTimeTotal)}</span>
            <span className="trend-badge small">All Time</span>
          </div>
        </div>

        <div className="overview-card">
          <div className="overview-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
              <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
              <polyline points="16 7 22 7 22 13" />
            </svg>
          </div>
          <div className="overview-label">Filtered<br />Period</div>
          <ProgressRing percentage={topShare} label={`${topShare}%`} />
          <div className="overview-value">
            <span className="value-main">{formatCurrency(total)}</span>
            <span className="trend-badge small">Top Cat. {topShare}%</span>
          </div>
        </div>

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