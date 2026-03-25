import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { Variant_expense_income } from "../backend";
import { useActor } from "./useActor";
import { useGetAllTransactions } from "./useQueries";

const SEED_TRANSACTIONS = [
  {
    transactionType: Variant_expense_income.income,
    amount: 85000,
    category: "Salary",
    description: "Monthly salary - Shrawan",
    date: "2026-03-01",
  },
  {
    transactionType: Variant_expense_income.income,
    amount: 15000,
    category: "Freelance",
    description: "Website design project",
    date: "2026-03-05",
  },
  {
    transactionType: Variant_expense_income.expense,
    amount: 18000,
    category: "Housing",
    description: "Room rent - Kathmandu",
    date: "2026-03-02",
  },
  {
    transactionType: Variant_expense_income.expense,
    amount: 4500,
    category: "Food",
    description: "Groceries from Bhatbhateni",
    date: "2026-03-06",
  },
  {
    transactionType: Variant_expense_income.expense,
    amount: 2200,
    category: "Transport",
    description: "Micro/bus pass & taxi",
    date: "2026-03-08",
  },
  {
    transactionType: Variant_expense_income.expense,
    amount: 3800,
    category: "Food",
    description: "Restaurant meals & snacks",
    date: "2026-03-10",
  },
  {
    transactionType: Variant_expense_income.expense,
    amount: 6500,
    category: "Shopping",
    description: "Clothes from New Road",
    date: "2026-03-12",
  },
  {
    transactionType: Variant_expense_income.expense,
    amount: 1500,
    category: "Entertainment",
    description: "Movie & QFX tickets",
    date: "2026-03-14",
  },
  {
    transactionType: Variant_expense_income.expense,
    amount: 2800,
    category: "Health",
    description: "Pharmacy & clinic visit",
    date: "2026-03-16",
  },
  {
    transactionType: Variant_expense_income.income,
    amount: 5000,
    category: "Investment",
    description: "Dividend from NEPSE stocks",
    date: "2026-03-18",
  },
  {
    transactionType: Variant_expense_income.expense,
    amount: 3200,
    category: "Food",
    description: "Dashain celebration food",
    date: "2026-03-20",
  },
  {
    transactionType: Variant_expense_income.expense,
    amount: 1200,
    category: "Transport",
    description: "Fuel for motorbike",
    date: "2026-03-22",
  },
];

export function useSeedTransactions() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  const { data: transactions, isLoading } = useGetAllTransactions();
  const seeded = useRef(false);

  useEffect(() => {
    if (!actor || isLoading || seeded.current) return;
    if (transactions && transactions.length > 0) {
      seeded.current = true;
      return;
    }
    seeded.current = true;

    async function seed() {
      for (const tx of SEED_TRANSACTIONS) {
        await actor!.addTransaction({
          id: BigInt(0),
          ...tx,
        });
      }
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["summaryStats"] });
    }

    seed();
  }, [actor, isLoading, transactions, queryClient]);
}
