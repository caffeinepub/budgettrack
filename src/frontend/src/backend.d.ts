import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface http_request_result {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface BudgetGoal {
    limitAmount: number;
    category: string;
}
export interface TransformationOutput {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface SummaryStats {
    totalIncome: number;
    totalExpenses: number;
    netBalance: number;
}
export interface TransformationInput {
    context: Uint8Array;
    response: http_request_result;
}
export interface http_header {
    value: string;
    name: string;
}
export interface Transaction {
    id: bigint;
    transactionType: Variant_expense_income;
    date: string;
    description: string;
    category: string;
    amount: number;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export enum Variant_expense_income {
    expense = "expense",
    income = "income"
}
export interface backendInterface {
    addTransaction(transaction: Transaction): Promise<bigint>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    deleteBudgetGoal(category: string): Promise<void>;
    deleteTransaction(transactionId: bigint): Promise<void>;
    filterTransactionsByCategory(category: string): Promise<Array<Transaction>>;
    getAIInsights(prompt: string): Promise<string>;
    getAllBudgetGoals(): Promise<Array<BudgetGoal>>;
    getAllTransactions(): Promise<Array<Transaction>>;
    getAllUserIds(): Promise<Array<Principal>>;
    getCallerUserRole(): Promise<UserRole>;
    getSummaryStats(): Promise<SummaryStats>;
    getTransaction(transactionId: bigint): Promise<Transaction>;
    isCallerAdmin(): Promise<boolean>;
    setBudgetGoal(category: string, limitAmount: number): Promise<void>;
    transform(input: TransformationInput): Promise<TransformationOutput>;
}
