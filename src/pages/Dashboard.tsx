import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, PiggyBank, AlertTriangle, Plus, ArrowUpRight } from 'lucide-react';
import { useExpenseStore } from '@/store/useExpenseStore';
import { formatCurrency, CATEGORY_CONFIG } from '@/constants/categories';
import DonutChart from '@/components/charts/DonutChart';
import SpendingTrendChart from '@/components/charts/SpendingTrendChart';
import FloatingScene from '@/components/3d/FloatingScene';
import Card3D from '@/components/3d/Card3D';
import dayjs from 'dayjs';
import { useNavigate } from 'react-router-dom';

const fadeUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
};

const Dashboard = () => {
  const { expenses, monthlyIncome, budgets } = useExpenseStore();
  const navigate = useNavigate();

  const currentMonth = dayjs().format('YYYY-MM');
  const monthlyExpenses = expenses.filter(e => e.date.startsWith(currentMonth));
  const totalSpent = monthlyExpenses.reduce((s, e) => s + e.amount, 0);
  const savingsRate = Math.round(((monthlyIncome - totalSpent) / monthlyIncome) * 100);
  const healthScore = Math.max(0, Math.min(100, Math.round(savingsRate * 1.2 + 20)));

  const overBudget = budgets.filter(b => b.spent > b.limit);

  const categoryData = budgets
    .filter(b => b.spent > 0)
    .map(b => ({
      name: b.name,
      value: b.spent,
      color: CATEGORY_CONFIG[b.name]?.color || 'hsl(var(--muted))',
    }));

  const recentExpenses = expenses.slice(0, 5);

  const stats = [
    { label: 'Monthly Income', value: formatCurrency(monthlyIncome), icon: TrendingUp, variant: 'success' as const },
    { label: 'Total Spent', value: formatCurrency(totalSpent), icon: TrendingDown, variant: 'danger' as const },
    { label: 'Savings Rate', value: `${savingsRate}%`, icon: PiggyBank, variant: 'primary' as const },
    { label: 'Budget Health', value: `${healthScore}/100`, icon: AlertTriangle, variant: healthScore > 60 ? 'success' as const : 'danger' as const },
  ];

  const variantStyles = {
    success: 'text-success',
    danger: 'text-danger',
    primary: 'text-primary',
  };

  return (
    <div className="relative">
      <FloatingScene variant="subtle" />

      <div className="relative z-10 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-heading font-bold">Dashboard</h1>
            <p className="text-sm text-muted-foreground">{dayjs().format('MMMM YYYY')}</p>
          </div>
          <button
            onClick={() => navigate('/expenses')}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg gradient-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-opacity"
          >
            <Plus className="w-4 h-4" />
            Add Expense
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat, i) => (
            <Card3D key={stat.label} className="glass-card p-4 rounded-xl">
              <motion.div {...fadeUp} transition={{ delay: i * 0.1 }}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-muted-foreground">{stat.label}</span>
                  <stat.icon className={`w-4 h-4 ${variantStyles[stat.variant]}`} />
                </div>
                <p className="text-xl font-heading font-bold">{stat.value}</p>
              </motion.div>
            </Card3D>
          ))}
        </div>

        {/* Alerts */}
        {overBudget.length > 0 && (
          <motion.div {...fadeUp} transition={{ delay: 0.4 }} className="glass-card p-4 border-l-4 border-l-destructive">
            <div className="flex items-center gap-2 text-destructive mb-1">
              <AlertTriangle className="w-4 h-4" />
              <span className="text-sm font-semibold">Over Budget Alert</span>
            </div>
            <p className="text-sm text-muted-foreground">
              {overBudget.map(b => `${b.name} (${formatCurrency(b.spent - b.limit)} over)`).join(', ')}
            </p>
          </motion.div>
        )}

        {/* Charts Row */}
        <div className="grid lg:grid-cols-2 gap-6">
          <Card3D className="glass-card p-6 rounded-xl">
            <motion.div {...fadeUp} transition={{ delay: 0.5 }}>
              <h2 className="text-sm font-semibold mb-4">Category Breakdown</h2>
              <DonutChart
                data={categoryData}
                centerLabel="Total Spent"
                centerValue={formatCurrency(totalSpent)}
              />
            </motion.div>
          </Card3D>

          <Card3D className="glass-card p-6 rounded-xl">
            <motion.div {...fadeUp} transition={{ delay: 0.6 }}>
              <h2 className="text-sm font-semibold mb-4">Income vs Expenses (6 Months)</h2>
              <SpendingTrendChart />
            </motion.div>
          </Card3D>
        </div>

        {/* Recent Transactions */}
        <Card3D className="glass-card p-6 rounded-xl">
          <motion.div {...fadeUp} transition={{ delay: 0.7 }}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold">Recent Transactions</h2>
              <button
                onClick={() => navigate('/expenses')}
                className="text-xs text-primary hover:text-primary/80 flex items-center gap-1"
              >
                View All <ArrowUpRight className="w-3 h-3" />
              </button>
            </div>
            <div className="space-y-3">
              {recentExpenses.map(expense => {
                const config = CATEGORY_CONFIG[expense.category];
                const Icon = config?.icon;
                return (
                  <div key={expense.id} className="flex items-center gap-3 py-2">
                    <div
                      className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                      style={{ backgroundColor: `${config?.color}20` }}
                    >
                      {Icon && <Icon className="w-4 h-4" style={{ color: config?.color }} />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{expense.merchant || expense.note}</p>
                      <p className="text-xs text-muted-foreground">{expense.category} · {expense.paymentMode}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-semibold text-destructive">-{formatCurrency(expense.amount)}</p>
                      <p className="text-xs text-muted-foreground">{dayjs(expense.date).format('DD MMM')}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </Card3D>
      </div>
    </div>
  );
};

export default Dashboard;
