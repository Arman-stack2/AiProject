import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { formatCurrency } from '@/constants/categories';

interface DonutChartProps {
  data: { name: string; value: number; color: string }[];
  centerLabel?: string;
  centerValue?: string;
}

const DonutChart = ({ data, centerLabel, centerValue }: DonutChartProps) => {
  return (
    <div className="relative">
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={65}
            outerRadius={95}
            paddingAngle={3}
            dataKey="value"
            animationBegin={0}
            animationDuration={800}
          >
            {data.map((entry, index) => (
              <Cell key={index} fill={entry.color} strokeWidth={0} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value: number) => formatCurrency(value)}
            contentStyle={{
              backgroundColor: 'hsl(228 18% 14%)',
              border: '1px solid hsl(228 14% 22%)',
              borderRadius: '8px',
              color: 'hsl(210 20% 95%)',
              fontSize: '12px',
              boxShadow: '0 4px 20px rgba(0,0,0,0.4)',
            }}
            itemStyle={{ color: 'hsl(210 20% 90%)' }}
            cursor={{ fill: 'hsl(160 100% 39% / 0.1)' }}
          />
        </PieChart>
      </ResponsiveContainer>
      {centerLabel && (
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-xs text-muted-foreground">{centerLabel}</span>
          <span className="text-lg font-heading font-bold text-foreground">{centerValue}</span>
        </div>
      )}
    </div>
  );
};

export default DonutChart;
