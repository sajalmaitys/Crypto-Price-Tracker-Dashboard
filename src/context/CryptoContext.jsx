import React, { createContext, useContext, useReducer, useEffect } from 'react';


const CryptoContext = createContext();

const initialState = {
  coins: [],
  loading: false,
  error: null,
  currency: 'usd',
  darkMode: false,
  portfolio: [],
  favorites: [],
  searchResults: [],
  selectedCoin: null,
};

function cryptoReducer(state, action) {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_COINS':
      return { ...state, coins: action.payload, loading: false };
    case 'SET_ERROR':
      return { ...state, error: action.payload, loading: false };
    case 'SET_CURRENCY':
      return { ...state, currency: action.payload };
    case 'TOGGLE_DARK_MODE':
      return { ...state, darkMode: !state.darkMode };
    case 'SET_SEARCH_RESULTS':
      return { ...state, searchResults: action.payload };
    case 'SET_SELECTED_COIN':
      return { ...state, selectedCoin: action.payload };
    case 'ADD_TO_PORTFOLIO':
      return {
        ...state,
        portfolio: [...state.portfolio, action.payload],
      };
    case 'UPDATE_PORTFOLIO_ITEM':
      return {
        ...state,
        portfolio: state.portfolio.map(item =>
          item.id === action.payload.id ? action.payload : item
        ),
      };
    case 'REMOVE_FROM_PORTFOLIO':
      return {
        ...state,
        portfolio: state.portfolio.filter(item => item.id !== action.payload),
      };
    case 'ADD_TO_FAVORITES':
      return {
        ...state,
        favorites: [...state.favorites, action.payload],
      };
    case 'REMOVE_FROM_FAVORITES':
      return {
        ...state,
        favorites: state.favorites.filter(id => id !== action.payload),
      };
    case 'LOAD_FROM_STORAGE':
      return { ...state, ...action.payload };
    default:
      return state;
  }
}

export function CryptoProvider({ children }) {
  const [state, dispatch] = useReducer(cryptoReducer, initialState);

  // Load data from localStorage on mount
  useEffect(() => {
    const savedData = localStorage.getItem('cryptoApp');
    if (savedData) {
      try {
        const parsed = JSON.parse(savedData);
        dispatch({ type: 'LOAD_FROM_STORAGE', payload: parsed });
      } catch (error) {
        console.error('Error loading saved data:', error);
      }
    }
  }, []);

  // Save to localStorage when relevant state changes
  useEffect(() => {
    const dataToSave = {
      currency: state.currency,
      darkMode: state.darkMode,
      portfolio: state.portfolio,
      favorites: state.favorites,
    };
    localStorage.setItem('cryptoApp', JSON.stringify(dataToSave));
  }, [state.currency, state.darkMode, state.portfolio, state.favorites]);

  // Apply dark mode class to document
  useEffect(() => {
    if (state.darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [state.darkMode]);

  return (
    <CryptoContext.Provider value={{ state, dispatch }}>
      {children}
    </CryptoContext.Provider>
  );
}

export function useCrypto() {
  const context = useContext(CryptoContext);
  if (!context) {
    throw new Error('useCrypto must be used within a CryptoProvider');
  }
  return context;
}