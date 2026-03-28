import {
  Utensils, Car, Tv, ShoppingBag, Heart, Home, CreditCard,
  ShoppingCart, Shield, Zap, GraduationCap, MoreHorizontal,
} from 'lucide-react';
import type { Category } from '@/store/useExpenseStore';

export const CATEGORY_CONFIG: Record<Category, { icon: typeof Utensils; color: string; label: string }> = {
  Food: { icon: Utensils, color: 'hsl(var(--chart-food))', label: 'Food & Dining' },
  Transport: { icon: Car, color: 'hsl(var(--chart-transport))', label: 'Transport' },
  Entertainment: { icon: Tv, color: 'hsl(var(--chart-entertainment))', label: 'Entertainment' },
  Shopping: { icon: ShoppingBag, color: 'hsl(var(--chart-shopping))', label: 'Shopping' },
  Health: { icon: Heart, color: 'hsl(var(--chart-health))', label: 'Health' },
  Rent: { icon: Home, color: 'hsl(var(--chart-rent))', label: 'Rent' },
  EMI: { icon: CreditCard, color: 'hsl(var(--chart-emi))', label: 'EMI' },
  Groceries: { icon: ShoppingCart, color: 'hsl(var(--chart-groceries))', label: 'Groceries' },
  Insurance: { icon: Shield, color: 'hsl(var(--chart-transport))', label: 'Insurance' },
  Utilities: { icon: Zap, color: 'hsl(var(--chart-rent))', label: 'Utilities' },
  Education: { icon: GraduationCap, color: 'hsl(var(--chart-entertainment))', label: 'Education' },
  Other: { icon: MoreHorizontal, color: 'hsl(var(--chart-shopping))', label: 'Other' },
};

export const PAYMENT_MODES = ['UPI', 'Cash', 'Card', 'NetBanking'] as const;

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
};
