import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { useExpenseStore } from '@/store/useExpenseStore';
import { formatCurrency, CATEGORY_CONFIG } from '@/constants/categories';
import DonutChart from '@/components/charts/DonutChart';
import SpendingTrendChart from '@/components/charts/SpendingTrendChart';
import FloatingScene from '@/components/3d/FloatingScene';
import Card3D from '@/components/3d/Card3D';
import { FileDown, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import dayjs from 'dayjs';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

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
  const reportRef = useRef<HTMLDivElement>(null);
  const [exporting, setExporting] = useState(false);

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

  const handleExportPDF = async () => {
    if (!reportRef.current) return;
    setExporting(true);
    try {
      const canvas = await html2canvas(reportRef.current, {
        backgroundColor: '#0f1319',
        scale: 2,
        useCORS: true,
        logging: false,
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      // Header
      pdf.setFillColor(15, 19, 25);
      pdf.rect(0, 0, pdfWidth, 25, 'F');
      pdf.setTextColor(0, 200, 150);
      pdf.setFontSize(18);
      pdf.text('BudgetAI — Monthly Report', 14, 16);
      pdf.setTextColor(150, 155, 170);
      pdf.setFontSize(10);
      pdf.text(dayjs().format('MMMM YYYY'), pdfWidth - 14, 16, { align: 'right' });

      // Content
      const startY = 30;
      const availableHeight = pdf.internal.pageSize.getHeight() - startY - 10;
      const scaledHeight = Math.min(pdfHeight, availableHeight);
      pdf.addImage(imgData, 'PNG', 0, startY, pdfWidth, scaledHeight);

      pdf.save(`BudgetAI-Report-${dayjs().format('YYYY-MM')}.pdf`);
    } catch (err) {
      console.error('PDF export failed:', err);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="relative">
      <FloatingScene variant="subtle" />

      <div className="relative z-10 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-heading font-bold">Analytics</h1>
            <p className="text-sm text-muted-foreground">Detailed insights into your spending patterns</p>
          </div>
          <Button
            onClick={handleExportPDF}
            disabled={exporting}
            className="gap-2 gradient-primary text-primary-foreground hover:opacity-90"
          >
            {exporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileDown className="w-4 h-4" />}
            Export PDF
          </Button>
        </div>

        <div ref={reportRef} className="space-y-6">
          <div className="grid lg:grid-cols-2 gap-6">
            <Card3D className="glass-card p-6 rounded-xl">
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
                  <Line type="monotone" dataKey="amount" stroke="hsl(160 100% 39%)" strokeWidth={2.5} dot={{ fill: 'hsl(160 100% 39%)', r: 4, strokeWidth: 2, stroke: 'hsl(228 18% 12%)' }} activeDot={{ r: 6, strokeWidth: 0 }} />
                </LineChart>
              </ResponsiveContainer>
            </Card3D>

            <Card3D className="glass-card p-6 rounded-xl">
              <h2 className="text-sm font-semibold mb-4">Category Split</h2>
              <DonutChart data={categoryData} centerLabel="Categories" centerValue={`${categoryData.length}`} />
            </Card3D>
          </div>

          <Card3D className="glass-card p-6 rounded-xl">
            <h2 className="text-sm font-semibold mb-4">Income vs Expenses (6 Months)</h2>
            <SpendingTrendChart />
          </Card3D>

          <div className="grid lg:grid-cols-2 gap-6">
            <Card3D className="glass-card p-6 rounded-xl">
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
            </Card3D>

            <Card3D className="glass-card p-6 rounded-xl">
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
                <div className="h-px bg-border" />
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Savings Rate</span>
                  <span className="text-sm font-bold text-primary">
                    {Math.round(((monthlyIncome - totalSpent) / monthlyIncome) * 100)}%
                  </span>
                </div>
              </div>
            </Card3D>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
