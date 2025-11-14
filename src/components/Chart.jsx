import React, { useState, useEffect } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from 'recharts';
import { Button } from './ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card';
import { useCrypto } from '../context/CryptoContext';
import { cryptoAPI } from '../services/api';
import { formatCurrency } from '../lib/utils';

const timeframes = [
  { label: '1D', days: 1 },
  { label: '7D', days: 7 },
  { label: '30D', days: 30 },
  { label: '90D', days: 90 },
  { label: '1Y', days: 365 },
];

export function Chart({ coinId, coinName }) {
  const { state } = useCrypto();
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedTimeframe, setSelectedTimeframe] = useState(7);
  const [chartType, setChartType] = useState('line');

  useEffect(() => {
    if (coinId) {
      fetchChartData();
    }
  }, [coinId, selectedTimeframe, state.currency]);

  const fetchChartData = async () => {
    setLoading(true);
    try {
      const data = await cryptoAPI.getCoinHistory(coinId, state.currency, selectedTimeframe);
      
      const formattedData = data.prices.map(([timestamp, price], index) => ({
        timestamp,
        price,
        volume: data.total_volumes[index]?.[1] || 0,
        date: new Date(timestamp).toLocaleDateString(),
        time: new Date(timestamp).toLocaleTimeString([], { 
          hour: '2-digit', 
          minute: '2-digit' 
        }),
      }));

      setChartData(formattedData);
    } catch (error) {
      console.error('Error fetching chart data:', error);
    } finally {
      setLoading(false);
    }
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-background border rounded-lg p-3 shadow-lg">
          <p className="font-medium">
            {selectedTimeframe === 1 ? data.time : data.date}
          </p>
          <p className="text-primary">
            Price: {formatCurrency(payload[0].value, state.currency)}
          </p>
          {payload[1] && (
            <p className="text-muted-foreground">
              Volume: {new Intl.NumberFormat().format(payload[1].value)}
            </p>
          )}
        </div>
      );
    }
    return null;
  };

  const getGradientId = () => {
    const isPositive = chartData.length > 1 && 
      chartData[chartData.length - 1].price > chartData[0].price;
    return isPositive ? 'colorPositive' : 'colorNegative';
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Price Chart</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-96 flex items-center justify-center">
            <div className="animate-pulse text-muted-foreground">Loading chart...</div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>{coinName} Price Chart</CardTitle>
          <div className="flex space-x-2">
            <Button
              variant={chartType === 'line' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setChartType('line')}
            >
              Line
            </Button>
            <Button
              variant={chartType === 'area' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setChartType('area')}
            >
              Area
            </Button>
          </div>
        </div>
        <div className="flex space-x-2">
          {timeframes.map((timeframe) => (
            <Button
              key={timeframe.days}
              variant={selectedTimeframe === timeframe.days ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedTimeframe(timeframe.days)}
            >
              {timeframe.label}
            </Button>
          ))}
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-96">
          <ResponsiveContainer width="100%" height="100%">
            {chartType === 'area' ? (
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorPositive" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorNegative" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis 
                  dataKey={selectedTimeframe === 1 ? 'time' : 'date'}
                  tick={{ fontSize: 12 }}
                  tickLine={false}
                />
                <YAxis 
                  domain={['dataMin * 0.95', 'dataMax * 1.05']}
                  tick={{ fontSize: 12 }}
                  tickLine={false}
                  tickFormatter={(value) => formatCurrency(value, state.currency)}
                />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="price"
                  stroke={chartData.length > 1 && 
                    chartData[chartData.length - 1].price > chartData[0].price 
                    ? '#10b981' : '#ef4444'}
                  strokeWidth={2}
                  fill={`url(#${getGradientId()})`}
                />
              </AreaChart>
            ) : (
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis 
                  dataKey={selectedTimeframe === 1 ? 'time' : 'date'}
                  tick={{ fontSize: 12 }}
                  tickLine={false}
                />
                <YAxis 
                  domain={['dataMin * 0.95', 'dataMax * 1.05']}
                  tick={{ fontSize: 12 }}
                  tickLine={false}
                  tickFormatter={(value) => formatCurrency(value, state.currency)}
                />
                <Tooltip content={<CustomTooltip />} />
                <Line
                  type="monotone"
                  dataKey="price"
                  stroke={chartData.length > 1 && 
                    chartData[chartData.length - 1].price > chartData[0].price 
                    ? '#10b981' : '#ef4444'}
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4 }}
                />
              </LineChart>
            )}
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}