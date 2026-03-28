import { motion } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { useExpenseStore } from '@/store/useExpenseStore';
import { formatCurrency, CATEGORY_CONFIG } from '@/constants/categories';
import DonutChart from '@/components/charts/DonutChart';
import SpendingTrendChart from '@/components/charts/SpendingTrendChart';
import dayjs from 'dayjs';

const weeklyData = [
  { day: 'Mon', amount: 1200 },
  { day: 'Tue', amount: 800 },
  { day: 'Wed', amount: 3500 },
  { day: 'Thu', amount: 600 },
  { day: 'Fri', amount: 2200 },
  { day: 'Sat', amount: 4500 },
  { day: 'Sun', amount: 1800 },
];

const Analytics = () => {
  const { expenses, budgets, monthlyIncome } = useExpenseStore();

  const currentMonth = dayjs().format('YYYY-MM');
  const monthlyExpenses = expenses.filter(e => e.date.startsWith(currentMonth));
  const totalSpent = monthlyExpenses.reduce((s, e) => s + e.amount, 0);

  const categoryData = budgets
    .filter(b => b.spent > 0)
    .sort((a, b) => b.spent - a.spent)
    .map(b => ({
      name: b.name,
      value: b.spent,
      color: CATEGORY_CONFIG[b.name]?.color || 'hsl(var(--muted))',
    }));

  const topMerchants = Object.entries(
    monthlyExpenses.reduce((acc, e) => {
      const key = e.merchant || 'Unknown';
      acc[key] = (acc[key] || 0) + e.amount;
      return acc;
    }, {} as Record<string, number>)
  )
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-bold">Analytics</h1>
        <p className="text-sm text-muted-foreground">Detailed insights into your spending patterns</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6">
          <h2 className="text-sm font-semibold mb-4">Weekly Spending Trend</h2>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(228 14% 16%)" vertical={false} />
              <XAxis dataKey="day" tick={{ fill: 'hsl(215 15% 55%)', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'hsl(215 15% 55%)', fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={v => `₹${v / 1000}k`} />
              <Tooltip
                formatter={(value: number) => formatCurrency(value)}
                contentStyle={{ backgroundColor: 'hsl(228 18% 12%)', border: '1px solid hsl(228 14% 20%)', borderRadius: '8px', color: 'hsl(210 20% 95%)', fontSize: '12px' }}
              />
              <Line type="monotone" dataKey="amount" stroke="hsl(160 100% 39%)" strokeWidth={2} dot={{ fill: 'hsl(160 100% 39%)', r: 4 }} activeDot={{ r: 6, strokeWidth: 0 }} />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card p-6">
          <h2 className="text-sm font-semibold mb-4">Category Split</h2>
          <DonutChart data={categoryData} centerLabel="Categories" centerValue={`${categoryData.length}`} />
        </motion.div>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card p-6">
        <h2 className="text-sm font-semibold mb-4">Income vs Expenses (6 Months)</h2>
        <SpendingTrendChart />
      </motion.div>

      <div className="grid lg:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card p-6">
          <h2 className="text-sm font-semibold mb-4">Top Merchants</h2>
          <div className="space-y-3">
            {topMerchants.map(([merchant, amount], i) => (
              <div key={merchant} className="flex items-center justify-between py-2">
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-secondary flex items-center justify-center text-xs font-bold text-muted-foreground">{i + 1}</span>
                  <span className="text-sm">{merchant}</span>
                </div>
                <span className="text-sm font-semibold">{formatCurrency(amount)}</span>
              </div>
            ))}
            {topMerchants.length === 0 && <p className="text-sm text-muted-foreground">No data yet</p>}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="glass-card p-6">
          <h2 className="text-sm font-semibold mb-4">Monthly Summary</h2>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Income</span>
              <span className="text-sm font-semibold text-primary">{formatCurrency(monthlyIncome)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Expenses</span>
              <span className="text-sm font-semibold text-destructive">{formatCurrency(totalSpent)}</span>
            </div>
            <div className="h-px bg-border" />
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Net Savings</span>
              <span className={`text-sm font-bold ${monthlyIncome - totalSpent >= 0 ? 'text-primary' : 'text-destructive'}`}>
                {formatCurrency(monthlyIncome - totalSpent)}
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Analytics;
