'use client';

export function DashboardStats() {
  const stats = {
    totalScans: 1247,
    threatsDetected: 89,
    honeypots: 34,
    rugPulls: 28,
    vulnerabilities: 27,
    tokensBlacklisted: 71,
    uptime: '99.8%'
  };

  const recentActivity = [
    { label: 'Scans Today', value: 156 },
    { label: 'Threats Today', value: 12 },
    { label: 'Active Monitors', value: 43 }
  ];

  const topThreats = [
    { type: 'Honeypot', count: 34, percentage: 38 },
    { type: 'Rug Pull', count: 28, percentage: 31 },
    { type: 'Smart Contract Vuln', count: 27, percentage: 31 }
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-purple-600 to-purple-800 rounded-2xl p-6 border border-purple-500/20">
          <div className="text-purple-200 text-sm mb-2">Total Scans</div>
          <div className="text-4xl font-bold text-white">{stats.totalScans}</div>
        </div>
        <div className="bg-gradient-to-br from-red-600 to-red-800 rounded-2xl p-6 border border-red-500/20">
          <div className="text-red-200 text-sm mb-2">Threats Detected</div>
          <div className="text-4xl font-bold text-white">{stats.threatsDetected}</div>
        </div>
        <div className="bg-gradient-to-br from-orange-600 to-orange-800 rounded-2xl p-6 border border-orange-500/20">
          <div className="text-orange-200 text-sm mb-2">Tokens Blacklisted</div>
          <div className="text-4xl font-bold text-white">{stats.tokensBlacklisted}</div>
        </div>
        <div className="bg-gradient-to-br from-green-600 to-green-800 rounded-2xl p-6 border border-green-500/20">
          <div className="text-green-200 text-sm mb-2">System Uptime</div>
          <div className="text-4xl font-bold text-white">{stats.uptime}</div>
        </div>
      </div>

      {/* Threat Distribution */}
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-8 border border-purple-500/20">
        <h3 className="text-2xl font-bold text-white mb-6">Threat Distribution</h3>
        <div className="space-y-4">
          {topThreats.map((threat, i) => (
            <div key={i}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-purple-200">{threat.type}</span>
                <span className="text-white font-semibold">{threat.count}</span>
              </div>
              <div className="h-3 bg-slate-900 rounded-full overflow-hidden">
                <div
                  className={`h-full ${
                    i === 0 ? 'bg-gradient-to-r from-orange-500 to-red-500' :
                    i === 1 ? 'bg-gradient-to-r from-red-500 to-pink-500' :
                    'bg-gradient-to-r from-yellow-500 to-orange-500'
                  }`}
                  style={{ width: `${threat.percentage}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {recentActivity.map((item, i) => (
          <div key={i} className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-purple-500/20">
            <div className="text-purple-300 text-sm mb-2">{item.label}</div>
            <div className="text-3xl font-bold text-white">{item.value}</div>
          </div>
        ))}
      </div>

      {/* Detection Patterns */}
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-8 border border-purple-500/20">
        <h3 className="text-2xl font-bold text-white mb-6">Detection Capabilities</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-slate-900/50 rounded-lg">
            <div className="text-purple-300 text-sm mb-2">🍯 Honeypot Detection</div>
            <div className="text-white">Transfer restrictions, hidden fees, blacklists</div>
          </div>
          <div className="p-4 bg-slate-900/50 rounded-lg">
            <div className="text-purple-300 text-sm mb-2">🚨 Rug Pull Detection</div>
            <div className="text-white">Liquidity removal, dev wallet dumps, price manipulation</div>
          </div>
          <div className="p-4 bg-slate-900/50 rounded-lg">
            <div className="text-purple-300 text-sm mb-2">🔓 Smart Contract Analysis</div>
            <div className="text-white">Vulnerability scanning, dangerous patterns, bytecode analysis</div>
          </div>
          <div className="p-4 bg-slate-900/50 rounded-lg">
            <div className="text-purple-300 text-sm mb-2">📊 Price Oracle Integration</div>
            <div className="text-white">Pyth Network price feeds for manipulation detection</div>
          </div>
        </div>
      </div>

      {/* API Status */}
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-8 border border-purple-500/20">
        <h3 className="text-2xl font-bold text-white mb-4">System Status</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-purple-200">Helius RPC</span>
            <span className="text-green-400">● Connected</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-purple-200">Pyth Oracles</span>
            <span className="text-green-400">● Connected</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-purple-200">Webhook Server</span>
            <span className="text-green-400">● Running</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-purple-200">Detection Engine</span>
            <span className="text-green-400">● Active</span>
          </div>
        </div>
      </div>
    </div>
  );
}
