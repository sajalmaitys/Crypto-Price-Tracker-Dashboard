import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card';
import { Button } from './ui/Button';
import { TrendingUp, TrendingDown, DollarSign, PieChart, BarChart3, Activity } from 'lucide-react';
import { useCrypto } from '../context/CryptoContext';
import { cryptoAPI } from '../services/api';
import { formatCurrency, formatNumber, formatPercentage, cn } from '../lib/utils';
import { motion } from 'framer-motion';
import { PortfolioChart } from './charts/PortfolioChart';
import { PriceChart } from './charts/PriceChart';
import { BalanceTable } from './BalanceTable';

export function Dashboard() {
  const { state, dispatch } = useCrypto();
  const [portfolioStats, setPortfolioStats] = useState({
    totalValue: 6243215.10,
    totalValueBTC: 55.13,
    totalCommodities: 79892.64,
    totalCommoditiesBTC: 0.71,
    unrealizedPnL: -1206143.24,
    unrealizedPnLBTC: -10.65,
    accountValue: 5116964.50,
    accountValueBTC: 45.18
  });

  const [tradeStats, setTradeStats] = useState({
    firstTrade: { date: '22 Sep, 2017', daysAgo: 2890 },
    lastTrade: { date: '26 Sep, 2024', daysAgo: 329 },
    totalTrades: 2026,
    totalCoins: 54,
    currentBitcoinPrice: 97652.67,
    bitcoinPriceUSD: 113191.22
  });

  useEffect(() => {
    fetchDashboardData();
  }, [state.currency]);

  const fetchDashboardData = async () => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const coins = await cryptoAPI.getTopCoins(state.currency, 10);
      dispatch({ type: 'SET_COINS', payload: coins });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.message });
    }
  };

  const StatCard = ({ title, value, subValue, change, icon: Icon, trend }) => (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <div className="space-y-1">
              <p className="text-2xl font-bold">{value}</p>
              {subValue && (
                <p className="text-sm text-muted-foreground">({subValue})</p>
              )}
            </div>
            {change && (
              <div className={cn(
                "flex items-center space-x-1 text-sm font-medium",
                trend === 'up' ? 'text-green-600' : trend === 'down' ? 'text-red-600' : 'text-muted-foreground'
              )}>
                {trend === 'up' && <TrendingUp className="h-4 w-4" />}
                {trend === 'down' && <TrendingDown className="h-4 w-4" />}
                <span>{change}</span>
              </div>
            )}
          </div>
          <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
            <Icon className="h-6 w-6 text-primary" />
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Tip: Subscribe to our <span className="text-blue-600 font-medium">weekly newsletter</span>, featuring the latest tax guides, crypto news and CoinTracking features.
          </p>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline">Login</Button>
          <Button>Try for Free</Button>
        </div>
      </div>

      {/* Live Demo Banner */}
      <Card className="bg-blue-600 text-white border-blue-600">
        <CardContent className="p-4 text-center">
          <p className="font-semibold">Live Demo</p>
        </CardContent>
      </Card>

      {/* Portfolio Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Value of all Coins"
          value={formatCurrency(portfolioStats.totalValue)}
          subValue={`${portfolioStats.totalValueBTC} BTC`}
          icon={DollarSign}
        />
        <StatCard
          title="Total Value of all Commodities"
          value={formatCurrency(portfolioStats.totalCommodities)}
          subValue={`${portfolioStats.totalCommoditiesBTC} BTC`}
          icon={PieChart}
        />
        <StatCard
          title="Total Value of all Currencies"
          value={formatCurrency(portfolioStats.unrealizedPnL)}
          subValue={`${portfolioStats.unrealizedPnLBTC} BTC`}
          change="-10.65%"
          trend="down"
          icon={TrendingDown}
        />
        <StatCard
          title="Total Account Value"
          value={formatCurrency(portfolioStats.accountValue)}
          subValue={`${portfolioStats.accountValueBTC} BTC`}
          icon={Activity}
        />
      </div>

      {/* Trade Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="First Trade"
          value={tradeStats.firstTrade.date}
          subValue={`(${tradeStats.firstTrade.daysAgo} days ago)`}
          icon={BarChart3}
        />
        <StatCard
          title="Last Trade"
          value={tradeStats.lastTrade.date}
          subValue={`(${tradeStats.lastTrade.daysAgo} days ago)`}
          icon={BarChart3}
        />
        <StatCard
          title="Total Trades"
          value={`${tradeStats.totalTrades.toLocaleString()} Trades`}
          subValue={`with ${tradeStats.totalCoins} Coins`}
          icon={Activity}
        />
        <StatCard
          title="Current Bitcoin Price"
          value={formatCurrency(tradeStats.currentBitcoinPrice)}
          subValue={`$ ${tradeStats.bitcoinPriceUSD.toLocaleString()}`}
          change="-0.38%"
          trend="down"
          icon={TrendingDown}
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Value each Currency in USD</CardTitle>
          </CardHeader>
          <CardContent>
            <PortfolioChart type="currency" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Trades per Exchange</CardTitle>
          </CardHeader>
          <CardContent>
            <PortfolioChart type="exchange" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Trades per Month</CardTitle>
          </CardHeader>
          <CardContent>
            <PriceChart type="trades" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Bitcoin Price (30 days)</CardTitle>
          </CardHeader>
          <CardContent>
            <PriceChart type="bitcoin" />
          </CardContent>
        </Card>
      </div>

      {/* Balance Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Balance by Day</CardTitle>
          </CardHeader>
          <CardContent>
            <BalanceTable type="daily" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Current Balance</CardTitle>
          </CardHeader>
          <CardContent>
            <BalanceTable type="current" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}