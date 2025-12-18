'use client';

import { useState } from 'react';
import { Expense } from '@/lib/types';
import { getExpenses } from '@/lib/storage';
import ExpenseList from '@/components/ExpenseList';

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);

  // Load data after component mounts
  const loadData = () => {
    const loadedExpenses = getExpenses();
    setExpenses(loadedExpenses);
    setLoading(false);
  };

  // Load data on component mount
  if (loading) {
    loadData();
  }

  const handleDeleteExpense = (id: string) => {
    // In a real implementation, this would call the delete function
    setExpenses(prev => prev.filter(expense => expense.id !== id));
  };

  const handleEditExpense = (expense: Expense) => {
    // In a real implementation, this would navigate to edit page
    console.log('Edit expense:', expense);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading expenses...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">All Expenses</h1>
            <p className="text-gray-600">View and manage all your expenses</p>
          </div>
        </div>
        
        <div>
          <ExpenseList 
            expenses={expenses} 
            onEdit={handleEditExpense} 
            onDelete={handleDeleteExpense} 
          />
        </div>
      </div>
    </div>
  );
}
