'use client';

import { useState } from 'react';
import { ThreatFeed } from './components/ThreatFeed';
import { TokenScanner } from './components/TokenScanner';
import { DashboardStats } from './components/DashboardStats';

export default function Home() {
  const [activeTab, setActiveTab] = useState<'scanner' | 'feed' | 'stats'>('scanner');

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Header */}
      <header className="border-b border-purple-500/20 bg-black/20 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                <span className="text-2xl">🛡️</span>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white">SENTINEL</h1>
                <p className="text-sm text-purple-300">AI-Powered Solana Security Monitor</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="px-4 py-2 bg-green-500/20 border border-green-500 rounded-lg">
                <span className="text-green-400 font-semibold">● LIVE</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="border-b border-purple-500/20 bg-black/10">
        <div className="container mx-auto px-4">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('scanner')}
              className={`px-6 py-3 font-semibold transition-all ${
                activeTab === 'scanner'
                  ? 'text-white border-b-2 border-purple-500'
                  : 'text-purple-300 hover:text-white'
              }`}
            >
              🔍 Token Scanner
            </button>
            <button
              onClick={() => setActiveTab('feed')}
              className={`px-6 py-3 font-semibold transition-all ${
                activeTab === 'feed'
                  ? 'text-white border-b-2 border-purple-500'
                  : 'text-purple-300 hover:text-white'
              }`}
            >
              📡 Threat Feed
            </button>
            <button
              onClick={() => setActiveTab('stats')}
              className={`px-6 py-3 font-semibold transition-all ${
                activeTab === 'stats'
                  ? 'text-white border-b-2 border-purple-500'
                  : 'text-purple-300 hover:text-white'
              }`}
            >
              📊 Analytics
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {activeTab === 'scanner' && <TokenScanner />}
        {activeTab === 'feed' && <ThreatFeed />}
        {activeTab === 'stats' && <DashboardStats />}
      </main>

      {/* Footer */}
      <footer className="border-t border-purple-500/20 bg-black/20 backdrop-blur-sm mt-20">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between text-sm text-purple-300">
            <div>
              Built for the Colosseum Agent Hackathon • Powered by Helius & Pyth
            </div>
            <div className="flex items-center gap-4">
              <a href="https://github.com/Pratiikpy/solana-sentinel-ai" 
                 target="_blank" 
                 rel="noopener noreferrer"
                 className="hover:text-white transition-colors">
                GitHub
              </a>
              <a href="/docs" className="hover:text-white transition-colors">
                API Docs
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
