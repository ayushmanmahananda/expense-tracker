import { buildSmoothRadarPath, formatCurrency } from "../utils/chartMath.js";

export default function ExpenseChart({ expenses, categories, activePeriod }) {
  const totalSpent = expenses.reduce((sum, e) => sum + Number(e.amount), 0);

  const categoryTotals = categories.map((cat) => ({
    name: cat,
    amount: expenses
      .filter((e) => e.category === cat)
      .reduce((sum, e) => sum + Number(e.amount), 0),
  }));

  const maxAmount = Math.max(...categoryTotals.map((c) => c.amount), 1);
  const count = categories.length;

  const radarPoints = categoryTotals.map((cat, i) => {
    const angle = (i * 2 * Math.PI) / count - Math.PI / 2;
    const ratio = cat.amount / maxAmount;
    const radius = cat.amount === 0 ? 22 : 30 + ratio * 82;
    return {
      name: cat.name,
      x: 150 + Math.cos(angle) * radius,
      y: 150 + Math.sin(angle) * radius,
      axisX: 150 + Math.cos(angle) * 124,
      axisY: 150 + Math.sin(angle) * 124,
      labelX: 150 + Math.cos(angle) * 146,
      labelY: 150 + Math.sin(angle) * 144,
    };
  });

  const smoothPath = buildSmoothRadarPath(radarPoints);

  return (
    <section className="card analytics-card">
      <div className="card-header">
        <h2>Expenses by Category</h2>
        <span className="muted">{activePeriod}</span>
      </div>

      <div className="analytics-content">
        <div className="radar-container">
          <div className="radar">
            <svg viewBox="0 0 300 300" className="radar-svg">
              <defs>
                <linearGradient id="radarBlobFill" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="var(--radar-fill-top)" />
                  <stop offset="100%" stopColor="var(--radar-fill-bottom)" />
                </linearGradient>
              </defs>

              {[124, 93, 62, 31].map((r) => (
                <circle key={r} cx="150" cy="150" r={r} className="svg-ring" />
              ))}

              {radarPoints.map((pt) => (
                <line
                  key={`axis-${pt.name}`}
                  x1="150"
                  y1="150"
                  x2={pt.axisX}
                  y2={pt.axisY}
                  className="svg-axis"
                />
              ))}

              <text x="158" y="128" className="radar-tick">{Math.round(maxAmount * 0.25)}</text>
              <text x="158" y="97" className="radar-tick">{Math.round(maxAmount * 0.5)}</text>
              <text x="158" y="66" className="radar-tick">{Math.round(maxAmount * 0.75)}</text>

              <path
                d={smoothPath}
                fill="url(#radarBlobFill)"
                stroke="var(--accent)"
                strokeWidth="2"
                strokeLinejoin="round"
              />

              {radarPoints.map((pt) => (
                <circle key={`dot-${pt.name}`} cx={pt.axisX} cy={pt.axisY} r="3.5" fill="var(--accent)" />
              ))}
            </svg>

            {radarPoints.map((pt) => (
              <span
                key={`lbl-${pt.name}`}
                className="radar-label-dynamic"
                style={{
                  left: `${(pt.labelX / 300) * 100}%`,
                  top: `${(pt.labelY / 300) * 100}%`,
                }}
              >
                {pt.name}
              </span>
            ))}
          </div>
        </div>

        <div className="spending-info">
          <p className="muted">Total Spent ({activePeriod})</p>

          <div className="total-hero-row">
            <h3>{formatCurrency(totalSpent)}</h3>
            <span className="trend-badge">{expenses.length} items</span>
          </div>

          <div className="category-breakdown">
            {categoryTotals.map((cat, idx) => {
              const pct = totalSpent ? Math.round((cat.amount / totalSpent) * 100) : 0;
              return (
                <div className="category-row" key={cat.name}>
                  <div className="category-name">
                    <span className={`dot dot-${idx % 4}`}></span>
                    <span>{cat.name}</span>
                  </div>
                  <span className="category-amt">{formatCurrency(cat.amount)}</span>
                  <span className="category-pct">{pct}%</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}