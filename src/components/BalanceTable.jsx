import React, { useState } from 'react';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { ChevronDown, Search, TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from '../lib/utils';

const currentBalanceData = [
  {
    currency: 'BTC',
    amount: '2.45678901',
    valueEUR: '239,456.78',
    priceEUR: '97,652.67',
    trend: '1h',
    trendValue: '+2.34%',
    trendDirection: 'up'
  },
  {
    currency: 'ETH',
    amount: '15.23456789',
    valueEUR: '45,678.90',
    priceEUR: '2,998.45',
    trend: '1h',
    trendValue: '-1.23%',
    trendDirection: 'down'
  },
  {
    currency: 'ADA',
    amount: '1,234.56789',
    valueEUR: '1,234.57',
    priceEUR: '1.00',
    trend: '1h',
    trendValue: '+0.45%',
    trendDirection: 'up'
  },
  {
    currency: 'XRP',
    amount: '500.123456',
    valueEUR: '750.19',
    priceEUR: '1.50',
    trend: '1h',
    trendValue: '-0.89%',
    trendDirection: 'down'
  },
  {
    currency: 'DOGE',
    amount: '10,000.00',
    valueEUR: '800.00',
    priceEUR: '0.08',
    trend: '1h',
    trendValue: '+5.67%',
    trendDirection: 'up'
  }
];

export function BalanceTable({ type }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState('valueEUR');
  const [sortDirection, setSortDirection] = useState('desc');

  if (type === 'daily') {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm">
              Area <ChevronDown className="h-4 w-4 ml-1" />
            </Button>
            <Button variant="outline" size="sm">
              in EUR <ChevronDown className="h-4 w-4 ml-1" />
            </Button>
            <Button variant="outline" size="sm">
              All data <ChevronDown className="h-4 w-4 ml-1" />
            </Button>
          </div>
        </div>
        <div className="h-48 flex items-center justify-center text-muted-foreground">
          <div className="text-center">
            <p className="text-2xl font-bold">7M</p>
            <p className="text-sm">Balance data will appear here</p>
          </div>
        </div>
      </div>
    );
  }

  const filteredData = currentBalanceData.filter(item =>
    item.currency.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const sortedData = [...filteredData].sort((a, b) => {
    const aVal = parseFloat(a[sortField].replace(/[€,]/g, ''));
    const bVal = parseFloat(b[sortField].replace(/[€,]/g, ''));
    return sortDirection === 'asc' ? aVal - bVal : bVal - aVal;
  });

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm">
            Show 0 balances <ChevronDown className="h-4 w-4 ml-1" />
          </Button>
          <Button variant="outline" size="sm">
            in EUR <ChevronDown className="h-4 w-4 ml-1" />
          </Button>
          <Button variant="outline" size="sm">
            1h Trend <ChevronDown className="h-4 w-4 ml-1" />
          </Button>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 w-48"
          />
        </div>
      </div>

      {/* Table */}
      <div className="border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/50">
              <tr>
                <th className="text-left p-3 font-medium text-sm">Currency</th>
                <th 
                  className="text-right p-3 font-medium text-sm cursor-pointer hover:bg-muted/70"
                  onClick={() => handleSort('amount')}
                >
                  Amount
                </th>
                <th 
                  className="text-right p-3 font-medium text-sm cursor-pointer hover:bg-muted/70"
                  onClick={() => handleSort('valueEUR')}
                >
                  Value in EUR
                </th>
                <th 
                  className="text-right p-3 font-medium text-sm cursor-pointer hover:bg-muted/70"
                  onClick={() => handleSort('priceEUR')}
                >
                  Price in EUR
                </th>
                <th className="text-right p-3 font-medium text-sm">Trend</th>
              </tr>
            </thead>
            <tbody>
              {sortedData.map((item) => (
                <tr key={item.currency} className="border-t hover:bg-muted/30">
                  <td className="p-3">
                    <div className="flex items-center space-x-2">
                      <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold">
                        {item.currency.charAt(0)}
                      </div>
                      <span className="font-medium">{item.currency}</span>
                    </div>
                  </td>
                  <td className="p-3 text-right font-mono text-sm">{item.amount}</td>
                  <td className="p-3 text-right font-semibold">€{item.valueEUR}</td>
                  <td className="p-3 text-right">€{item.priceEUR}</td>
                  <td className="p-3 text-right">
                    <div className={cn(
                      "flex items-center justify-end space-x-1 text-sm font-medium",
                      item.trendDirection === 'up' ? 'text-green-600' : 'text-red-600'
                    )}>
                      {item.trendDirection === 'up' ? (
                        <TrendingUp className="h-3 w-3" />
                      ) : (
                        <TrendingDown className="h-3 w-3" />
                      )}
                      <span>{item.trendValue}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}