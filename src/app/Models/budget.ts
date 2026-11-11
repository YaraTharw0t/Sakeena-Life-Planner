export type ExpenseCategory = 'needs' | 'wants' | 'savings';

export interface ExpenseItem {
    id: string;
    title: string;
    amount: number;
    category: ExpenseCategory;
    date: string;
    monthKey: string; // YYYY-MM
}

// هيكل الميزانية لكل شهر
export interface MonthlyBudgetData {
    totalIncome: number;
    allocatedSavings: number;
    expenses: ExpenseItem[];
}