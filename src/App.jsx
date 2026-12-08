import { useState, useEffect, useMemo } from "react";
import Header from "./components/Header.jsx";
import ExpenseChart from "./components/ExpenseChart.jsx";
import SummaryCard from "./components/SummaryCard.jsx";
import AddExpense from "./components/AddExpense.jsx";
import ExpenseList from "./components/ExpenseList.jsx";

import "./styles/themes.css";
import "./styles/layout.css";
import "./styles/analytics.css";
import "./styles/overview.css";
import "./styles/transactions.css";

const CATEGORIES = ["Food", "Transport", "Shopping", "Bills", "Entertainment", "Other"];
const THEMES = ["dark", "orange", "blue"];

const buildSampleExpenses = (baseTime) => [
  { id: 101, title: "Specialty Coffee & Bagel", amount: 340, category: "Food", paymentMethod: "UPI", date: "7 Dec 2026", createdAt: baseTime - 86400000 * 1 },
  { id: 102, title: "Metro Smart Card Top-up", amount: 500, category: "Transport", paymentMethod: "UPI", date: "6 Dec 2026", createdAt: baseTime - 86400000 * 2 },
  { id: 103, title: "Fiber Broadband Bill", amount: 999, category: "Bills", paymentMethod: "Card", date: "4 Dec 2026", createdAt: baseTime - 86400000 * 4 },
  { id: 104, title: "Running Shoes", amount: 2450, category: "Shopping", paymentMethod: "Card", date: "2 Dec 2026", createdAt: baseTime - 86400000 * 6 },
  { id: 105, title: "IMAX Movie Tickets", amount: 780, category: "Entertainment", paymentMethod: "Card", date: "28 Nov 2026", createdAt: baseTime - 86400000 * 10 },
  { id: 106, title: "Dinner with Friends", amount: 1250, category: "Food", paymentMethod: "UPI", date: "22 Nov 2026", createdAt: baseTime - 86400000 * 16 },
  { id: 107, title: "Pharmacy & Essentials", amount: 420, category: "Other", paymentMethod: "Cash", date: "15 Oct 2026", createdAt: baseTime - 86400000 * 52 },
];

export default function App() {
  const [expenses, setExpenses] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("expenses")) || [];
    } catch {
      return [];
    }
  });

  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem("theme");
    return THEMES.includes(saved) ? saved : "dark";
  });

  const [monthlyBudget, setMonthlyBudget] = useState(() => {
    const saved = Number(localStorage.getItem("monthlyBudget"));
    return saved > 0 ? saved : 10000;
  });

  const [activePeriod, setActivePeriod] = useState("All Time");
  const [referenceNow, setReferenceNow] = useState(() => Date.now());

  useEffect(() => {
    localStorage.setItem("expenses", JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem("monthlyBudget", String(monthlyBudget));
  }, [monthlyBudget]);

  const toggleTheme = () => {
    setTheme((prev) => {
      const nextIndex = (THEMES.indexOf(prev) + 1) % THEMES.length;
      return THEMES[nextIndex];
    });
  };

  const handlePeriodChange = (period) => {
    setReferenceNow(Date.now());
    setActivePeriod(period);
  };

  const addExpense = (expense) => {
    setReferenceNow(Date.now());
    setExpenses((prev) => [...prev, expense]);
  };

  const updateExpense = (id, updatedFields) => {
    setExpenses((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updatedFields } : item))
    );
  };

  const duplicateExpense = (expense) => {
    const now = Date.now();
    setReferenceNow(now);
    setExpenses((prev) => [
      ...prev,
      {
        ...expense,
        id: now,
        date: new Date(now).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        }),
        createdAt: now,
      },
    ]);
  };

  const deleteExpense = (target) => {
    setExpenses((prev) =>
      prev.filter((item) => (target.id ? item.id !== target.id : item !== target))
    );
  };

  const loadSampleData = () => {
    const now = Date.now();
    setReferenceNow(now);
    setExpenses(buildSampleExpenses(now));
    setActivePeriod("All Time");
  };

  const filteredExpenses = useMemo(() => {
    if (activePeriod === "All Time") return expenses;
    const days = activePeriod === "This Month" ? 30 : 90;
    const cutoff = referenceNow - days * 24 * 60 * 60 * 1000;
    return expenses.filter((e) => !e.createdAt || e.createdAt >= cutoff);
  }, [expenses, activePeriod, referenceNow]);

  const filteredTotal = filteredExpenses.reduce((sum, e) => sum + Number(e.amount), 0);
  const allTimeTotal = expenses.reduce((sum, e) => sum + Number(e.amount), 0);

  return (
    <main className="dashboard">
      <Header
        activePeriod={activePeriod}
        onPeriodChange={handlePeriodChange}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <ExpenseChart
        expenses={filteredExpenses}
        categories={CATEGORIES}
        activePeriod={activePeriod}
      />

      <section className="middle-section">
        <SummaryCard
          total={filteredTotal}
          allTimeTotal={allTimeTotal}
          expenses={filteredExpenses}
          categories={CATEGORIES}
          monthlyBudget={monthlyBudget}
          onUpdateBudget={setMonthlyBudget}
        />
        <AddExpense addExpense={addExpense} categories={CATEGORIES} />
      </section>

      <ExpenseList
        expenses={filteredExpenses}
        categories={CATEGORIES}
        deleteExpense={deleteExpense}
        updateExpense={updateExpense}
        duplicateExpense={duplicateExpense}
        onLoadSampleData={loadSampleData}
      />
    </main>
  );
}