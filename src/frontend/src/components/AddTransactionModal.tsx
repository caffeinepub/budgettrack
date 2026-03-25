import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Variant_expense_income } from "../backend";
import { useAddTransaction } from "../hooks/useQueries";
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
} from "../utils/categoryHelpers";

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function AddTransactionModal({ open, onClose }: Props) {
  const [type, setType] = useState<Variant_expense_income>(
    Variant_expense_income.expense,
  );
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));

  const addTransaction = useAddTransaction();
  const categories =
    type === Variant_expense_income.expense
      ? EXPENSE_CATEGORIES
      : INCOME_CATEGORIES;

  function handleTypeChange(newType: Variant_expense_income) {
    setType(newType);
    setCategory("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!amount || !category || !description || !date) {
      toast.error("Please fill in all fields");
      return;
    }
    const amountNum = Number.parseFloat(amount);
    if (Number.isNaN(amountNum) || amountNum <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }
    try {
      await addTransaction.mutateAsync({
        id: BigInt(0),
        transactionType: type,
        amount: amountNum,
        category,
        description,
        date: new Date(date).toISOString(),
      });
      toast.success("Transaction added");
      setAmount("");
      setCategory("");
      setDescription("");
      setDate(new Date().toISOString().slice(0, 10));
      onClose();
    } catch {
      toast.error("Failed to add transaction");
    }
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        className="bg-card border-border max-w-md"
        data-ocid="add_transaction.dialog"
      >
        <DialogHeader>
          <DialogTitle className="font-display text-xl">
            Add Transaction
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Type toggle */}
          <div className="flex rounded-lg overflow-hidden border border-border">
            <button
              type="button"
              className={`flex-1 py-2 text-sm font-medium transition-colors ${
                type === Variant_expense_income.expense
                  ? "bg-expense/20 text-expense"
                  : "text-muted-foreground hover:bg-accent"
              }`}
              onClick={() => handleTypeChange(Variant_expense_income.expense)}
              data-ocid="add_transaction.toggle"
            >
              Expense
            </button>
            <button
              type="button"
              className={`flex-1 py-2 text-sm font-medium transition-colors ${
                type === Variant_expense_income.income
                  ? "bg-income/20 text-income"
                  : "text-muted-foreground hover:bg-accent"
              }`}
              onClick={() => handleTypeChange(Variant_expense_income.income)}
            >
              Income
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="amount">Amount</Label>
              <Input
                id="amount"
                type="number"
                min="0.01"
                step="0.01"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="bg-input border-border"
                data-ocid="add_transaction.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="date">Date</Label>
              <Input
                id="date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="bg-input border-border"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Category</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger
                className="bg-input border-border"
                data-ocid="add_transaction.select"
              >
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent className="bg-popover border-border">
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="description">Description</Label>
            <Input
              id="description"
              placeholder="e.g. Monthly rent, Netflix subscription"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="bg-input border-border"
              data-ocid="add_transaction.textarea"
            />
          </div>

          <div className="flex gap-2 pt-1">
            <Button
              type="button"
              variant="outline"
              className="flex-1 border-border"
              onClick={onClose}
              data-ocid="add_transaction.cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1"
              disabled={addTransaction.isPending}
              data-ocid="add_transaction.submit_button"
            >
              {addTransaction.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              {addTransaction.isPending ? "Adding..." : "Add Transaction"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
