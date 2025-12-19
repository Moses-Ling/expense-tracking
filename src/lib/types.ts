export interface Expense {
  id: string; // UUID format (from database)
  date: string; // ISO date string
  amount: number;
  category: 'Food' | 'Transportation' | 'Entertainment' | 'Shopping' | 'Bills' | 'Other';
  description: string;
  createdAt?: string; // Optional: for "recently added" features
  updatedAt?: string; // Optional: for "last edited" indicators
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
