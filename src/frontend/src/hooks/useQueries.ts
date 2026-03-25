import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Transaction, Variant_expense_income } from "../backend";
import { useActor } from "./useActor";

export function useGetAllTransactions() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["transactions"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllTransactions();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetSummaryStats() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["summaryStats"],
    queryFn: async () => {
      if (!actor) return { totalIncome: 0, totalExpenses: 0, netBalance: 0 };
      return actor.getSummaryStats();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetAllBudgetGoals() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["budgetGoals"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllBudgetGoals();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddTransaction() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (transaction: Transaction) => {
      if (!actor) throw new Error("Actor not available");
      return actor.addTransaction(transaction);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["summaryStats"] });
    },
  });
}

export function useDeleteTransaction() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Actor not available");
      return actor.deleteTransaction(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["summaryStats"] });
    },
  });
}

export function useSetBudgetGoal() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      category,
      limit,
    }: { category: string; limit: number }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.setBudgetGoal(category, limit);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["budgetGoals"] });
    },
  });
}

export function useDeleteBudgetGoal() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (category: string) => {
      if (!actor) throw new Error("Actor not available");
      return actor.deleteBudgetGoal(category);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["budgetGoals"] });
    },
  });
}

export function useGetAIInsights() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async (prompt: string) => {
      if (!actor) throw new Error("Actor not available");
      return actor.getAIInsights(prompt);
    },
  });
}

export function useFilterByCategory(category: string | null) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["transactions", "category", category],
    queryFn: async () => {
      if (!actor) return [];
      if (!category) return actor.getAllTransactions();
      return actor.filterTransactionsByCategory(category);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetCallerUserRole() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["userRole"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCallerUserRole();
    },
    enabled: !!actor && !isFetching,
  });
}

export type { Transaction, Variant_expense_income };
