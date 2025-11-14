import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend } from 'recharts';

const currencyData = [
  { name: 'BTC', value: 45, color: '#f7931a' },
  { name: 'ETH', value: 25, color: '#627eea' },
  { name: 'ADA', value: 12, color: '#0033ad' },
  { name: 'XRP', value: 8, color: '#23292f' },
  { name: 'DOGE', value: 5, color: '#c2a633' },
  { name: 'Others', value: 5, color: '#8884d8' }
];

const exchangeData = [
  { name: 'Kraken', value: 35, color: '#5741d9' },
  { name: 'Poloniex', value: 25, color: '#68d391' },
  { name: 'Bittrex', value: 20, color: '#f56565' },
  { name: 'Coinbase', value: 15, color: '#4299e1' },
  { name: 'Others', value: 5, color: '#a0aec0' }
];

export function PortfolioChart({ type }) {
  const data = type === 'currency' ? currencyData : exchangeData;

  const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
    if (percent < 0.05) return null; // Don't show labels for slices < 5%
    
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return (
      <text 
        x={x} 
        y={y} 
        fill="white" 
        textAnchor={x > cx ? 'start' : 'end'} 
        dominantBaseline="central"
        fontSize="12"
        fontWeight="bold"
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  const CustomLegend = ({ payload }) => (
    <div className="flex flex-wrap gap-2 mt-4 justify-center">
      {payload.map((entry, index) => (
        <div key={index} className="flex items-center space-x-2 text-xs">
          <div 
            className="w-3 h-3 rounded-sm" 
            style={{ backgroundColor: entry.color }}
          />
          <span className="text-muted-foreground">{entry.value}</span>
        </div>
      ))}
    </div>
  );

  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={renderCustomLabel}
            outerRadius={80}
            fill="#8884d8"
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Legend content={<CustomLegend />} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}