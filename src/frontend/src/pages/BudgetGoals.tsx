import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Loader2, Plus, Target, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Variant_expense_income } from "../backend";
import {
  useDeleteBudgetGoal,
  useGetAllBudgetGoals,
  useGetAllTransactions,
  useSetBudgetGoal,
} from "../hooks/useQueries";
import { EXPENSE_CATEGORIES, formatCurrency } from "../utils/categoryHelpers";

function getProgressColor(pct: number) {
  if (pct < 70) return "text-income";
  if (pct < 90) return "text-warning";
  return "text-expense";
}

function getProgressBarColor(pct: number) {
  if (pct < 70) return "[&>div]:bg-income";
  if (pct < 90) return "[&>div]:bg-warning";
  return "[&>div]:bg-expense";
}

export default function BudgetGoals() {
  const [category, setCategory] = useState("");
  const [limit, setLimit] = useState("");

  const { data: goals = [], isLoading: goalsLoading } = useGetAllBudgetGoals();
  const { data: transactions = [] } = useGetAllTransactions();
  const setGoal = useSetBudgetGoal();
  const deleteGoal = useDeleteBudgetGoal();

  const now = new Date();
  const monthlySpend: Record<string, number> = {};
  for (const t of transactions) {
    const tDate = new Date(t.date);
    if (
      t.transactionType === Variant_expense_income.expense &&
      tDate.getMonth() === now.getMonth() &&
      tDate.getFullYear() === now.getFullYear()
    ) {
      monthlySpend[t.category] = (monthlySpend[t.category] ?? 0) + t.amount;
    }
  }

  const existingCategories = new Set(goals.map((g) => g.category));
  const availableCategories = EXPENSE_CATEGORIES.filter(
    (c) => !existingCategories.has(c),
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!category || !limit) {
      toast.error("Please fill in all fields");
      return;
    }
    const limitNum = Number.parseFloat(limit);
    if (Number.isNaN(limitNum) || limitNum <= 0) {
      toast.error("Please enter a valid limit");
      return;
    }
    try {
      await setGoal.mutateAsync({ category, limit: limitNum });
      toast.success(`Budget goal set for ${category}`);
      setCategory("");
      setLimit("");
    } catch {
      toast.error("Failed to set budget goal");
    }
  }

  async function handleDelete(cat: string) {
    try {
      await deleteGoal.mutateAsync(cat);
      toast.success("Budget goal removed");
    } catch {
      toast.error("Failed to delete budget goal");
    }
  }

  return (
    <div className="space-y-6" data-ocid="budget_goals.page">
      <div>
        <h1 className="font-display text-2xl font-bold">Budget Goals</h1>
        <p className="text-muted-foreground text-sm mt-0.5">
          Set monthly spending limits by category
        </p>
      </div>

      <Card className="bg-card border-border shadow-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-display flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Set Budget Goal
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleSubmit}
            className="flex flex-col sm:flex-row gap-3"
          >
            <div className="flex-1 space-y-1.5">
              <Label>Category</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger
                  className="bg-input border-border"
                  data-ocid="budget_goals.category.select"
                >
                  <SelectValue placeholder="Select expense category" />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border">
                  {availableCategories.length === 0 ? (
                    <div className="px-3 py-2 text-sm text-muted-foreground">
                      All categories have goals
                    </div>
                  ) : (
                    availableCategories.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1 space-y-1.5">
              <Label htmlFor="limit">Monthly Limit (₹)</Label>
              <Input
                id="limit"
                type="number"
                min="1"
                step="0.01"
                placeholder="e.g. 500"
                value={limit}
                onChange={(e) => setLimit(e.target.value)}
                className="bg-input border-border"
                data-ocid="budget_goals.limit.input"
              />
            </div>
            <div className="flex items-end">
              <Button
                type="submit"
                disabled={setGoal.isPending || availableCategories.length === 0}
                data-ocid="budget_goals.set_goal.submit_button"
              >
                {setGoal.isPending && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                {setGoal.isPending ? "Saving..." : "Set Goal"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-3">
        {goalsLoading ? (
          <>
            <Skeleton
              className="h-24 rounded-xl"
              data-ocid="budget_goals.loading_state"
            />
            <Skeleton className="h-24 rounded-xl" />
            <Skeleton className="h-24 rounded-xl" />
          </>
        ) : goals.length === 0 ? (
          <Card
            className="bg-card border-border"
            data-ocid="budget_goals.empty_state"
          >
            <CardContent className="py-12 text-center">
              <Target className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
              <p className="text-muted-foreground text-sm">
                No budget goals set yet
              </p>
              <p className="text-muted-foreground/60 text-xs mt-1">
                Add your first goal above to start tracking
              </p>
            </CardContent>
          </Card>
        ) : (
          goals.map((goal, i) => {
            const spent = monthlySpend[goal.category] ?? 0;
            const pct =
              goal.limitAmount > 0
                ? Math.min((spent / goal.limitAmount) * 100, 100)
                : 0;
            const pctDisplay =
              goal.limitAmount > 0
                ? ((spent / goal.limitAmount) * 100).toFixed(0)
                : "0";

            return (
              <Card
                key={goal.category}
                className="bg-card border-border shadow-card"
                data-ocid={`budget_goals.item.${i + 1}`}
              >
                <CardContent className="pt-4 pb-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{goal.category}</span>
                      <span
                        className={`text-sm font-semibold ${getProgressColor(Number.parseFloat(pctDisplay))}`}
                      >
                        {pctDisplay}%
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <p className="text-sm font-medium">
                          {formatCurrency(spent)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          of {formatCurrency(goal.limitAmount)}
                        </p>
                      </div>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-muted-foreground hover:text-destructive h-8 w-8"
                            data-ocid={`budget_goals.delete_button.${i + 1}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent
                          className="bg-card border-border"
                          data-ocid="budget_goals.delete.dialog"
                        >
                          <AlertDialogHeader>
                            <AlertDialogTitle>Remove Goal</AlertDialogTitle>
                            <AlertDialogDescription>
                              Remove budget goal for {goal.category}?
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel
                              className="border-border"
                              data-ocid="budget_goals.delete.cancel_button"
                            >
                              Cancel
                            </AlertDialogCancel>
                            <AlertDialogAction
                              className="bg-destructive text-destructive-foreground"
                              onClick={() => handleDelete(goal.category)}
                              data-ocid="budget_goals.delete.confirm_button"
                            >
                              Remove
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                  <Progress
                    value={pct}
                    className={`h-2.5 bg-secondary ${getProgressBarColor(Number.parseFloat(pctDisplay))}`}
                  />
                  {Number.parseFloat(pctDisplay) >= 90 && (
                    <p className="text-xs text-expense mt-2">
                      ⚠️{" "}
                      {Number.parseFloat(pctDisplay) >= 100
                        ? "Budget exceeded!"
                        : "Approaching budget limit"}
                    </p>
                  )}
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
