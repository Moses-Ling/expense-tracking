import { prisma } from '../client';
import { Expense, SummaryData } from '@/lib/types';
import { Prisma } from '@prisma/client';

export class ExpenseRepository {
  // Convert Prisma Expense to App Expense (type mapping)
  private toExpense(dbExpense: any): Expense {
    return {
      id: dbExpense.uuid,
      date: dbExpense.date.toISOString().split('T')[0],
      amount: parseFloat(dbExpense.amount.toString()),
      category: dbExpense.category,
      description: dbExpense.description,
    };
  }

  async findAll(): Promise<Expense[]> {
    const expenses = await prisma.expense.findMany({
      orderBy: { date: 'desc' },
    });
    return expenses.map(this.toExpense);
  }

  async create(data: Omit<Expense, 'id'>): Promise<Expense> {
    const expense = await prisma.expense.create({
      data: {
        date: new Date(data.date),
        amount: new Prisma.Decimal(data.amount),
        category: data.category,
        description: data.description,
      },
    });
    return this.toExpense(expense);
  }

  async update(id: string, data: Partial<Omit<Expense, 'id'>>): Promise<Expense> {
    const expense = await prisma.expense.update({
      where: { uuid: id },
      data: {
        ...(data.date && { date: new Date(data.date) }),
        ...(data.amount !== undefined && { amount: new Prisma.Decimal(data.amount) }),
        ...(data.category && { category: data.category }),
        ...(data.description && { description: data.description }),
      },
    });
    return this.toExpense(expense);
  }

  async delete(id: string): Promise<void> {
    await prisma.expense.delete({
      where: { uuid: id },
    });
  }

  async getSummaryData(): Promise<SummaryData> {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    // Total spending
    const totalResult = await prisma.expense.aggregate({
      _sum: { amount: true },
    });

    // Monthly spending
    const monthlyResult = await prisma.expense.aggregate({
      where: {
        date: { gte: startOfMonth, lte: endOfMonth },
      },
      _sum: { amount: true },
    });

    // Top categories (using raw SQL for efficiency)
    const topCategories = await prisma.$queryRaw<{ category: string; amount: Prisma.Decimal }[]>`
      SELECT category, SUM(amount) as amount
      FROM expenses
      GROUP BY category
      ORDER BY amount DESC
      LIMIT 3
    `;

    return {
      totalSpending: parseFloat(totalResult._sum.amount?.toString() || '0'),
      monthlySpending: parseFloat(monthlyResult._sum.amount?.toString() || '0'),
      topCategories: topCategories.map(c => ({
        category: c.category,
        amount: parseFloat(c.amount.toString()),
      })),
    };
  }
}

export const expenseRepository = new ExpenseRepository();
