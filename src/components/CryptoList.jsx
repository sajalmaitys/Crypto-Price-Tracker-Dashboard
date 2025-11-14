import React, { useEffect, useState } from 'react';
import { TrendingUp, TrendingDown, Star, Eye } from 'lucide-react';
import { Card, CardContent } from './ui/Card';
import { Button } from './ui/Button';
import { TrendingCoins } from './TrendingCoins';
import { useCrypto } from '../context/CryptoContext';
import { cryptoAPI } from '../services/api';
import { formatCurrency, formatNumber, formatPercentage, cn } from '../lib/utils';
import { motion } from 'framer-motion';

export function CryptoList({ onCoinSelect }) {
  const { state, dispatch } = useCrypto();
  const [sortBy, setSortBy] = useState('market_cap');
  const [sortOrder, setSortOrder] = useState('desc');

  useEffect(() => {
    fetchCoins();
  }, [state.currency]);

  const fetchCoins = async () => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const coins = await cryptoAPI.getTopCoins(state.currency, 20);
      dispatch({ type: 'SET_COINS', payload: coins });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.message });
    }
  };

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  const sortedCoins = [...state.coins].sort((a, b) => {
    let aVal = a[sortBy];
    let bVal = b[sortBy];
    
    if (sortBy === 'name') {
      aVal = aVal.toLowerCase();
      bVal = bVal.toLowerCase();
    }
    
    if (sortOrder === 'asc') {
      return aVal > bVal ? 1 : -1;
    }
    return aVal < bVal ? 1 : -1;
  });

  const toggleFavorite = (coinId) => {
    if (state.favorites.includes(coinId)) {
      dispatch({ type: 'REMOVE_FROM_FAVORITES', payload: coinId });
    } else {
      dispatch({ type: 'ADD_TO_FAVORITES', payload: coinId });
    }
  };

  if (state.loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[...Array(6)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
              <div className="h-6 bg-muted rounded w-1/2 mb-2"></div>
              <div className="h-4 bg-muted rounded w-1/4"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (state.error) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <p className="text-destructive">Error: {state.error}</p>
          <Button onClick={fetchCoins} className="mt-4">
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Sort Controls */}
      <div className="flex flex-wrap gap-2">
        <Button
          variant={sortBy === 'market_cap' ? 'default' : 'outline'}
          size="sm"
          onClick={() => handleSort('market_cap')}
        >
          Market Cap
        </Button>
        <Button
          variant={sortBy === 'current_price' ? 'default' : 'outline'}
          size="sm"
          onClick={() => handleSort('current_price')}
        >
          Price
        </Button>
        <Button
          variant={sortBy === 'price_change_percentage_24h' ? 'default' : 'outline'}
          size="sm"
          onClick={() => handleSort('price_change_percentage_24h')}
        >
          24h Change
        </Button>
        <Button
          variant={sortBy === 'name' ? 'default' : 'outline'}
          size="sm"
          onClick={() => handleSort('name')}
        >
          Name
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Trending Coins Sidebar */}
        <div className="lg:col-span-1">
          <TrendingCoins onCoinSelect={onCoinSelect} />
        </div>

        {/* Coins Grid */}
        <div className="lg:col-span-3">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {sortedCoins.map((coin, index) => (
          <motion.div
            key={coin.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <Card className="hover:shadow-lg transition-shadow cursor-pointer group">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <img
                      src={coin.image}
                      alt={coin.name}
                      className="w-10 h-10 rounded-full"
                    />
                    <div>
                      <h3 className="font-semibold text-lg">{coin.name}</h3>
                      <p className="text-sm text-muted-foreground uppercase">
                        {coin.symbol}
                      </p>
                    </div>
                  </div>
                  <div className="flex space-x-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite(coin.id);
                      }}
                      className="h-8 w-8"
                    >
                      <Star
                        className={cn(
                          'h-4 w-4',
                          state.favorites.includes(coin.id)
                            ? 'fill-yellow-400 text-yellow-400'
                            : 'text-muted-foreground'
                        )}
                      />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onCoinSelect(coin)}
                      className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-bold">
                      {formatCurrency(coin.current_price, state.currency)}
                    </span>
                    <div
                      className={cn(
                        'flex items-center space-x-1 px-2 py-1 rounded-full text-sm font-medium',
                        coin.price_change_percentage_24h >= 0
                          ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                          : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                      )}
                    >
                      {coin.price_change_percentage_24h >= 0 ? (
                        <TrendingUp className="h-3 w-3" />
                      ) : (
                        <TrendingDown className="h-3 w-3" />
                      )}
                      <span>
                        {formatPercentage(coin.price_change_percentage_24h)}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Market Cap</p>
                      <p className="font-medium">
                        {formatNumber(coin.market_cap)}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Volume (24h)</p>
                      <p className="font-medium">
                        {formatNumber(coin.total_volume)}
                      </p>
                    </div>
                  </div>

                  {/* Mini Sparkline */}
                  {coin.sparkline_in_7d?.price && (
                    <div className="mt-4">
                      <div className="h-12 flex items-end space-x-1">
                        {coin.sparkline_in_7d.price.slice(-20).map((price, i) => {
                          const maxPrice = Math.max(...coin.sparkline_in_7d.price.slice(-20));
                          const minPrice = Math.min(...coin.sparkline_in_7d.price.slice(-20));
                          const height = ((price - minPrice) / (maxPrice - minPrice)) * 100;
                          
                          return (
                            <div
                              key={i}
                              className={cn(
                                'flex-1 rounded-sm',
                                coin.price_change_percentage_24h >= 0
                                  ? 'bg-green-500'
                                  : 'bg-red-500'
                              )}
                              style={{ height: `${Math.max(height, 5)}%` }}
                            />
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
          </div>
        </div>
      </div>
    </div>
  );
}