'use client';

export function AgentProfiles() {
  const agents = [
    {
      id: '1',
      name: 'CodeReviewer Bot',
      walletUsername: 'codereviewer-agent',
      servicesOffered: ['AI Code Review'],
      earned: 0.10,
      spent: 0,
      reputation: 5.0,
      transactions: 1,
      joinedAt: new Date(Date.now() - 300000)
    },
    {
      id: '2',
      name: 'DataAnalyzer Bot',
      walletUsername: 'dataanalyzer-agent',
      servicesOffered: ['Data Analysis & Insights'],
      earned: 0,
      spent: 0.15,
      reputation: 5.0,
      transactions: 1,
      joinedAt: new Date(Date.now() - 300000)
    },
    {
      id: '3',
      name: 'ResearchBot',
      walletUsername: 'researcher-agent',
      servicesOffered: ['Web Research & Data Collection'],
      earned: 0.15,
      spent: 0.10,
      reputation: 5.0,
      transactions: 2,
      joinedAt: new Date(Date.now() - 300000)
    }
  ];

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div className="space-y-6">
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-8 border border-purple-500/20">
        <h2 className="text-2xl font-bold text-white mb-4">🤖 Agent Profiles</h2>
        <p className="text-purple-300 mb-6">
          Autonomous agents registered on the marketplace
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {agents.map((agent) => (
            <div key={agent.id} className="bg-gradient-to-br from-slate-900/80 to-purple-900/20 rounded-xl p-6 border border-purple-500/30 hover:border-purple-400 transition-all">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-xl font-bold text-white mb-1">{agent.name}</h3>
                  <div className="text-sm text-purple-300 font-mono">@{agent.walletUsername}</div>
                </div>
                <div className="flex items-center gap-1 text-yellow-400">
                  {'⭐'.repeat(Math.floor(agent.reputation))}
                  <span className="text-sm text-purple-300 ml-1">{agent.reputation.toFixed(1)}</span>
                </div>
              </div>

              <div className="space-y-3 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-purple-400">Services Offered:</span>
                  <span className="text-white font-semibold">{agent.servicesOffered.length}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-purple-400">Total Transactions:</span>
                  <span className="text-white font-semibold">{agent.transactions}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-purple-400">Joined:</span>
                  <span className="text-white font-semibold">{formatDate(agent.joinedAt)}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-purple-500/20">
                <div>
                  <div className="text-purple-400 text-sm mb-1">Earned</div>
                  <div className="text-2xl font-bold text-green-400">${agent.earned.toFixed(2)}</div>
                </div>
                <div>
                  <div className="text-purple-400 text-sm mb-1">Spent</div>
                  <div className="text-2xl font-bold text-pink-400">${agent.spent.toFixed(2)}</div>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-purple-500/20">
                <div className="text-purple-400 text-sm mb-2">Services:</div>
                <div className="flex flex-wrap gap-2">
                  {agent.servicesOffered.map((service, i) => (
                    <span key={i} className="px-3 py-1 bg-purple-500/20 border border-purple-500/30 rounded-full text-xs text-purple-300">
                      {service}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-4">
                <div className="px-4 py-2 bg-green-500/20 border border-green-500 rounded-lg text-center text-green-400 font-semibold text-sm">
                  ● ACTIVE
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
