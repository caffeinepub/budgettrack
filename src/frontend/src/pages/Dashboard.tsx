import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Plus,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Sector,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Variant_expense_income } from "../backend";
import AddTransactionModal from "../components/AddTransactionModal";
import { useGetAllTransactions, useGetSummaryStats } from "../hooks/useQueries";
import {
  CATEGORY_ICONS,
  formatCurrency,
  formatDate,
  getCategoryColor,
} from "../utils/categoryHelpers";

// Muted, professional chart colors (desaturated)
const CHART_COLORS = [
  "oklch(0.55 0.11 255)",
  "oklch(0.60 0.09 200)",
  "oklch(0.62 0.10 50)",
  "oklch(0.58 0.10 280)",
  "oklch(0.60 0.09 162)",
  "oklch(0.58 0.10 22)",
  "oklch(0.68 0.08 80)",
];

const INCOME_COLOR = "oklch(0.60 0.09 162)";
const EXPENSE_COLOR = "oklch(0.58 0.12 22)";

const TOOLTIP_STYLE = {
  background: "oklch(0.19 0.022 250)",
  border: "1px solid oklch(0.28 0.02 250)",
  borderRadius: 8,
  color: "oklch(0.96 0.005 250)",
};

function AreaTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div style={TOOLTIP_STYLE} className="px-3 py-2 text-xs">
      <p className="font-semibold mb-1">{label}</p>
      {payload.map((p: any) => (
        <p key={p.dataKey} style={{ color: p.color }}>
          {p.name}: {formatCurrency(p.value)}
        </p>
      ))}
    </div>
  );
}

function PieTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const entry = payload[0];
  const total = entry.payload.total as number;
  const pct = total > 0 ? ((entry.value / total) * 100).toFixed(1) : "0";
  return (
    <div style={TOOLTIP_STYLE} className="px-3 py-2 text-xs">
      <p className="font-semibold">{entry.name}</p>
      <p>{formatCurrency(entry.value)}</p>
      <p className="text-muted-foreground">{pct}%</p>
    </div>
  );
}

function ActiveShape(props: any) {
  const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill } =
    props;
  return (
    <g>
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={innerRadius}
        outerRadius={outerRadius + 8}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
      />
    </g>
  );
}

export default function Dashboard() {
  const [showAddModal, setShowAddModal] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number | undefined>(undefined);
  const { data: stats, isLoading: statsLoading } = useGetSummaryStats();
  const { data: transactions = [], isLoading: txLoading } =
    useGetAllTransactions();

  const recent = [...transactions]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 10);

  const categoryMap: Record<string, number> = {};
  for (const t of transactions) {
    if (t.transactionType === Variant_expense_income.expense) {
      categoryMap[t.category] = (categoryMap[t.category] ?? 0) + t.amount;
    }
  }
  const totalExpenses = Object.values(categoryMap).reduce((s, v) => s + v, 0);
  const pieData = Object.entries(categoryMap).map(([name, value]) => ({
    name,
    value,
    total: totalExpenses,
  }));

  const monthlyMap: Record<string, { income: number; expenses: number }> = {};
  for (const t of transactions) {
    const month = new Date(t.date).toLocaleDateString("en-US", {
      month: "short",
      year: "2-digit",
    });
    if (!monthlyMap[month]) monthlyMap[month] = { income: 0, expenses: 0 };
    if (t.transactionType === Variant_expense_income.income) {
      monthlyMap[month].income += t.amount;
    } else {
      monthlyMap[month].expenses += t.amount;
    }
  }
  const areaData = Object.entries(monthlyMap)
    .sort((a, b) => new Date(a[0]).getTime() - new Date(b[0]).getTime())
    .slice(-6)
    .map(([name, vals]) => ({ name, ...vals }));

  return (
    <div className="space-y-6" data-ocid="dashboard.page">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            Your financial overview
          </p>
        </div>
        <Button
          onClick={() => setShowAddModal(true)}
          data-ocid="dashboard.add_transaction.primary_button"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Transaction
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {statsLoading ? (
          <>
            <Skeleton className="h-28 rounded-xl" />
            <Skeleton className="h-28 rounded-xl" />
            <Skeleton className="h-28 rounded-xl" />
          </>
        ) : (
          <>
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0 }}
            >
              <Card
                className="bg-card border-border shadow-card"
                data-ocid="dashboard.income.card"
              >
                <CardContent className="pt-5 pb-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
                        Total Income
                      </p>
                      <p className="text-2xl font-display font-bold text-white mt-1">
                        {formatCurrency(stats?.totalIncome ?? 0)}
                      </p>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-income/10 flex items-center justify-center">
                      <TrendingUp className="w-5 h-5 text-income" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
            >
              <Card
                className="bg-card border-border shadow-card"
                data-ocid="dashboard.expenses.card"
              >
                <CardContent className="pt-5 pb-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
                        Total Expenses
                      </p>
                      <p className="text-2xl font-display font-bold text-white mt-1">
                        {formatCurrency(stats?.totalExpenses ?? 0)}
                      </p>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-expense/10 flex items-center justify-center">
                      <TrendingDown className="w-5 h-5 text-expense" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card
                className="bg-card border-border shadow-card"
                data-ocid="dashboard.balance.card"
              >
                <CardContent className="pt-5 pb-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
                        Net Balance
                      </p>
                      <p className="text-2xl font-display font-bold mt-1 text-white">
                        {formatCurrency(stats?.netBalance ?? 0)}
                      </p>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-balance/10 flex items-center justify-center">
                      <Wallet className="w-5 h-5 text-balance" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </>
        )}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Area Chart - Monthly Overview */}
        <Card className="bg-card border-border shadow-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-display">
              Monthly Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            {areaData.length === 0 ? (
              <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">
                No data yet
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart
                  data={areaData}
                  margin={{ top: 4, right: 4, bottom: 0, left: 0 }}
                >
                  <defs>
                    <linearGradient
                      id="incomeGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="5%"
                        stopColor={INCOME_COLOR}
                        stopOpacity={0.25}
                      />
                      <stop
                        offset="95%"
                        stopColor={INCOME_COLOR}
                        stopOpacity={0}
                      />
                    </linearGradient>
                    <linearGradient
                      id="expenseGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="5%"
                        stopColor={EXPENSE_COLOR}
                        stopOpacity={0.25}
                      />
                      <stop
                        offset="95%"
                        stopColor={EXPENSE_COLOR}
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="oklch(0.28 0.02 250)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: "oklch(0.62 0.015 250)", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: "oklch(0.62 0.015 250)", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    width={48}
                  />
                  <Tooltip content={<AreaTooltip />} />
                  <Legend
                    wrapperStyle={{ fontSize: 11, paddingTop: 8 }}
                    formatter={(value) => (
                      <span style={{ color: "oklch(0.78 0.01 250)" }}>
                        {value}
                      </span>
                    )}
                  />
                  <Area
                    type="monotone"
                    dataKey="income"
                    name="Income"
                    stroke={INCOME_COLOR}
                    strokeWidth={2}
                    fill="url(#incomeGradient)"
                    fillOpacity={1}
                    dot={false}
                    activeDot={{ r: 4, strokeWidth: 0 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="expenses"
                    name="Expenses"
                    stroke={EXPENSE_COLOR}
                    strokeWidth={2}
                    fill="url(#expenseGradient)"
                    fillOpacity={1}
                    dot={false}
                    activeDot={{ r: 4, strokeWidth: 0 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Donut Chart - Expense Breakdown */}
        <Card className="bg-card border-border shadow-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-display">
              Expense Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent>
            {pieData.length === 0 ? (
              <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">
                No expense data yet
              </div>
            ) : (
              <div>
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={80}
                      paddingAngle={3}
                      dataKey="value"
                      activeIndex={activeIndex}
                      activeShape={<ActiveShape />}
                      onMouseEnter={(_, index) => setActiveIndex(index)}
                      onMouseLeave={() => setActiveIndex(undefined)}
                    >
                      {pieData.map((entry, index) => (
                        <Cell
                          key={entry.name}
                          fill={CHART_COLORS[index % CHART_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip content={<PieTooltip />} />
                    <text
                      x="50%"
                      y="44%"
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fill="oklch(0.62 0.015 250)"
                      fontSize={10}
                    >
                      Expenses
                    </text>
                    <text
                      x="50%"
                      y="56%"
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fill="oklch(0.96 0.005 250)"
                      fontSize={11}
                      fontWeight={600}
                    >
                      {formatCurrency(totalExpenses)}
                    </text>
                  </PieChart>
                </ResponsiveContainer>
                {/* Custom legend */}
                <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 mt-2">
                  {pieData.map((entry, index) => (
                    <div
                      key={entry.name}
                      className="flex items-center gap-1.5 min-w-0"
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                        style={{
                          background: CHART_COLORS[index % CHART_COLORS.length],
                        }}
                      />
                      <span className="text-xs text-muted-foreground truncate">
                        {entry.name}
                      </span>
                      <span className="text-xs font-medium ml-auto flex-shrink-0">
                        {formatCurrency(entry.value)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Transactions */}
      <Card className="bg-card border-border shadow-card">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-display">
              Recent Transactions
            </CardTitle>
            <Link to="/transactions">
              <Button
                variant="ghost"
                size="sm"
                className="text-xs gap-1 text-muted-foreground"
                data-ocid="dashboard.view_all.link"
              >
                View all <ArrowRight className="w-3 h-3" />
              </Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          {txLoading ? (
            <div
              className="space-y-2"
              data-ocid="dashboard.transactions.loading_state"
            >
              <Skeleton className="h-12" />
              <Skeleton className="h-12" />
              <Skeleton className="h-12" />
              <Skeleton className="h-12" />
              <Skeleton className="h-12" />
            </div>
          ) : recent.length === 0 ? (
            <div
              className="text-center py-8 text-muted-foreground text-sm"
              data-ocid="dashboard.transactions.empty_state"
            >
              No transactions yet. Add your first one!
            </div>
          ) : (
            <div className="space-y-1">
              {recent.map((tx, i) => (
                <div
                  key={tx.id.toString()}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-accent/50 transition-colors"
                  data-ocid={`dashboard.transactions.item.${i + 1}`}
                >
                  <span className="text-lg">
                    {CATEGORY_ICONS[tx.category] ?? "📦"}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      {tx.description}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(tx.date)}
                    </p>
                  </div>
                  <Badge className={`text-xs ${getCategoryColor(tx.category)}`}>
                    {tx.category}
                  </Badge>
                  <span
                    className={`text-sm font-semibold tabular-nums ${
                      tx.transactionType === Variant_expense_income.income
                        ? "text-income"
                        : "text-expense"
                    }`}
                  >
                    {tx.transactionType === Variant_expense_income.income
                      ? "+"
                      : "-"}
                    {formatCurrency(tx.amount)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <AddTransactionModal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
      />
    </div>
  );
}
