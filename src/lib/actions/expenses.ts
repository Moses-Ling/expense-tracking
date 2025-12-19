'use server';

import { revalidatePath } from 'next/cache';
import { expenseRepository } from '@/lib/db/repositories/expense-repository';
import { Expense, SummaryData } from '@/lib/types';

export async function getExpensesAction(): Promise<Expense[]> {
  try {
    return await expenseRepository.findAll();
  } catch (error) {
    console.error('Error fetching expenses:', error);
    throw new Error('Failed to fetch expenses');
  }
}

export async function addExpenseAction(data: Omit<Expense, 'id'>): Promise<Expense> {
  // Basic validation
  if (!data.date || !data.amount || !data.category || !data.description) {
    throw new Error('All fields are required');
  }
  if (data.amount <= 0) {
    throw new Error('Amount must be positive');
  }
  if (!data.description.trim()) {
    throw new Error('Description cannot be empty');
  }

  try {
    const expense = await expenseRepository.create(data);
    revalidatePath('/'); // Invalidate cache for homepage
    return expense;
  } catch (error) {
    console.error('Error adding expense:', error);
    throw new Error('Failed to add expense');
  }
}

export async function updateExpenseAction(id: string, data: Partial<Omit<Expense, 'id'>>): Promise<Expense> {
  // Basic validation
  if (data.amount !== undefined && data.amount <= 0) {
    throw new Error('Amount must be positive');
  }
  if (data.description !== undefined && !data.description.trim()) {
    throw new Error('Description cannot be empty');
  }

  try {
    const expense = await expenseRepository.update(id, data);
    revalidatePath('/');
    return expense;
  } catch (error) {
    console.error('Error updating expense:', error);
    throw new Error('Failed to update expense');
  }
}

export async function deleteExpenseAction(id: string): Promise<void> {
  try {
    await expenseRepository.delete(id);
    revalidatePath('/');
  } catch (error) {
    console.error('Error deleting expense:', error);
    throw new Error('Failed to delete expense');
  }
}

export async function getSummaryDataAction(): Promise<SummaryData> {
  try {
    return await expenseRepository.getSummaryData();
  } catch (error) {
    console.error('Error fetching summary:', error);
    throw new Error('Failed to fetch summary data');
  }
}
