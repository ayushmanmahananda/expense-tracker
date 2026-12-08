import { useState, useRef, useEffect } from "react";
import { CategoryIcon } from "./Icons.jsx";

const PAYMENT_METHODS = ["UPI", "Card", "Cash"];

export default function AddExpense({ addExpense, categories }) {
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState(categories[0]);
  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const close = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    const onKey = (e) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !amount || Number(amount) <= 0) return;

    addExpense({
      id: Date.now(),
      title: title.trim(),
      amount: Number(amount),
      category,
      paymentMethod,
      date: new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
      createdAt: Date.now(),
    });

    setTitle("");
    setAmount("");
    setCategory(categories[0]);
    setPaymentMethod("UPI");
  };

  return (
    <div className="card form-card">
      <div className="card-header">
        <h2>Add Expense</h2>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="input-group">
          <span className="input-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <line x1="8" y1="6" x2="21" y2="6" />
              <line x1="8" y1="12" x2="21" y2="12" />
              <line x1="8" y1="18" x2="21" y2="18" />
              <line x1="3" y1="6" x2="3.01" y2="6" />
              <line x1="3" y1="12" x2="3.01" y2="12" />
              <line x1="3" y1="18" x2="3.01" y2="18" />
            </svg>
          </span>
          <input
            type="text"
            placeholder="Expense title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        <div className="input-group">
          <span className="input-icon currency-symbol">₹</span>
          <input
            type="number"
            placeholder="Amount"
            min="0.01"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />
        </div>

        <div className="custom-dropdown" ref={dropdownRef}>
          <button
            type="button"
            className={`dropdown-trigger ${isOpen ? "open" : ""}`}
            onClick={() => setIsOpen((prev) => !prev)}
            aria-haspopup="listbox"
            aria-expanded={isOpen}
          >
            <span className="dropdown-trigger-left">
              <span className="dropdown-cat-icon">
                <CategoryIcon category={category} />
              </span>
              <span>{category}</span>
            </span>

            <svg
              className={`dropdown-arrow ${isOpen ? "rotated" : ""}`}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>

          {isOpen && (
            <ul className="dropdown-menu" role="listbox">
              {categories.map((cat) => {
                const selected = cat === category;
                return (
                  <li
                    key={cat}
                    role="option"
                    aria-selected={selected}
                    className={`dropdown-option ${selected ? "selected" : ""}`}
                    onClick={() => {
                      setCategory(cat);
                      setIsOpen(false);
                    }}
                  >
                    <span className="option-left">
                      <span className="option-icon">
                        <CategoryIcon category={cat} />
                      </span>
                      <span>{cat}</span>
                    </span>
                    {selected && (
                      <svg className="option-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* PAYMENT METHOD SELECTOR */}
        <div className="payment-selector" role="group" aria-label="Payment method">
          {PAYMENT_METHODS.map((method) => (
            <button
              key={method}
              type="button"
              className={`payment-pill ${paymentMethod === method ? "active" : ""}`}
              onClick={() => setPaymentMethod(method)}
            >
              {method}
            </button>
          ))}
        </div>

        <button type="submit" className="add-button">
          <span>Add Expense</span>
          <span className="plus-sign">+</span>
        </button>
      </form>
    </div>
  );
}