import { Variant_expense_income } from "../backend";

export const EXPENSE_CATEGORIES = [
  "Food",
  "Housing",
  "Transport",
  "Entertainment",
  "Health",
  "Shopping",
  "Other",
];

export const INCOME_CATEGORIES = ["Salary", "Freelance", "Investment", "Other"];

export function getCategoriesForType(type: Variant_expense_income): string[] {
  return type === Variant_expense_income.expense
    ? EXPENSE_CATEGORIES
    : INCOME_CATEGORIES;
}

export const CATEGORY_ICONS: Record<string, string> = {
  Food: "🍽️",
  Housing: "🏠",
  Transport: "🚗",
  Entertainment: "🎬",
  Health: "💊",
  Shopping: "🛍️",
  Salary: "💼",
  Freelance: "💻",
  Investment: "📈",
  Other: "📦",
};

export function formatCurrency(amount: number): string {
  return `NRS ${new Intl.NumberFormat("en-NP", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount)}`;
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function getCategoryColor(category: string): string {
  const colors: Record<string, string> = {
    Food: "bg-orange-400/15 text-orange-300/80",
    Housing: "bg-blue-400/15 text-blue-300/80",
    Transport: "bg-sky-400/15 text-sky-300/80",
    Entertainment: "bg-violet-400/15 text-violet-300/80",
    Health: "bg-red-400/15 text-red-300/80",
    Shopping: "bg-pink-400/15 text-pink-300/80",
    Salary: "bg-emerald-400/15 text-emerald-300/80",
    Freelance: "bg-teal-400/15 text-teal-300/80",
    Investment: "bg-indigo-400/15 text-indigo-300/80",
    Other: "bg-slate-400/15 text-slate-300/80",
  };
  return colors[category] ?? "bg-slate-400/15 text-slate-300/80";
}

export function buildAIPrompt(
  transactions: Array<{
    id: bigint;
    transactionType: Variant_expense_income;
    date: string;
    description: string;
    category: string;
    amount: number;
  }>,
  goals: Array<{ category: string; limitAmount: number }>,
  userQuestion: string,
): string {
  const income = transactions
    .filter((t) => t.transactionType === Variant_expense_income.income)
    .reduce((s, t) => s + t.amount, 0);
  const expenses = transactions
    .filter((t) => t.transactionType === Variant_expense_income.expense)
    .reduce((s, t) => s + t.amount, 0);

  const categoryTotals: Record<string, number> = {};
  for (const t of transactions) {
    if (t.transactionType === Variant_expense_income.expense) {
      categoryTotals[t.category] = (categoryTotals[t.category] ?? 0) + t.amount;
    }
  }

  const categorySummary = Object.entries(categoryTotals)
    .map(([cat, amt]) => `  - ${cat}: NRS ${amt.toFixed(2)}`)
    .join("\n");

  const goalsSummary = goals
    .map((g) => {
      const spent = categoryTotals[g.category] ?? 0;
      const pct =
        g.limitAmount > 0 ? ((spent / g.limitAmount) * 100).toFixed(0) : "0";
      return `  - ${g.category}: NRS ${spent.toFixed(2)} of NRS ${g.limitAmount.toFixed(2)} (${pct}%)`;
    })
    .join("\n");

  return `FINANCIAL CONTEXT (currency: Nepali Rupees / NRS):
Total Transactions: ${transactions.length}
Total Income: NRS ${income.toFixed(2)}
Total Expenses: NRS ${expenses.toFixed(2)}
Net Balance: NRS ${(income - expenses).toFixed(2)}

Expense Breakdown by Category:
${categorySummary || "  (no expenses yet)"}

Budget Goals Progress:
${goalsSummary || "  (no goals set)"}

USER QUESTION: ${userQuestion}`;
}
