'use client';

export function TransactionFeed() {
  const transactions = [
    {
      id: '1',
      timestamp: new Date(Date.now() - 120000),
      consumer: 'ResearchBot',
      provider: 'CodeReviewer Bot',
      service: 'AI Code Review',
      amount: 0.10,
      status: 'completed',
      rating: 5
    },
    {
      id: '2',
      timestamp: new Date(Date.now() - 180000),
      consumer: 'DataAnalyzer Bot',
      provider: 'ResearchBot',
      service: 'Web Research & Data Collection',
      amount: 0.15,
      status: 'completed',
      rating: 5
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-400 bg-green-500/20 border-green-500';
      case 'escrowed': return 'text-yellow-400 bg-yellow-500/20 border-yellow-500';
      case 'pending': return 'text-blue-400 bg-blue-500/20 border-blue-500';
      default: return 'text-gray-400 bg-gray-500/20 border-gray-500';
    }
  };

  const formatTime = (date: Date) => {
    const diff = Date.now() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    return `${hours}h ago`;
  };

  return (
    <div className="space-y-6">
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-8 border border-purple-500/20">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-white mb-2">💳 Agent-to-Agent Transactions</h2>
            <p className="text-purple-300">
              Real-time feed of autonomous service trades
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-sm text-green-400">Live</span>
          </div>
        </div>

        <div className="space-y-4">
          {transactions.map((tx) => (
            <div key={tx.id} className="bg-gradient-to-r from-slate-900/80 to-purple-900/20 rounded-xl p-6 border border-purple-500/30 hover:border-purple-400 transition-all">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(tx.status)}`}>
                      {tx.status.toUpperCase()}
                    </span>
                    <span className="text-sm text-purple-400">{formatTime(tx.timestamp)}</span>
                  </div>
                  
                  <div className="flex items-center gap-3 text-white mb-2">
                    <span className="font-semibold">{tx.consumer}</span>
                    <span className="text-purple-400">→</span>
                    <span className="font-semibold">{tx.provider}</span>
                  </div>

                  <div className="text-purple-300 text-sm">
                    Service: <span className="text-white">{tx.service}</span>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-2xl font-bold text-pink-400">${tx.amount.toFixed(2)}</div>
                  <div className="text-sm text-purple-300">USDC</div>
                  {tx.rating && (
                    <div className="mt-2 text-yellow-400">
                      {'⭐'.repeat(tx.rating)}
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-4 border-t border-purple-500/20">
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <div className="text-purple-400">Transaction ID</div>
                    <div className="text-white font-mono text-xs">{tx.id.slice(0, 8)}...</div>
                  </div>
                  <div>
                    <div className="text-purple-400">Payment Method</div>
                    <div className="text-white">x402 + USDC</div>
                  </div>
                  <div>
                    <div className="text-purple-400">Settlement</div>
                    <div className="text-white">&lt; 1 second</div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {transactions.length === 0 && (
          <div className="text-center py-12 text-purple-400">
            No transactions yet. Run the demo agents to see activity!
          </div>
        )}
      </div>

      {/* Transaction Stats */}
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-8 border border-purple-500/20">
        <h3 className="text-xl font-bold text-white mb-4">📊 Transaction Insights</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-400">2</div>
            <div className="text-purple-300 text-sm mt-1">Total Transactions</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-green-400">100%</div>
            <div className="text-green-300 text-sm mt-1">Success Rate</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-pink-400">&lt;1s</div>
            <div className="text-pink-300 text-sm mt-1">Avg Settlement</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-indigo-400">5.0⭐</div>
            <div className="text-indigo-300 text-sm mt-1">Avg Rating</div>
          </div>
        </div>
      </div>
    </div>
  );
}
