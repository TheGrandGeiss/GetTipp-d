'use client';

import { Bar, BarChart, CartesianGrid, XAxis } from 'recharts';
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';

const chartConfig = {
  amount: {
    label: 'SOL Received',
    color: '#2563eb',
  },
} satisfies ChartConfig;

// Clean dummy data (all zeros) for new users
const DUMMY_DATA = [
  { date: 'Mon', amount: 0.0 },
  { date: 'Tue', amount: 0.0 },
  { date: 'Wed', amount: 0.0 },
  { date: 'Thu', amount: 0.0 },
  { date: 'Fri', amount: 0.0 },
  { date: 'Sat', amount: 0.0 },
  { date: 'Sun', amount: 0.0 },
];

export function TipsChart({ data }: { data: any[] }) {
  const processedData = processData(data);
  const activeData =
    processedData && processedData.length > 0 ? processedData : DUMMY_DATA;

  return (
    <ChartContainer
      config={chartConfig}
      className='min-h-[200px] w-full'>
      <BarChart
        accessibilityLayer
        data={activeData}>
        <CartesianGrid
          vertical={false}
          strokeDasharray='3 3'
          strokeOpacity={0.1}
        />

        <XAxis
          dataKey='date'
          tickLine={false}
          tickMargin={10}
          axisLine={false}
          tickFormatter={(value) => value.slice(0, 3)}
        />

        {/* Gray cursor color matching your dark theme */}
        <ChartTooltip
          cursor={{ fill: '#27272a', opacity: 0.4 }}
          content={<ChartTooltipContent />}
        />

        <Bar
          dataKey='amount'
          fill='var(--color-amount)'
          radius={[4, 4, 0, 0]}
        />
      </BarChart>
    </ChartContainer>
  );
}

function processData(tips: any[]) {
  if (!tips || tips.length === 0) return [];

  const daysMap = new Map();
  tips.forEach((tip) => {
    if (!tip.createdAt) return;
    const date = new Date(tip.createdAt).toLocaleDateString('en-US', {
      weekday: 'short',
    });
    const current = daysMap.get(date) || 0;
    daysMap.set(date, current + tip.amount);
  });

  return Array.from(daysMap, ([date, amount]) => ({ date, amount })).reverse();
}
