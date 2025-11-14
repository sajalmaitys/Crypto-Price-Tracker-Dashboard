import React, { useState, useEffect } from 'react';
import { Search, Moon, Sun, TrendingUp, Wallet, ChevronDown } from 'lucide-react';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { useCrypto } from '../context/CryptoContext';
import { cryptoAPI } from '../services/api';
import { debounce } from '../lib/utils';

export function Navbar({ currentView, setCurrentView }) {
  const { state, dispatch } = useCrypto();
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchResults, setShowSearchResults] = useState(false);

  const debouncedSearch = debounce(async (query) => {
    if (query.length > 2) {
      try {
        const results = await cryptoAPI.searchCoins(query);
        dispatch({ type: 'SET_SEARCH_RESULTS', payload: results.slice(0, 5) });
        setShowSearchResults(true);
      } catch (error) {
        console.error('Search error:', error);
      }
    } else {
      setShowSearchResults(false);
    }
  }, 300);

  useEffect(() => {
    debouncedSearch(searchQuery);
  }, [searchQuery]);

  const handleSearchSelect = (coin) => {
    dispatch({ type: 'SET_SELECTED_COIN', payload: coin });
    setCurrentView('details');
    setSearchQuery('');
    setShowSearchResults(false);
  };

  const toggleDarkMode = () => {
    dispatch({ type: 'TOGGLE_DARK_MODE' });
  };

  const toggleCurrency = () => {
    const newCurrency = state.currency === 'usd' ? 'inr' : 'usd';
    dispatch({ type: 'SET_CURRENCY', payload: newCurrency });
  };

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="flex items-center">
                <span className="text-xl font-bold text-primary">Coin</span>
                <span className="text-xl font-bold text-blue-600">Tracking</span>
              </div>
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative flex-1 max-w-md mx-8">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search cryptocurrencies..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            
            {/* Search Results Dropdown */}
            {showSearchResults && state.searchResults.length > 0 && (
              <div className="absolute top-full mt-1 w-full bg-background border rounded-md shadow-lg z-50">
                {state.searchResults.map((coin) => (
                  <button
                    key={coin.id}
                    onClick={() => handleSearchSelect(coin)}
                    className="w-full px-4 py-2 text-left hover:bg-accent flex items-center space-x-3"
                  >
                    <img src={coin.thumb} alt={coin.name} className="w-6 h-6" />
                    <div>
                      <div className="font-medium">{coin.name}</div>
                      <div className="text-sm text-muted-foreground">{coin.symbol.toUpperCase()}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Navigation & Controls */}
          <div className="flex items-center space-x-4">
            {/* Navigation Buttons */}
            <div className="hidden md:flex space-x-1">
              <Button
                variant={currentView === 'dashboard' ? 'default' : 'ghost'}
                onClick={() => setCurrentView('dashboard')}
                size="sm"
              >
                Dashboard
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="flex items-center space-x-1"
              >
                <span>Reports</span>
                <ChevronDown className="h-3 w-3" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
              >
                Transactions
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="flex items-center space-x-1"
              >
                <span>Imports</span>
                <ChevronDown className="h-3 w-3" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="flex items-center space-x-1"
              >
                <span>Tax Report</span>
                <ChevronDown className="h-3 w-3" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="flex items-center space-x-1"
              >
                <span>Trends</span>
                <ChevronDown className="h-3 w-3" />
              </Button>
              <Button
                variant={currentView === 'portfolio' ? 'default' : 'ghost'}
                onClick={() => setCurrentView('portfolio')}
                size="sm"
                className="flex items-center space-x-2"
              >
                <Wallet className="h-4 w-4" />
                <span>Portfolio</span>
              </Button>
            </div>

            {/* Currency Toggle */}
            <Button
              variant="outline"
              size="sm"
              onClick={toggleCurrency}
              className="font-mono"
            >
              {state.currency.toUpperCase()}
            </Button>

            {/* Dark Mode Toggle */}
            <Button
              variant="outline"
              size="icon"
              onClick={toggleDarkMode}
            >
              {state.darkMode ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>
      </div>
      
      {/* Secondary Navigation */}
      <div className="border-t bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center space-x-6 py-2 text-sm">
            <button className="text-muted-foreground hover:text-foreground transition-colors">
              Trade Statistics
            </button>
            <button className="text-muted-foreground hover:text-foreground transition-colors">
              Trade List
            </button>
            <button className="text-muted-foreground hover:text-foreground transition-colors">
              Trade Prices
            </button>
            <button className="text-muted-foreground hover:text-foreground transition-colors">
              Fees
            </button>
            <button className="text-muted-foreground hover:text-foreground transition-colors">
              Current Balance
            </button>
            <button className="text-muted-foreground hover:text-foreground transition-colors">
              Daily Balance
            </button>
            <button className="text-muted-foreground hover:text-foreground transition-colors">
              Balance by Exchange
            </button>
            <button className="text-muted-foreground hover:text-foreground transition-colors">
              Balance by Currency
            </button>
            <button className="text-muted-foreground hover:text-foreground transition-colors">
              Coins by Exchange
            </button>
            <button className="text-muted-foreground hover:text-foreground transition-colors">
              Unrealized Gains
            </button>
            <button className="text-muted-foreground hover:text-foreground transition-colors">
              Short & Long
            </button>
            <button className="text-muted-foreground hover:text-foreground transition-colors">
              Trade Analysis
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}