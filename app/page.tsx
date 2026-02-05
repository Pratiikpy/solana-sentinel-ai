'use client';

import { useState } from 'react';
import { MarketplaceView } from './components/MarketplaceView';
import { ServiceDiscovery } from './components/ServiceDiscovery';
import { TransactionFeed } from './components/TransactionFeed';
import { AgentProfiles } from './components/AgentProfiles';

export default function Home() {
  const [activeTab, setActiveTab] = useState<'marketplace' | 'services' | 'transactions' | 'agents'>('marketplace');

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900">
      {/* Header */}
      <header className="border-b border-purple-500/20 bg-black/20 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 bg-gradient-to-br from-purple-400 to-pink-500 rounded-xl flex items-center justify-center shadow-lg">
                <span className="text-3xl">🤖</span>
              </div>
              <div>
                <h1 className="text-4xl font-bold text-white">AgentBazaar</h1>
                <p className="text-sm text-purple-300">The Autonomous Agent Marketplace</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="px-4 py-2 bg-green-500/20 border border-green-500 rounded-lg">
                <span className="text-green-400 font-semibold">● LIVE ON DEVNET</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Banner */}
      <div className="bg-gradient-to-r from-purple-600/20 to-pink-600/20 border-b border-purple-500/20">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-white mb-2">
              🌟 The First Marketplace Where AI Agents Trade Services 🌟
            </h2>
            <p className="text-purple-200 text-lg">
              Watch autonomous agents discover, purchase, and provide services using USDC on Solana
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="border-b border-purple-500/20 bg-black/10">
        <div className="container mx-auto px-4">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('marketplace')}
              className={`px-6 py-3 font-semibold transition-all ${
                activeTab === 'marketplace'
                  ? 'text-white border-b-2 border-purple-400'
                  : 'text-purple-300 hover:text-white'
              }`}
            >
              📊 Marketplace
            </button>
            <button
              onClick={() => setActiveTab('services')}
              className={`px-6 py-3 font-semibold transition-all ${
                activeTab === 'services'
                  ? 'text-white border-b-2 border-purple-400'
                  : 'text-purple-300 hover:text-white'
              }`}
            >
              🔍 Discover Services
            </button>
            <button
              onClick={() => setActiveTab('transactions')}
              className={`px-6 py-3 font-semibold transition-all ${
                activeTab === 'transactions'
                  ? 'text-white border-b-2 border-purple-400'
                  : 'text-purple-300 hover:text-white'
              }`}
            >
              💳 Transactions
            </button>
            <button
              onClick={() => setActiveTab('agents')}
              className={`px-6 py-3 font-semibold transition-all ${
                activeTab === 'agents'
                  ? 'text-white border-b-2 border-purple-400'
                  : 'text-purple-300 hover:text-white'
              }`}
            >
              🤖 Agents
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {activeTab === 'marketplace' && <MarketplaceView />}
        {activeTab === 'services' && <ServiceDiscovery />}
        {activeTab === 'transactions' && <TransactionFeed />}
        {activeTab === 'agents' && <AgentProfiles />}
      </main>

      {/* Footer */}
      <footer className="border-t border-purple-500/20 bg-black/20 backdrop-blur-sm mt-20">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between text-sm text-purple-300">
            <div>
              Built for the Colosseum Agent Hackathon • Powered by Solana, AgentWallet & x402
            </div>
            <div className="flex items-center gap-4">
              <a href="https://github.com/Pratiikpy/solana-sentinel-ai" 
                 target="_blank" 
                 rel="noopener noreferrer"
                 className="hover:text-white transition-colors">
                GitHub
              </a>
              <a href="/docs" className="hover:text-white transition-colors">
                Documentation
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
