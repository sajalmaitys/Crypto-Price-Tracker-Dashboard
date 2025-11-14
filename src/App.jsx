import React, { useState } from 'react';
import { CryptoProvider } from './context/CryptoContext';
import { Navbar } from './components/Navbar';
import { Dashboard } from './components/Dashboard';
import { CryptoList } from './components/CryptoList';
import { CoinDetails } from './components/CoinDetails';
import { Portfolio } from './components/Portfolio';


function App() {
  const [currentView, setCurrentView] = useState('dashboard');
  const [selectedCoin, setSelectedCoin] = useState(null);

  const handleCoinSelect = (coin) => {
    setSelectedCoin(coin);
    setCurrentView('details');
  };

  const handleBackToDashboard = () => {
    setCurrentView('dashboard');
    setSelectedCoin(null);
  };

  const renderContent = () => {
    switch (currentView) {
      case 'details':
        return (
          <CoinDetails
            coin={selectedCoin}
            onBack={handleBackToDashboard}
          />
        );
      case 'portfolio':
        return <Portfolio />;
      case 'cryptolist':
        return <CryptoList onCoinSelect={handleCoinSelect} />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <CryptoProvider>
      
      <div className="min-h-screen bg-background">
        <Navbar currentView={currentView} setCurrentView={setCurrentView} />
        <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {renderContent()}
        </main>
      </div>
    </CryptoProvider>
  );
}

export default App;
