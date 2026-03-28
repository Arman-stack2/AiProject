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
  addExpense: (expense: Omit<Expense, 'id'>) => void;
  removeExpense: (id: string) => void;
  updateExpense: (id: string, expense: Partial<Expense>) => void;
  updateBudgetLimit: (category: Category, limit: number) => void;
  setMonthlyIncome: (income: number) => void;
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

const mockExpenses: Expense[] = [
  { id: '1', amount: 450, category: 'Food', note: 'Dinner', merchant: 'Swiggy', date: dayjs().subtract(0, 'day').format('YYYY-MM-DD'), paymentMode: 'UPI', isRecurring: false },
  { id: '2', amount: 2500, category: 'Transport', note: 'Monthly metro pass', merchant: 'DMRC', date: dayjs().subtract(1, 'day').format('YYYY-MM-DD'), paymentMode: 'UPI', isRecurring: true },
  { id: '3', amount: 199, category: 'Entertainment', note: 'Subscription', merchant: 'Netflix', date: dayjs().subtract(2, 'day').format('YYYY-MM-DD'), paymentMode: 'Card', isRecurring: true },
  { id: '4', amount: 3200, category: 'Groceries', note: 'Weekly groceries', merchant: 'BigBasket', date: dayjs().subtract(3, 'day').format('YYYY-MM-DD'), paymentMode: 'UPI', isRecurring: false },
  { id: '5', amount: 15000, category: 'Rent', note: 'March rent', merchant: 'Landlord', date: dayjs().subtract(5, 'day').format('YYYY-MM-DD'), paymentMode: 'NetBanking', isRecurring: true },
  { id: '6', amount: 800, category: 'Health', note: 'Medicines', merchant: 'Apollo', date: dayjs().subtract(6, 'day').format('YYYY-MM-DD'), paymentMode: 'UPI', isRecurring: false },
  { id: '7', amount: 5000, category: 'EMI', note: 'Laptop EMI', merchant: 'HDFC', date: dayjs().subtract(7, 'day').format('YYYY-MM-DD'), paymentMode: 'NetBanking', isRecurring: true },
  { id: '8', amount: 1200, category: 'Shopping', note: 'T-shirt', merchant: 'Myntra', date: dayjs().subtract(8, 'day').format('YYYY-MM-DD'), paymentMode: 'Card', isRecurring: false },
  { id: '9', amount: 350, category: 'Food', note: 'Lunch', merchant: 'Zomato', date: dayjs().subtract(9, 'day').format('YYYY-MM-DD'), paymentMode: 'UPI', isRecurring: false },
  { id: '10', amount: 600, category: 'Transport', note: 'Uber ride', merchant: 'Uber', date: dayjs().subtract(10, 'day').format('YYYY-MM-DD'), paymentMode: 'UPI', isRecurring: false },
];

const calculateSpent = (expenses: Expense[], category: Category): number => {
  const currentMonth = dayjs().format('YYYY-MM');
  return expenses
    .filter(e => e.category === category && e.date.startsWith(currentMonth))
    .reduce((sum, e) => sum + e.amount, 0);
};

const createBudgets = (expenses: Expense[]): BudgetCategory[] => {
  const categories: { name: Category; limit: number }[] = [
    { name: 'Food', limit: 8000 },
    { name: 'Transport', limit: 5000 },
    { name: 'Entertainment', limit: 3000 },
    { name: 'Shopping', limit: 5000 },
    { name: 'Health', limit: 3000 },
    { name: 'Rent', limit: 15000 },
    { name: 'EMI', limit: 10000 },
    { name: 'Groceries', limit: 6000 },
    { name: 'Utilities', limit: 3000 },
  ];
  return categories.map(c => ({
    ...c,
    spent: calculateSpent(expenses, c.name),
    color: CATEGORY_COLORS[c.name],
  }));
};

export const useExpenseStore = create<ExpenseState>((set, get) => ({
  expenses: mockExpenses,
  monthlyIncome: 75000,
  budgets: createBudgets(mockExpenses),
  addExpense: (expense) => {
    const newExpense = { ...expense, id: crypto.randomUUID() };
    set(state => {
      const expenses = [newExpense, ...state.expenses];
      return { expenses, budgets: createBudgets(expenses) };
    });
  },
  removeExpense: (id) => {
    set(state => {
      const expenses = state.expenses.filter(e => e.id !== id);
      return { expenses, budgets: createBudgets(expenses) };
    });
  },
  updateExpense: (id, updates) => {
    set(state => {
      const expenses = state.expenses.map(e => e.id === id ? { ...e, ...updates } : e);
      return { expenses, budgets: createBudgets(expenses) };
    });
  },
  updateBudgetLimit: (category, limit) => {
    set(state => ({
      budgets: state.budgets.map(b => b.name === category ? { ...b, limit } : b),
    }));
  },
  setMonthlyIncome: (income) => set({ monthlyIncome: income }),
}));
