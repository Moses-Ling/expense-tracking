'use client';

import { useState, useEffect } from 'react';
import { Expense, SummaryData, ExpenseFormData } from '../lib/types';
import { getExpenses, getSummaryData, addExpense, updateExpense, deleteExpense } from '../lib/storage';
import { formatCurrency } from '../lib/utils';
import ExpenseForm from '../components/ExpenseForm';
import ExpenseList from '../components/ExpenseList';
import SummaryCards from '../components/SummaryCards';

export default function Home() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [summaryData, setSummaryData] = useState<SummaryData>({
    totalSpending: 0,
    monthlySpending: 0,
    topCategories: []
  });
  const [showForm, setShowForm] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [loading, setLoading] = useState(true);

  // Load data after component mounts
  useEffect(() => {
    // Load expenses and summary data
    const loadedExpenses = getExpenses();
    const summary = getSummaryData();
    
    setExpenses(loadedExpenses);
    setSummaryData(summary);
    setLoading(false);
  }, []);

  const handleAddExpense = (expenseData: ExpenseFormData) => {
    const newExpense = addExpense({
      date: expenseData.date,
      amount: parseFloat(expenseData.amount),
      category: expenseData.category,
      description: expenseData.description
    });
    
    setExpenses(prev => [...prev, newExpense]);
    setSummaryData(getSummaryData());
    setShowForm(false);
  };

  const handleUpdateExpense = (expenseData: ExpenseFormData) => {
    if (!editingExpense) return;
    
    const updatedExpense = updateExpense({
      ...editingExpense,
      date: expenseData.date,
      amount: parseFloat(expenseData.amount),
      category: expenseData.category,
      description: expenseData.description
    });
    
    setExpenses(prev => prev.map(e => e.id === updatedExpense.id ? updatedExpense : e));
    setSummaryData(getSummaryData());
    setEditingExpense(null);
  };

  const handleDeleteExpense = (id: string) => {
    deleteExpense(id);
    setExpenses(prev => prev.filter(expense => expense.id !== id));
    setSummaryData(getSummaryData());
  };

  const handleEditExpense = (expense: Expense) => {
    setEditingExpense(expense);
  };

  const handleCancelEdit = () => {
    setEditingExpense(null);
  };

  const handleExportCSV = () => {
    // In a real app, this would export all expenses
    // For now, we'll just show an alert
    alert('CSV export functionality would be implemented here');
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
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Expense Tracker</h1>
            <p className="text-gray-600">Manage your personal finances</p>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 flex items-center"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd" />
            </svg>
            Add Expense
          </button>
        </div>

        {/* Summary Cards */}
        <SummaryCards summaryData={summaryData} />

        {/* Export Button */}
        <div className="mb-6 flex justify-end">
          <button
            onClick={handleExportCSV}
            className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 flex items-center"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
            Export to CSV
          </button>
        </div>

        {/* Form */}
        {showForm && (
          <div className="mb-8">
            <ExpenseForm 
              onSubmit={handleAddExpense} 
              onCancel={() => setShowForm(false)} 
            />
          </div>
        )}

        {/* Edit Form */}
        {editingExpense && (
          <div className="mb-8">
            <ExpenseForm 
              initialData={{
                date: editingExpense.date,
                amount: editingExpense.amount.toString(),
                category: editingExpense.category,
                description: editingExpense.description
              }}
              onSubmit={handleUpdateExpense} 
              onCancel={handleCancelEdit} 
            />
          </div>
        )}

        {/* Expense List */}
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
