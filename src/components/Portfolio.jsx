import React, { useState, useEffect } from 'react';
import { Trash2, TrendingUp, TrendingDown, PieChart as PieChartIcon } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card';
import { Button } from './ui/Button';
import { useCrypto } from '../context/CryptoContext';
import { cryptoAPI } from '../services/api';
import { formatCurrency, formatNumber, formatPercentage, cn } from '../lib/utils';
import { motion } from 'framer-motion';

const COLORS = [
  '#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6',
  '#06b6d4', '#84cc16', '#f97316', '#ec4899', '#6366f1'
];

export function Portfolio() {
  const { state, dispatch } = useCrypto();
  const [portfolioData, setPortfolioData] = useState([]);
  const [totalValue, setTotalValue] = useState(0);
  const [totalGainLoss, setTotalGainLoss] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (state.portfolio.length > 0) {
      updatePortfolioPrices();
    }
  }, [state.portfolio, state.currency]);

  const updatePortfolioPrices = async () => {
    setLoading(true);
    try {
      const coinIds = state.portfolio.map(item => item.id).join(',');
      const coins = await cryptoAPI.getTopCoins(state.currency, 250);

      const updatedPortfolio = state.portfolio.map(portfolioItem => {
        const currentCoin = coins.find(coin => coin.id === portfolioItem.id);
        if (currentCoin) {
          return {
            ...portfolioItem,
            currentPrice: currentCoin.current_price,
            priceChange24h: currentCoin.price_change_percentage_24h,
          };
        }
        return portfolioItem;
      });

      // Calculate portfolio metrics
      let total = 0;
      let totalGain = 0;
      const pieData = [];

      updatedPortfolio.forEach((item, index) => {
        const currentValue = item.amount * item.currentPrice;
        const purchaseValue = item.amount * item.purchasePrice;
        const gainLoss = currentValue - purchaseValue;

        total += currentValue;
        totalGain += gainLoss;

        pieData.push({
          name: item.symbol.toUpperCase(),
          value: currentValue,
          percentage: 0, // Will be calculated after total is known
          color: COLORS[index % COLORS.length],
        });
      });

      // Calculate percentages
      pieData.forEach(item => {
        item.percentage = (item.value / total) * 100;
      });

      setPortfolioData(pieData);
      setTotalValue(total);
      setTotalGainLoss(totalGain);
    } catch (error) {
      console.error('Error updating portfolio prices:', error);
    } finally {
      setLoading(false);
    }
  };

  const removeFromPortfolio = (coinId) => {
    dispatch({ type: 'REMOVE_FROM_PORTFOLIO', payload: coinId });
  };

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-background border rounded-lg p-3 shadow-lg">
          <p className="font-medium">{data.name}</p>
          <p className="text-primary">
            Value: {formatCurrency(data.value, state.currency)}
          </p>
          <p className="text-muted-foreground">
            {data.percentage.toFixed(1)}% of portfolio
          </p>
        </div>
      );
    }
    return null;
  };

  if (state.portfolio.length === 0) {
    return (
      <div className="text-center py-12">
        <PieChartIcon className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
        <h2 className="text-2xl font-bold mb-2">Your Portfolio is Empty</h2>
        <p className="text-muted-foreground mb-6">
          Start building your crypto portfolio by adding coins from the dashboard.
        </p>
      </div>
    );
  }

  const totalGainLossPercentage = totalValue > 0 ? (totalGainLoss / (totalValue - totalGainLoss)) * 100 : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Portfolio Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Portfolio Value
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="text-3xl font-bold">
              {formatCurrency(totalValue, state.currency)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Gain/Loss
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div
              className={cn(
                'text-3xl font-bold flex items-center space-x-2',
                totalGainLoss >= 0 ? 'text-green-600' : 'text-red-600'
              )}
            >
              {totalGainLoss >= 0 ? (
                <TrendingUp className="h-6 w-6" />
              ) : (
                <TrendingDown className="h-6 w-6" />
              )}
              <span>{formatCurrency(Math.abs(totalGainLoss), state.currency)}</span>
            </div>
            <div
              className={cn(
                'text-sm font-medium',
                totalGainLoss >= 0 ? 'text-green-600' : 'text-red-600'
              )}
            >
              {formatPercentage(totalGainLossPercentage)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Holdings
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="text-3xl font-bold">{state.portfolio.length}</div>
            <div className="text-sm text-muted-foreground">
              Different cryptocurrencies
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Portfolio Distribution Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Portfolio Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={portfolioData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={120}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {portfolioData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Holdings List */}
        <Card>
          <CardHeader>
            <CardTitle>Your Holdings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {loading ? (
              <div className="text-center py-4">
                <div className="animate-pulse text-muted-foreground">
                  Updating prices...
                </div>
              </div>
            ) : (
              state.portfolio.map((item, index) => {
                const currentValue = item.amount * (item.currentPrice || item.purchasePrice);
                const purchaseValue = item.amount * item.purchasePrice;
                const gainLoss = currentValue - purchaseValue;
                const gainLossPercentage = (gainLoss / purchaseValue) * 100;

                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center justify-between p-4 border rounded-lg"
                  >
                    <div className="flex items-center space-x-3">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-10 h-10 rounded-full"
                      />
                      <div>
                        <div className="font-semibold">{item.name}</div>
                        <div className="text-sm text-muted-foreground">
                          {item.amount} {item.symbol.toUpperCase()}
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="font-semibold">
                        {formatCurrency(currentValue, state.currency)}
                      </div>
                      <div
                        className={cn(
                          'text-sm font-medium flex items-center space-x-1',
                          gainLoss >= 0 ? 'text-green-600' : 'text-red-600'
                        )}
                      >
                        {gainLoss >= 0 ? (
                          <TrendingUp className="h-3 w-3" />
                        ) : (
                          <TrendingDown className="h-3 w-3" />
                        )}
                        <span>
                          {formatCurrency(Math.abs(gainLoss), state.currency)} (
                          {formatPercentage(gainLossPercentage)})
                        </span>
                      </div>
                    </div>

                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeFromPortfolio(item.id)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </motion.div>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>
    </motion.div>
  );
}