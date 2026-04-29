import { create } from 'zustand';
import dayjs from 'dayjs';

export type PaymentMode = 'UPI' | 'Cash' | 'Card' | 'NetBanking';

export type Category =
  | 'Food'
  | 'Transport'
  | 'Entertainment'
  | 'Shopping'
  | 'Health'
  | 'Rent'
  | 'EMI'
  | 'Groceries'
  | 'Insurance'
  | 'Utilities'
  | 'Education'
  | 'Other';

export interface Expense {
  id: string;
  amount: number;
  category: Category;
  note: string;
  merchant: string;
  date: string;
  paymentMode: PaymentMode;
  isRecurring: boolean;
}

export interface BudgetCategory {
  name: Category;
  limit: number;
  spent: number;
  color: string;
}

interface ExpenseState {
  expenses: Expense[];
  monthlyIncome: number;
  budgets: BudgetCategory[];
  fetchData: () => Promise<void>;
  addExpense: (expense: Omit<Expense, 'id'>) => Promise<void>;
  removeExpense: (id: string) => Promise<void>;
  updateExpense: (id: string, expense: Partial<Expense>) => Promise<void>;
  updateBudgetLimit: (category: Category, limit: number) => Promise<void>;
  setMonthlyIncome: (income: number) => Promise<void>;
}

const CATEGORY_COLORS: Record<Category, string> = {
  Food: 'var(--chart-food)',
  Transport: 'var(--chart-transport)',
  Entertainment: 'var(--chart-entertainment)',
  Shopping: 'var(--chart-shopping)',
  Health: 'var(--chart-health)',
  Rent: 'var(--chart-rent)',
  EMI: 'var(--chart-emi)',
  Groceries: 'var(--chart-groceries)',
  Insurance: 'var(--chart-transport)',
  Utilities: 'var(--chart-rent)',
  Education: 'var(--chart-entertainment)',
  Other: 'var(--chart-shopping)',
};

const calculateSpent = (expenses: Expense[], category: Category): number => {
  const currentMonth = dayjs().format('YYYY-MM');
  return expenses
    .filter(e => e.category === category && e.date.startsWith(currentMonth))
    .reduce((sum, e) => sum + e.amount, 0);
};

const createBudgets = (expenses: Expense[], limits: Record<string, number>): BudgetCategory[] => {
  const categories: Category[] = [
    'Food', 'Transport', 'Entertainment', 'Shopping', 'Health', 'Rent', 'EMI', 'Groceries', 'Utilities'
  ];
  return categories.map(c => ({
    name: c,
    limit: limits[c] || 0,
    spent: calculateSpent(expenses, c),
    color: CATEGORY_COLORS[c],
  }));
};

const API_URL = import.meta.env.VITE_API_URL || '/api';

export const useExpenseStore = create<ExpenseState>((set, get) => ({
  expenses: [],
  monthlyIncome: 0,
  budgets: [],
  
  fetchData: async () => {
    try {
      const res = await fetch(`${API_URL}/data`);
      const data = await res.json();
      set({ 
        expenses: data.expenses, 
        monthlyIncome: data.monthlyIncome,
        budgets: createBudgets(data.expenses, data.budgetLimits) 
      });
    } catch (error) {
      console.error("Failed to fetch data:", error);
    }
  },

  addExpense: async (expense) => {
    try {
      const res = await fetch(`${API_URL}/expenses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(expense)
      });
      const newExpense = await res.json();
      set(state => {
        const expenses = [newExpense, ...state.expenses];
        const limits = state.budgets.reduce((acc, b) => ({...acc, [b.name]: b.limit}), {});
        return { expenses, budgets: createBudgets(expenses, limits) };
      });
    } catch (error) {
      console.error("Failed to add expense:", error);
    }
  },

  removeExpense: async (id) => {
    try {
      await fetch(`${API_URL}/expenses/${id}`, { method: 'DELETE' });
      set(state => {
        const expenses = state.expenses.filter(e => e.id !== id);
        const limits = state.budgets.reduce((acc, b) => ({...acc, [b.name]: b.limit}), {});
        return { expenses, budgets: createBudgets(expenses, limits) };
      });
    } catch (error) {
      console.error("Failed to remove expense:", error);
    }
  },

  updateExpense: async (id, updates) => {
    try {
      await fetch(`${API_URL}/expenses/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });
      set(state => {
        const expenses = state.expenses.map(e => e.id === id ? { ...e, ...updates } : e);
        const limits = state.budgets.reduce((acc, b) => ({...acc, [b.name]: b.limit}), {});
        return { expenses, budgets: createBudgets(expenses, limits) };
      });
    } catch (error) {
      console.error("Failed to update expense:", error);
    }
  },

  updateBudgetLimit: async (category, limit) => {
    try {
      await fetch(`${API_URL}/budget/${category}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ limit })
      });
      set(state => ({
        budgets: state.budgets.map(b => b.name === category ? { ...b, limit } : b),
      }));
    } catch (error) {
      console.error("Failed to update budget limit:", error);
    }
  },

  setMonthlyIncome: async (income) => {
    try {
      await fetch(`${API_URL}/income`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ income })
      });
      set({ monthlyIncome: income });
    } catch (error) {
      console.error("Failed to update income:", error);
    }
  },
}));
