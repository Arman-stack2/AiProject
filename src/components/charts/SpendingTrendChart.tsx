import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { formatCurrency } from '@/constants/categories';

const data = [
  { month: 'Oct', income: 75000, expenses: 42000 },
  { month: 'Nov', income: 75000, expenses: 48000 },
  { month: 'Dec', income: 80000, expenses: 55000 },
  { month: 'Jan', income: 75000, expenses: 38000 },
  { month: 'Feb', income: 75000, expenses: 44000 },
  { month: 'Mar', income: 75000, expenses: 29300 },
];

const SpendingTrendChart = () => {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} barGap={4}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(228 14% 16%)" vertical={false} />
        <XAxis dataKey="month" tick={{ fill: 'hsl(215 15% 55%)', fontSize: 12 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: 'hsl(215 15% 55%)', fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v / 1000}k`} />
        <Tooltip
          formatter={(value: number) => formatCurrency(value)}
          contentStyle={{
            backgroundColor: 'hsl(228 18% 12%)',
            border: '1px solid hsl(228 14% 20%)',
            borderRadius: '8px',
            color: 'hsl(210 20% 95%)',
            fontSize: '12px',
          }}
        />
        <Bar dataKey="income" fill="hsl(160 100% 39%)" radius={[4, 4, 0, 0]} name="Income" />
        <Bar dataKey="expenses" fill="hsl(350 80% 55%)" radius={[4, 4, 0, 0]} name="Expenses" />
      </BarChart>
    </ResponsiveContainer>
  );
};

export default SpendingTrendChart;
