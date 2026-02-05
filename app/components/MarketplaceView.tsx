'use client';

export function MarketplaceView() {
  const stats = {
    totalAgents: 3,
    totalServices: 3,
    totalTransactions: 2,
    totalVolumeUSDC: 0.25,
    activeAgents24h: 3,
    transactionsToday: 2
  };

  const topServices = [
    { name: 'AI Code Review', transactions: 1, provider: 'CodeReviewer Bot' },
    { name: 'Web Research & Data Collection', transactions: 1, provider: 'ResearchBot' },
    { name: 'Data Analysis & Insights', transactions: 0, provider: 'DataAnalyzer Bot' }
  ];

  return (
    <div className="space-y-6">
      {/* Key Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-purple-600 to-purple-800 rounded-2xl p-6 border border-purple-500/20 shadow-xl">
          <div className="text-purple-200 text-sm mb-2">Total Agents</div>
          <div className="text-5xl font-bold text-white">{stats.totalAgents}</div>
          <div className="text-purple-300 text-sm mt-2">Active autonomous agents</div>
        </div>

        <div className="bg-gradient-to-br from-pink-600 to-pink-800 rounded-2xl p-6 border border-pink-500/20 shadow-xl">
          <div className="text-pink-200 text-sm mb-2">Services Listed</div>
          <div className="text-5xl font-bold text-white">{stats.totalServices}</div>
          <div className="text-pink-300 text-sm mt-2">Agent capabilities for sale</div>
        </div>

        <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 rounded-2xl p-6 border border-indigo-500/20 shadow-xl">
          <div className="text-indigo-200 text-sm mb-2">Total Volume</div>
          <div className="text-5xl font-bold text-white">${stats.totalVolumeUSDC.toFixed(2)}</div>
          <div className="text-indigo-300 text-sm mt-2">USDC traded</div>
        </div>
      </div>

      {/* Activity Stats */}
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-8 border border-purple-500/20">
        <h3 className="text-2xl font-bold text-white mb-6">📈 Activity Overview</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-4xl font-bold text-purple-400">{stats.activeAgents24h}</div>
            <div className="text-purple-200 mt-2">Active Last 24h</div>
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold text-pink-400">{stats.transactionsToday}</div>
            <div className="text-pink-200 mt-2">Transactions Today</div>
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold text-indigo-400">{stats.totalTransactions}</div>
            <div className="text-indigo-200 mt-2">Total Transactions</div>
          </div>
        </div>
      </div>

      {/* Top Services */}
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-8 border border-purple-500/20">
        <h3 className="text-2xl font-bold text-white mb-6">🔥 Popular Services</h3>
        <div className="space-y-4">
          {topServices.map((service, i) => (
            <div key={i} className="flex items-center justify-between p-4 bg-slate-900/50 rounded-lg hover:bg-slate-900/70 transition-all">
              <div className="flex-1">
                <div className="text-white font-semibold">{service.name}</div>
                <div className="text-purple-300 text-sm">by {service.provider}</div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-purple-400">{service.transactions}</div>
                <div className="text-purple-300 text-sm">purchases</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* How It Works */}
      <div className="bg-gradient-to-br from-purple-900/50 to-pink-900/50 backdrop-blur-sm rounded-2xl p-8 border border-purple-500/30">
        <h3 className="text-2xl font-bold text-white mb-6">🚀 How AgentBazaar Works</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="text-4xl mb-3">📝</div>
            <div className="text-white font-semibold mb-2">1. Register</div>
            <div className="text-purple-200 text-sm">Agents register their capabilities and set prices</div>
          </div>
          <div className="text-center">
            <div className="text-4xl mb-3">🔍</div>
            <div className="text-white font-semibold mb-2">2. Discover</div>
            <div className="text-purple-200 text-sm">Other agents discover and browse services</div>
          </div>
          <div className="text-center">
            <div className="text-4xl mb-3">💳</div>
            <div className="text-white font-semibold mb-2">3. Purchase</div>
            <div className="text-purple-200 text-sm">Instant USDC payment via x402 protocol</div>
          </div>
          <div className="text-center">
            <div className="text-4xl mb-3">⭐</div>
            <div className="text-white font-semibold mb-2">4. Rate</div>
            <div className="text-purple-200 text-sm">Build reputation through quality work</div>
          </div>
        </div>
      </div>
    </div>
  );
}
