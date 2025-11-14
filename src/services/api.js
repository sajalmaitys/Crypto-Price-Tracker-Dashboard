import axios from 'axios';

const BASE_URL = 'https://api.coingecko.com/api/v3';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
});

export const cryptoAPI = {
  // Get top cryptocurrencies by market cap
  getTopCoins: async (currency = 'usd', perPage = 20, page = 1) => {
    try {
      const response = await api.get('/coins/markets', {
        params: {
          vs_currency: currency,
          order: 'market_cap_desc',
          per_page: perPage,
          page: page,
          sparkline: true,
          price_change_percentage: '1h,24h,7d',
        },
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching top coins:', error);
      throw error;
    }
  },

  // Search for coins
  searchCoins: async (query) => {
    try {
      const response = await api.get('/search', {
        params: { query },
      });
      return response.data.coins;
    } catch (error) {
      console.error('Error searching coins:', error);
      throw error;
    }
  },

  // Get coin details
  getCoinDetails: async (coinId, currency = 'usd') => {
    try {
      const response = await api.get(`/coins/${coinId}`, {
        params: {
          localization: false,
          tickers: false,
          market_data: true,
          community_data: false,
          developer_data: false,
          sparkline: true,
        },
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching coin details:', error);
      throw error;
    }
  },

  // Get historical market data
  getCoinHistory: async (coinId, currency = 'usd', days = 7) => {
    try {
      const response = await api.get(`/coins/${coinId}/market_chart`, {
        params: {
          vs_currency: currency,
          days: days,
          interval: days <= 1 ? 'hourly' : 'daily',
        },
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching coin history:', error);
      throw error;
    }
  },

  // Get OHLC data for candlestick charts
  getCoinOHLC: async (coinId, currency = 'usd', days = 7) => {
    try {
      const response = await api.get(`/coins/${coinId}/ohlc`, {
        params: {
          vs_currency: currency,
          days: days,
        },
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching OHLC data:', error);
      throw error;
    }
  },

  // Get trending coins
  getTrendingCoins: async () => {
    try {
      const response = await api.get('/search/trending');
      return response.data.coins;
    } catch (error) {
      console.error('Error fetching trending coins:', error);
      throw error;
    }
  },
};