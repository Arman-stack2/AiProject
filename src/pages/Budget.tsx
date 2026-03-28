import { motion } from 'framer-motion';
import { useExpenseStore } from '@/store/useExpenseStore';
import { formatCurrency, CATEGORY_CONFIG } from '@/constants/categories';

const Budget = () => {
  const { budgets, updateBudgetLimit, monthlyIncome } = useExpenseStore();

  const totalBudget = budgets.reduce((s, b) => s + b.limit, 0);
  const totalSpent = budgets.reduce((s, b) => s + b.spent, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-bold">Budget Planner</h1>
        <p className="text-sm text-muted-foreground">Set and track your monthly category budgets</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        <div className="glass-card p-4">
          <p className="text-xs text-muted-foreground">Total Budget</p>
          <p className="text-xl font-heading font-bold text-foreground">{formatCurrency(totalBudget)}</p>
        </div>
        <div className="glass-card p-4">
          <p className="text-xs text-muted-foreground">Total Spent</p>
          <p className="text-xl font-heading font-bold text-destructive">{formatCurrency(totalSpent)}</p>
        </div>
        <div className="glass-card p-4">
          <p className="text-xs text-muted-foreground">Remaining</p>
          <p className={`text-xl font-heading font-bold ${totalBudget - totalSpent >= 0 ? 'text-primary' : 'text-destructive'}`}>
            {formatCurrency(Math.abs(totalBudget - totalSpent))}
          </p>
        </div>
      </div>

      {/* Category Budgets */}
      <div className="space-y-4">
        {budgets.map((budget, i) => {
          const config = CATEGORY_CONFIG[budget.name];
          const Icon = config?.icon;
          const percent = budget.limit > 0 ? Math.min(100, Math.round((budget.spent / budget.limit) * 100)) : 0;
          const isOver = budget.spent > budget.limit;

          return (
            <motion.div
              key={budget.name}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="glass-card p-5"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: `${config?.color}20` }}
                  >
                    {Icon && <Icon className="w-4 h-4" style={{ color: config?.color }} />}
                  </div>
                  <div>
                    <p className="text-sm font-medium">{budget.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatCurrency(budget.spent)} of {formatCurrency(budget.limit)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-sm font-semibold ${isOver ? 'text-destructive' : 'text-primary'}`}>
                    {percent}%
                  </span>
                  <input
                    type="number"
                    value={budget.limit}
                    onChange={e => updateBudgetLimit(budget.name, Number(e.target.value))}
                    className="w-24 bg-secondary text-foreground rounded-md px-2 py-1.5 text-xs border border-border focus:border-primary outline-none text-right"
                  />
                </div>
              </div>
              <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(percent, 100)}%` }}
                  transition={{ duration: 0.6, delay: i * 0.05 }}
                  className="h-full rounded-full"
                  style={{
                    backgroundColor: isOver ? 'hsl(var(--destructive))' : (config?.color || 'hsl(var(--primary))'),
                  }}
                />
              </div>
              {isOver && (
                <p className="text-xs text-destructive mt-2">
                  ⚠️ Over budget by {formatCurrency(budget.spent - budget.limit)}
                </p>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default Budget;
