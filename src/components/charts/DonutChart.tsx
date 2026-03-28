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
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const { name, value, color } = payload[0].payload;
              return (
                <div className="rounded-lg border border-border/60 px-3 py-2 shadow-lg" style={{ backgroundColor: 'hsl(228 18% 14%)' }}>
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-sm shrink-0" style={{ backgroundColor: color }} />
                    <span className="text-xs text-foreground font-medium">{name}</span>
                  </div>
                  <p className="text-sm font-semibold text-foreground mt-1 pl-5">{formatCurrency(value)}</p>
                </div>
              );
            }}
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
