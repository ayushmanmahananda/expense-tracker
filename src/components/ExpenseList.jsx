import { useState, useMemo } from "react";
import { CategoryIcon } from "./Icons.jsx";
import { formatCurrency } from "../utils/chartMath.js";

const SORT_OPTIONS = [
  { id: "newest", label: "Newest" },
  { id: "highest", label: "Highest ₹" },
  { id: "lowest", label: "Lowest ₹" },
];

const PAYMENT_METHODS = ["UPI", "Card", "Cash"];

export default function ExpenseList({
  expenses,
  categories,
  deleteExpense,
  updateExpense,
  duplicateExpense,
  onLoadSampleData,
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [showAll, setShowAll] = useState(false);

  // Inline editing state
  const [editingId, setEditingId] = useState(null);
  const [editDraft, setEditDraft] = useState({
    title: "",
    amount: "",
    category: "Food",
    paymentMethod: "UPI",
  });

  const visibleExpenses = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = expenses.filter((item) => {
      const matchesCategory =
        selectedCategory === "All" || item.category === selectedCategory;
      const matchesSearch =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        (item.paymentMethod && item.paymentMethod.toLowerCase().includes(query));
      return matchesCategory && matchesSearch;
    });

    const sorted = [...filtered];
    if (sortBy === "highest") {
      sorted.sort((a, b) => Number(b.amount) - Number(a.amount));
    } else if (sortBy === "lowest") {
      sorted.sort((a, b) => Number(a.amount) - Number(b.amount));
    } else {
      sorted.reverse();
    }

    return sorted;
  }, [expenses, searchQuery, selectedCategory, sortBy]);

  const displayedList = showAll ? visibleExpenses : visibleExpenses.slice(0, 6);
  const hasActiveFilters = searchQuery.trim() !== "" || selectedCategory !== "All";

  const startEditing = (expense) => {
    setEditingId(expense.id);
    setEditDraft({
      title: expense.title,
      amount: String(expense.amount),
      category: expense.category,
      paymentMethod: expense.paymentMethod || "UPI",
    });
  };

  const saveEdit = (e) => {
    e.preventDefault();
    if (!editDraft.title.trim() || !editDraft.amount || Number(editDraft.amount) <= 0) return;

    updateExpense(editingId, {
      title: editDraft.title.trim(),
      amount: Number(editDraft.amount),
      category: editDraft.category,
      paymentMethod: editDraft.paymentMethod,
    });
    setEditingId(null);
  };

  return (
    <section className="recent-section">
      <div className="recent-heading">
        <div className="recent-title-group">
          <h2>Transactions</h2>
          <span className="count-pill">{visibleExpenses.length}</span>
        </div>

        <div className="sort-group" role="group" aria-label="Sort transactions">
          {SORT_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              className={`sort-pill ${sortBy === opt.id ? "active" : ""}`}
              onClick={() => setSortBy(opt.id)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* SEARCH & CATEGORY FILTER BAR */}
      <div className="feed-controls">
        <div className="search-box">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            placeholder="Search by title, category, or payment (UPI, Card, Cash)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              type="button"
              className="clear-search-btn"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
            >
              ×
            </button>
          )}
        </div>

        <div className="filter-pills" role="tablist" aria-label="Filter by category">
          {["All", ...categories].map((cat) => (
            <button
              key={cat}
              type="button"
              className={`filter-chip ${selectedCategory === cat ? "active" : ""}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* EXPENSE ROWS */}
      <div className="expense-list">
        {displayedList.map((expense) => {
          const isEditing = editingId === expense.id;

          if (isEditing) {
            return (
              <form className="expense-item editing" key={expense.id} onSubmit={saveEdit}>
                <div className="edit-grid">
                  <input
                    type="text"
                    className="edit-input"
                    value={editDraft.title}
                    onChange={(e) => setEditDraft({ ...editDraft, title: e.target.value })}
                    placeholder="Title"
                    required
                  />
                  <input
                    type="number"
                    className="edit-input amount"
                    min="0.01"
                    step="0.01"
                    value={editDraft.amount}
                    onChange={(e) => setEditDraft({ ...editDraft, amount: e.target.value })}
                    placeholder="Amount"
                    required
                  />
                  <select
                    className="edit-select"
                    value={editDraft.category}
                    onChange={(e) => setEditDraft({ ...editDraft, category: e.target.value })}
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                  <select
                    className="edit-select"
                    value={editDraft.paymentMethod}
                    onChange={(e) => setEditDraft({ ...editDraft, paymentMethod: e.target.value })}
                  >
                    {PAYMENT_METHODS.map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>

                <div className="edit-actions">
                  <button type="submit" className="save-edit-btn">Save</button>
                  <button type="button" className="cancel-edit-btn" onClick={() => setEditingId(null)}>
                    Cancel
                  </button>
                </div>
              </form>
            );
          }

          return (
            <div
              className="expense-item"
              key={expense.id || `${expense.title}-${expense.date}`}
            >
              <div className="expense-icon">
                <CategoryIcon category={expense.category} />
              </div>

              <div className="expense-details" onClick={() => startEditing(expense)} title="Click to edit">
                <div className="expense-title-line">
                  <h3>{expense.title}</h3>
                  <span className="payment-badge">{expense.paymentMethod || "UPI"}</span>
                </div>
                <p>{expense.category}</p>
              </div>

              <div className="expense-right">
                <div className="expense-amount" onClick={() => startEditing(expense)} title="Click to edit">
                  <h3>{formatCurrency(expense.amount)}</h3>
                  <p>{expense.date}</p>
                </div>

                <div className="row-actions">
                  <button
                    type="button"
                    className="row-action-btn"
                    onClick={() => duplicateExpense(expense)}
                    title="Log again today"
                    aria-label={`Log ${expense.title} again`}
                  >
                    ↻
                  </button>
                  <button
                    type="button"
                    className="row-action-btn"
                    onClick={() => startEditing(expense)}
                    title="Edit expense"
                    aria-label={`Edit ${expense.title}`}
                  >
                    ✎
                  </button>
                  <button
                    type="button"
                    className="delete-btn"
                    onClick={() => deleteExpense(expense)}
                    title="Delete expense"
                    aria-label={`Delete ${expense.title}`}
                  >
                    ×
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {/* EMPTY STATES */}
        {visibleExpenses.length === 0 && (
          <div className="empty-state-card">
            {expenses.length === 0 ? (
              <>
                <p>No expenses recorded yet.</p>
                <span>Add your first expense above or load sample data to preview the dashboard.</span>
                <button type="button" className="sample-data-btn" onClick={onLoadSampleData}>
                  Load Sample Data
                </button>
              </>
            ) : (
              <>
                <p>No matching expenses found.</p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    className="sample-data-btn"
                    onClick={() => {
                      setSearchQuery("");
                      setSelectedCategory("All");
                    }}
                  >
                    Reset Filters
                  </button>
                )}
              </>
            )}
          </div>
        )}
      </div>

      {visibleExpenses.length > 6 && (
        <div className="show-more-row">
          <button
            type="button"
            className="view-all-btn"
            onClick={() => setShowAll((prev) => !prev)}
          >
            {showAll ? "Show Less ↑" : `Show All (${visibleExpenses.length}) →`}
          </button>
        </div>
      )}
    </section>
  );
}