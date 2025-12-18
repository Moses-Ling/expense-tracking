'use client';

import { useState } from 'react';
import { Expense, ExpenseFormData } from '@/lib/types';
import { getExpenses, updateExpense } from '@/lib/storage';
import ExpenseForm from '@/components/ExpenseForm';
import { useRouter } from 'next/navigation';

export default function EditExpensePage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [expense, setExpense] = useState<Expense | null>(null);
  const [loading, setLoading] = useState(true);

  // Load data after component mounts
  const loadData = () => {
    const expenses = getExpenses();
    const foundExpense = expenses.find(e => e.id === params.id);
    if (foundExpense) {
      setExpense(foundExpense);
      setLoading(false);
    } else {
      // Expense not found, redirect to expenses page
      router.push('/expenses');
    }
  };

  // Load data on component mount
  if (loading) {
    loadData();
  }

  const handleUpdateExpense = (expenseData: ExpenseFormData) => {
    if (!expense) return;
    
    try {
      updateExpense({
        ...expense,
        date: expenseData.date,
        amount: parseFloat(expenseData.amount),
        category: expenseData.category,
        description: expenseData.description
      });
      router.push('/expenses');
    } catch (error) {
      console.error('Error updating expense:', error);
    }
  };

  const handleCancel = () => {
    router.push('/expenses');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading expense...</p>
        </div>
      </div>
    );
  }

  if (!expense) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <p className="text-gray-600">Expense not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Edit Expense</h1>
            <p className="text-gray-600">Update expense details</p>
          </div>
        </div>
        
        <div className="mb-8">
          <ExpenseForm 
            initialData={{
              date: expense.date,
              amount: expense.amount.toString(),
              category: expense.category,
              description: expense.description
            }}
            onSubmit={handleUpdateExpense} 
            onCancel={handleCancel} 
          />
        </div>
      </div>
    </div>
  );
}
