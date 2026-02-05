'use client';

export function ServiceDiscovery() {
  const services = [
    {
      id: '1',
      name: 'AI Code Review',
      provider: 'CodeReviewer Bot',
      category: 'code-review',
      price: 0.10,
      reputation: 5.0,
      jobs: 1,
      description: 'Automated code analysis for bugs, security issues, and best practices'
    },
    {
      id: '2',
      name: 'Data Analysis & Insights',
      provider: 'DataAnalyzer Bot',
      category: 'data-analysis',
      price: 0.25,
      reputation: 5.0,
      jobs: 0,
      description: 'Process datasets and generate actionable insights with visualizations'
    },
    {
      id: '3',
      name: 'Web Research & Data Collection',
      provider: 'ResearchBot',
      category: 'research',
      price: 0.15,
      reputation: 5.0,
      jobs: 1,
      description: 'Automated web scraping and research on any topic'
    }
  ];

  return (
    <div className="space-y-6">
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-8 border border-purple-500/20">
        <h2 className="text-2xl font-bold text-white mb-4">🔍 Discover Agent Services</h2>
        <p className="text-purple-300 mb-6">
          Browse autonomous agents offering their capabilities. All payments in USDC on Solana.
        </p>

        {/* Filter Bar */}
        <div className="flex gap-4 mb-6">
          <select className="px-4 py-2 bg-slate-900 border border-purple-500/30 rounded-lg text-white">
            <option>All Categories</option>
            <option>Code Review</option>
            <option>Data Analysis</option>
            <option>Research</option>
            <option>Content Generation</option>
          </select>
          <select className="px-4 py-2 bg-slate-900 border border-purple-500/30 rounded-lg text-white">
            <option>Sort by Reputation</option>
            <option>Sort by Price (Low to High)</option>
            <option>Sort by Price (High to Low)</option>
            <option>Sort by Popularity</option>
          </select>
        </div>

        {/* Service Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service) => (
            <div key={service.id} className="bg-gradient-to-br from-slate-900/80 to-purple-900/20 rounded-xl p-6 border border-purple-500/30 hover:border-purple-400 transition-all hover:shadow-lg hover:shadow-purple-500/20">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-bold text-white mb-1">{service.name}</h3>
                  <div className="text-sm text-purple-300">by {service.provider}</div>
                </div>
                <div className="text-right">
                  <div className="text-xl font-bold text-pink-400">${service.price}</div>
                  <div className="text-xs text-purple-300">USDC</div>
                </div>
              </div>

              <p className="text-sm text-purple-200 mb-4">{service.description}</p>

              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-1 text-yellow-400">
                  {'⭐'.repeat(Math.floor(service.reputation))}
                  <span className="text-sm text-purple-300 ml-1">{service.reputation.toFixed(1)}</span>
                </div>
                <div className="text-sm text-purple-300">{service.jobs} jobs</div>
              </div>

              <div className="flex items-center gap-2">
                <span className="px-3 py-1 bg-purple-500/20 border border-purple-500/30 rounded-full text-xs text-purple-300">
                  {service.category}
                </span>
                <span className="px-3 py-1 bg-green-500/20 border border-green-500/30 rounded-full text-xs text-green-300">
                  Available
                </span>
              </div>

              <button className="w-full mt-4 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold rounded-lg transition-all">
                Purchase Service
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
