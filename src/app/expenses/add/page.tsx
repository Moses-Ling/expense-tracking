'use client';

import { useState } from 'react';
import { ExpenseFormData } from '@/lib/types';
import { addExpense } from '@/lib/storage';
import ExpenseForm from '@/components/ExpenseForm';
import { useRouter } from 'next/navigation';

export default function AddExpensePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleAddExpense = (expenseData: ExpenseFormData) => {
    setLoading(true);
    try {
      addExpense({
        date: expenseData.date,
        amount: parseFloat(expenseData.amount),
        category: expenseData.category,
        description: expenseData.description
      });
      router.push('/expenses');
    } catch (error) {
      console.error('Error adding expense:', error);
      setLoading(false);
    }
  };

  const handleCancel = () => {
    router.push('/expenses');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Add New Expense</h1>
            <p className="text-gray-600">Record a new expense</p>
          </div>
        </div>
        
        <div className="mb-8">
          <ExpenseForm 
            onSubmit={handleAddExpense} 
            onCancel={handleCancel} 
          />
        </div>
      </div>
    </div>
  );
}
