import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Search, Filter } from 'lucide-react';
import { useExpenseStore, type Category, type PaymentMode } from '@/store/useExpenseStore';
import { formatCurrency, CATEGORY_CONFIG, PAYMENT_MODES } from '@/constants/categories';
import dayjs from 'dayjs';

const categories: Category[] = ['Food', 'Transport', 'Entertainment', 'Shopping', 'Health', 'Rent', 'EMI', 'Groceries', 'Utilities', 'Insurance', 'Education', 'Other'];

const Expenses = () => {
  const { expenses, addExpense, removeExpense } = useExpenseStore();
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState<Category | 'All'>('All');

  const [form, setForm] = useState({
    amount: '',
    category: 'Food' as Category,
    note: '',
    merchant: '',
    date: dayjs().format('YYYY-MM-DD'),
    paymentMode: 'UPI' as PaymentMode,
    isRecurring: false,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.amount || Number(form.amount) <= 0) return;
    addExpense({ ...form, amount: Number(form.amount) });
    setForm({ amount: '', category: 'Food', note: '', merchant: '', date: dayjs().format('YYYY-MM-DD'), paymentMode: 'UPI', isRecurring: false });
    setShowForm(false);
  };

  const filtered = expenses.filter(e => {
    const matchSearch = !search || e.merchant.toLowerCase().includes(search.toLowerCase()) || e.note.toLowerCase().includes(search.toLowerCase());
    const matchCategory = filterCategory === 'All' || e.category === filterCategory;
    return matchSearch && matchCategory;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-heading font-bold">Expenses</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg gradient-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-opacity"
        >
          <Plus className="w-4 h-4" />
          Add Expense
        </button>
      </div>

      {/* Add Form */}
      <AnimatePresence>
        {showForm && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            onSubmit={handleSubmit}
            className="glass-card p-6 space-y-4 overflow-hidden"
          >
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Amount (₹)</label>
                <input
                  type="number"
                  value={form.amount}
                  onChange={e => setForm({ ...form, amount: e.target.value })}
                  placeholder="0"
                  className="w-full bg-secondary text-foreground rounded-lg px-3 py-2.5 text-sm border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                  required
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Category</label>
                <select
                  value={form.category}
                  onChange={e => setForm({ ...form, category: e.target.value as Category })}
                  className="w-full bg-secondary text-foreground rounded-lg px-3 py-2.5 text-sm border border-border focus:border-primary outline-none"
                >
                  {categories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Merchant</label>
                <input
                  type="text"
                  value={form.merchant}
                  onChange={e => setForm({ ...form, merchant: e.target.value })}
                  placeholder="Swiggy, Amazon..."
                  className="w-full bg-secondary text-foreground rounded-lg px-3 py-2.5 text-sm border border-border focus:border-primary outline-none"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Date</label>
                <input
                  type="date"
                  value={form.date}
                  onChange={e => setForm({ ...form, date: e.target.value })}
                  className="w-full bg-secondary text-foreground rounded-lg px-3 py-2.5 text-sm border border-border focus:border-primary outline-none"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Payment Mode</label>
                <select
                  value={form.paymentMode}
                  onChange={e => setForm({ ...form, paymentMode: e.target.value as PaymentMode })}
                  className="w-full bg-secondary text-foreground rounded-lg px-3 py-2.5 text-sm border border-border focus:border-primary outline-none"
                >
                  {PAYMENT_MODES.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
              <div className="col-span-2">
                <label className="text-xs text-muted-foreground mb-1 block">Note</label>
                <input
                  type="text"
                  value={form.note}
                  onChange={e => setForm({ ...form, note: e.target.value })}
                  placeholder="Optional note..."
                  className="w-full bg-secondary text-foreground rounded-lg px-3 py-2.5 text-sm border border-border focus:border-primary outline-none"
                />
              </div>
              <div className="flex items-end">
                <button type="submit" className="w-full py-2.5 rounded-lg gradient-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-opacity">
                  Save
                </button>
              </div>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Search & Filter */}
      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search expenses..."
            className="w-full bg-secondary text-foreground rounded-lg pl-10 pr-3 py-2.5 text-sm border border-border focus:border-primary outline-none"
          />
        </div>
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <select
            value={filterCategory}
            onChange={e => setFilterCategory(e.target.value as Category | 'All')}
            className="bg-secondary text-foreground rounded-lg pl-10 pr-6 py-2.5 text-sm border border-border focus:border-primary outline-none appearance-none"
          >
            <option value="All">All Categories</option>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      {/* Expense List */}
      <div className="glass-card divide-y divide-border">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground text-sm">No expenses found</div>
        ) : (
          filtered.map((expense, i) => {
            const config = CATEGORY_CONFIG[expense.category];
            const Icon = config?.icon;
            return (
              <motion.div
                key={expense.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.03 }}
                className="flex items-center gap-3 p-4 hover:bg-secondary/50 transition-colors"
              >
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                  style={{ backgroundColor: `${config?.color}20` }}
                >
                  {Icon && <Icon className="w-5 h-5" style={{ color: config?.color }} />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{expense.merchant || expense.note || expense.category}</p>
                  <p className="text-xs text-muted-foreground">
                    {expense.category} · {expense.paymentMode} · {dayjs(expense.date).format('DD MMM YYYY')}
                    {expense.isRecurring && <span className="ml-1 text-accent">🔄 Recurring</span>}
                  </p>
                </div>
                <p className="text-sm font-semibold text-destructive shrink-0">-{formatCurrency(expense.amount)}</p>
                <button onClick={() => removeExpense(expense.id)} className="p-2 text-muted-foreground hover:text-destructive transition-colors shrink-0">
                  <Trash2 className="w-4 h-4" />
                </button>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default Expenses;
