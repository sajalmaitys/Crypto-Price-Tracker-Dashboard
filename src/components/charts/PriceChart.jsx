import React from 'react';
import { XAxis, YAxis, ResponsiveContainer, AreaChart, Area, BarChart, Bar } from 'recharts';

const tradesData = [
  { month: '2020', trades: 150 },
  { month: '2021', trades: 450 },
  { month: '2022', trades: 800 },
  { month: '2023', trades: 650 },
  { month: '2024', trades: 300 },
  { month: '2025', trades: 100 }
];

const bitcoinData = [
  { date: '4 Aug', price: 95000 },
  { date: '6 Aug', price: 97000 },
  { date: '8 Aug', price: 96500 },
  { date: '10 Aug', price: 98000 },
  { date: '12 Aug', price: 97800 },
  { date: '14 Aug', price: 99200 },
  { date: '16 Aug', price: 98500 },
  { date: '18 Aug', price: 97652 }
];

export function PriceChart({ type }) {
  if (type === 'trades') {
    return (
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={tradesData}>
            <XAxis 
              dataKey="month" 
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: '#6b7280' }}
            />
            <YAxis hide />
            <Bar 
              dataKey="trades" 
              fill="#3b82f6" 
              radius={[2, 2, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    );
  }

  return (
    <div className="h-48">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={bitcoinData}>
          <XAxis 
            dataKey="date" 
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: '#6b7280' }}
          />
          <YAxis 
            hide
            domain={['dataMin - 1000', 'dataMax + 1000']}
          />
          <Area
            type="monotone"
            dataKey="price"
            stroke="#3b82f6"
            strokeWidth={2}
            fill="url(#colorPrice)"
            fillOpacity={0.1}
          />
          <defs>
            <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
            </linearGradient>
          </defs>
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}