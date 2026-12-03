import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from 'recharts';
import { CATEGORIES } from '../../utils/constants';

const COLORS = [
  '#0284c7', // civic-500
  '#06b6d4', // cyan-500
  '#10b981', // emerald-500
  '#f59e0b', // amber-500
  '#8b5cf6', // purple-500
  '#ec4899', // pink-500
  '#3b82f6', // blue-500
  '#64748b', // slate-500
  '#f97316', // orange-500
];

export const CategoryBarChart = ({ data = [] }) => {
  const chartData = data.map((item) => {
    const meta = CATEGORIES.find((c) => c.id === item.category);
    return {
      category: item.category,
      label: meta?.label || item.category,
      count: item.count || 0,
    };
  });

  if (chartData.length === 0 || chartData.every((d) => d.count === 0)) {
    return (
      <div className="h-64 flex items-center justify-center text-slate-400 text-xs">
        No complaint data available for categories.
      </div>
    );
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chartData}
          layout="vertical"
          margin={{ top: 5, right: 20, left: 20, bottom: 5 }}
        >
          <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
          <YAxis
            type="category"
            dataKey="label"
            width={120}
            tick={{ fontSize: 11 }}
            interval={0}
          />
          <Tooltip
            content={({ active, payload }) => {
              if (active && payload && payload.length) {
                const p = payload[0].payload;
                return (
                  <div className="bg-slate-900 text-white p-2 rounded text-xs shadow-md">
                    <p className="font-bold">{p.label}</p>
                    <p className="text-slate-300">Complaints: <span className="font-bold text-white">{p.count}</span></p>
                  </div>
                );
              }
              return null;
            }}
          />
          <Bar dataKey="count" radius={[0, 4, 4, 0]}>
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
