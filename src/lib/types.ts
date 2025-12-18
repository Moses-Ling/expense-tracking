export interface Expense {
  id: string;
  date: string; // ISO date string
  amount: number;
  category: 'Food' | 'Transportation' | 'Entertainment' | 'Shopping' | 'Bills' | 'Other';
  description: string;
}

export interface ExpenseFormData {
  date: string;
  amount: string;
  category: 'Food' | 'Transportation' | 'Entertainment' | 'Shopping' | 'Bills' | 'Other';
  description: string;
}

export interface SummaryData {
  totalSpending: number;
  monthlySpending: number;
  topCategories: { category: string; amount: number }[];
}
