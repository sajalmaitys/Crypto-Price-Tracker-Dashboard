import React, { useState, useEffect } from 'react';
import { ArrowLeft, Star, Plus, TrendingUp, TrendingDown } from 'lucide-react';
import { Button } from './ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card';
import { Input } from './ui/Input';
import { Chart } from './Chart';
import { useCrypto } from '../context/CryptoContext';
import { cryptoAPI } from '../services/api';
import { formatCurrency, formatNumber, formatPercentage, cn } from '../lib/utils';
import { motion } from 'framer-motion';

export function CoinDetails({ coin, onBack }) {
  const { state, dispatch } = useCrypto();
  const [coinDetails, setCoinDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showAddToPortfolio, setShowAddToPortfolio] = useState(false);
  const [portfolioAmount, setPortfolioAmount] = useState('');

  useEffect(() => {
    if (coin) {
      fetchCoinDetails();
    }
  }, [coin, state.currency]);

  const fetchCoinDetails = async () => {
    setLoading(true);
    try {
      const details = await cryptoAPI.getCoinDetails(coin.id, state.currency);
      setCoinDetails(details);
    } catch (error) {
      console.error('Error fetching coin details:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = () => {
    if (state.favorites.includes(coin.id)) {
      dispatch({ type: 'REMOVE_FROM_FAVORITES', payload: coin.id });
    } else {
      dispatch({ type: 'ADD_TO_FAVORITES', payload: coin.id });
    }
  };

  const addToPortfolio = () => {
    const amount = parseFloat(portfolioAmount);
    if (amount > 0) {
      const portfolioItem = {
        id: coin.id,
        name: coin.name,
        symbol: coin.symbol,
        image: coin.image,
        amount: amount,
        purchasePrice: coin.current_price,
        currentPrice: coin.current_price,
        dateAdded: new Date().toISOString(),
      };

      const existingItem = state.portfolio.find(item => item.id === coin.id);
      if (existingItem) {
        const updatedItem = {
          ...existingItem,
          amount: existingItem.amount + amount,
          purchasePrice: (existingItem.purchasePrice * existingItem.amount + coin.current_price * amount) / (existingItem.amount + amount),
        };
        dispatch({ type: 'UPDATE_PORTFOLIO_ITEM', payload: updatedItem });
      } else {
        dispatch({ type: 'ADD_TO_PORTFOLIO', payload: portfolioItem });
      }

      setPortfolioAmount('');
      setShowAddToPortfolio(false);
    }
  };

  if (loading || !coinDetails) {
    return (
      <div className="space-y-6">
        <div className="flex items-center space-x-4">
          <Button variant="ghost" onClick={onBack}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
        </div>
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/3"></div>
          <div className="h-96 bg-muted rounded"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-32 bg-muted rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const marketData = coinDetails.market_data;
  const priceChange24h = marketData.price_change_percentage_24h;
  const isPositive = priceChange24h >= 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button variant="ghost" onClick={onBack}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <div className="flex items-center space-x-3">
            <img
              src={coinDetails.image.large}
              alt={coinDetails.name}
              className="w-12 h-12 rounded-full"
            />
            <div>
              <h1 className="text-3xl font-bold">{coinDetails.name}</h1>
              <p className="text-muted-foreground uppercase">
                {coinDetails.symbol}
              </p>
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            onClick={toggleFavorite}
            className="flex items-center space-x-2"
          >
            <Star
              className={cn(
                'h-4 w-4',
                state.favorites.includes(coin.id)
                  ? 'fill-yellow-400 text-yellow-400'
                  : ''
              )}
            />
            <span>
              {state.favorites.includes(coin.id) ? 'Favorited' : 'Add to Favorites'}
            </span>
          </Button>
          <Button
            onClick={() => setShowAddToPortfolio(!showAddToPortfolio)}
            className="flex items-center space-x-2"
          >
            <Plus className="h-4 w-4" />
            <span>Add to Portfolio</span>
          </Button>
        </div>
      </div>

      {/* Add to Portfolio Form */}
      {showAddToPortfolio && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-4">
              <Input
                type="number"
                placeholder="Amount"
                value={portfolioAmount}
                onChange={(e) => setPortfolioAmount(e.target.value)}
                className="w-32"
              />
              <span className="text-sm text-muted-foreground">
                × {formatCurrency(coin.current_price, state.currency)} = {' '}
                {portfolioAmount && !isNaN(portfolioAmount) 
                  ? formatCurrency(parseFloat(portfolioAmount) * coin.current_price, state.currency)
                  : formatCurrency(0, state.currency)
                }
              </span>
              <Button onClick={addToPortfolio} disabled={!portfolioAmount || parseFloat(portfolioAmount) <= 0}>
                Add
              </Button>
              <Button variant="outline" onClick={() => setShowAddToPortfolio(false)}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Price Info */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-4xl font-bold mb-2">
                {formatCurrency(marketData.current_price[state.currency], state.currency)}
              </div>
              <div
                className={cn(
                  'flex items-center space-x-2 text-lg font-medium',
                  isPositive ? 'text-green-600' : 'text-red-600'
                )}
              >
                {isPositive ? (
                  <TrendingUp className="h-5 w-5" />
                ) : (
                  <TrendingDown className="h-5 w-5" />
                )}
                <span>{formatPercentage(priceChange24h)}</span>
                <span className="text-muted-foreground">
                  ({formatCurrency(marketData.price_change_24h[state.currency], state.currency)})
                </span>
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm text-muted-foreground">Market Cap Rank</div>
              <div className="text-2xl font-bold">#{coinDetails.market_cap_rank}</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Chart */}
      <Chart coinId={coin.id} coinName={coin.name} />

      {/* Market Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Market Cap
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="text-2xl font-bold">
              {formatNumber(marketData.market_cap[state.currency])}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              24h Volume
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="text-2xl font-bold">
              {formatNumber(marketData.total_volume[state.currency])}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Circulating Supply
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="text-2xl font-bold">
              {formatNumber(marketData.circulating_supply)}
            </div>
            <div className="text-sm text-muted-foreground">
              {coinDetails.symbol.toUpperCase()}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              All-Time High
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="text-2xl font-bold">
              {formatCurrency(marketData.ath[state.currency], state.currency)}
            </div>
            <div className="text-sm text-muted-foreground">
              {new Date(marketData.ath_date[state.currency]).toLocaleDateString()}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Additional Info */}
      {coinDetails.description?.en && (
        <Card>
          <CardHeader>
            <CardTitle>About {coinDetails.name}</CardTitle>
          </CardHeader>
          <CardContent>
            <div 
              className="prose prose-sm max-w-none dark:prose-invert"
              dangerouslySetInnerHTML={{ 
                __html: coinDetails.description.en.split('. ')[0] + '.' 
              }}
            />
          </CardContent>
        </Card>
      )}
    </motion.div>
  );
}