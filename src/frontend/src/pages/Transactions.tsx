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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Filter, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Variant_expense_income } from "../backend";
import AddTransactionModal from "../components/AddTransactionModal";
import {
  useDeleteTransaction,
  useGetAllTransactions,
} from "../hooks/useQueries";
import {
  CATEGORY_ICONS,
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  formatCurrency,
  formatDate,
  getCategoryColor,
} from "../utils/categoryHelpers";

const ALL_CATEGORIES = [
  "All",
  ...EXPENSE_CATEGORIES,
  ...INCOME_CATEGORIES.filter((c) => c !== "Other"),
];

export default function Transactions() {
  const [showAddModal, setShowAddModal] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState("All");
  const { data: transactions = [], isLoading } = useGetAllTransactions();
  const deleteTransaction = useDeleteTransaction();

  const filtered =
    categoryFilter === "All"
      ? transactions
      : transactions.filter((t) => t.category === categoryFilter);

  const sorted = [...filtered].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  );

  async function handleDelete(id: bigint) {
    try {
      await deleteTransaction.mutateAsync(id);
      toast.success("Transaction deleted");
    } catch {
      toast.error("Failed to delete transaction");
    }
  }

  return (
    <div className="space-y-6" data-ocid="transactions.page">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold">Transactions</h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            {transactions.length} transactions total
          </p>
        </div>
        <Button
          onClick={() => setShowAddModal(true)}
          data-ocid="transactions.add_transaction.primary_button"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Transaction
        </Button>
      </div>

      <Card className="bg-card border-border shadow-card">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-3">
            <Filter className="w-4 h-4 text-muted-foreground" />
            <CardTitle className="text-sm font-medium">
              Filter by Category
            </CardTitle>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger
                className="w-44 bg-input border-border ml-auto"
                data-ocid="transactions.filter.select"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-popover border-border">
                {ALL_CATEGORIES.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          {isLoading ? (
            <div className="space-y-2" data-ocid="transactions.loading_state">
              <Skeleton className="h-14" />
              <Skeleton className="h-14" />
              <Skeleton className="h-14" />
              <Skeleton className="h-14" />
              <Skeleton className="h-14" />
              <Skeleton className="h-14" />
              <Skeleton className="h-14" />
              <Skeleton className="h-14" />
            </div>
          ) : sorted.length === 0 ? (
            <div
              className="text-center py-12 text-muted-foreground"
              data-ocid="transactions.empty_state"
            >
              <p className="text-sm">No transactions found</p>
              {categoryFilter !== "All" && (
                <p className="text-xs mt-1">Try changing the category filter</p>
              )}
            </div>
          ) : (
            <div className="divide-y divide-border">
              {sorted.map((tx, i) => (
                <div
                  key={tx.id.toString()}
                  className="flex items-center gap-3 py-3 hover:bg-accent/30 transition-colors px-1"
                  data-ocid={`transactions.item.${i + 1}`}
                >
                  <span className="text-xl w-8 text-center">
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
                  <Badge
                    className={`text-xs hidden sm:flex ${getCategoryColor(tx.category)}`}
                  >
                    {tx.category}
                  </Badge>
                  <span
                    className={`text-sm font-semibold tabular-nums min-w-[90px] text-right ${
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
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="shrink-0 text-muted-foreground hover:text-destructive"
                        data-ocid={`transactions.delete_button.${i + 1}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent
                      className="bg-card border-border"
                      data-ocid="transactions.delete.dialog"
                    >
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete Transaction</AlertDialogTitle>
                        <AlertDialogDescription>
                          Are you sure? This cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel
                          className="border-border"
                          data-ocid="transactions.delete.cancel_button"
                        >
                          Cancel
                        </AlertDialogCancel>
                        <AlertDialogAction
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          onClick={() => handleDelete(tx.id)}
                          data-ocid="transactions.delete.confirm_button"
                        >
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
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
