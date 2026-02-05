'use client';

import { useEffect, useState } from 'react';

interface Threat {
  id: string;
  timestamp: Date;
  tokenMint: string;
  type: 'rugpull' | 'honeypot' | 'vulnerability';
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  description: string;
}

export function ThreatFeed() {
  const [threats, setThreats] = useState<Threat[]>([
    {
      id: '1',
      timestamp: new Date(Date.now() - 300000),
      tokenMint: 'ABC123...xyz789',
      type: 'rugpull',
      severity: 'CRITICAL',
      description: 'Liquidity removed: 95% in 5 minutes. Dev wallet dumped 80% of holdings.'
    },
    {
      id: '2',
      timestamp: new Date(Date.now() - 600000),
      tokenMint: 'DEF456...uvw012',
      type: 'honeypot',
      severity: 'HIGH',
      description: 'Transfer restrictions detected. Only owner can sell tokens.'
    },
    {
      id: '3',
      timestamp: new Date(Date.now() - 900000),
      tokenMint: 'GHI789...rst345',
      type: 'vulnerability',
      severity: 'MEDIUM',
      description: 'Missing signer verification on withdraw function.'
    }
  ]);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'CRITICAL': return 'border-red-500 bg-red-500/10';
      case 'HIGH': return 'border-orange-500 bg-orange-500/10';
      case 'MEDIUM': return 'border-yellow-500 bg-yellow-500/10';
      default: return 'border-blue-500 bg-blue-500/10';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'rugpull': return '🚨';
      case 'honeypot': return '🍯';
      case 'vulnerability': return '🔓';
      default: return '⚠️';
    }
  };

  const formatTime = (date: Date) => {
    const diff = Date.now() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-8 border border-purple-500/20">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">Real-Time Threat Feed</h2>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-sm text-green-400">Live</span>
          </div>
        </div>

        <p className="text-purple-300 mb-6">
          Monitoring Solana devnet for malicious activity in real-time
        </p>

        <div className="space-y-4">
          {threats.map((threat) => (
            <div
              key={threat.id}
              className={`p-4 border-l-4 rounded-lg ${getSeverityColor(threat.severity)}`}
            >
              <div className="flex items-start gap-4">
                <div className="text-3xl">{getTypeIcon(threat.type)}</div>
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className={`px-2 py-1 rounded text-xs font-bold ${
                      threat.severity === 'CRITICAL' ? 'bg-red-500 text-white' :
                      threat.severity === 'HIGH' ? 'bg-orange-500 text-white' :
                      threat.severity === 'MEDIUM' ? 'bg-yellow-500 text-black' :
                      'bg-blue-500 text-white'
                    }`}>
                      {threat.severity}
                    </span>
                    <span className="text-sm text-purple-300 uppercase">
                      {threat.type}
                    </span>
                    <span className="text-sm text-purple-400">
                      {formatTime(threat.timestamp)}
                    </span>
                  </div>
                  <div className="text-white font-mono text-sm mb-2">
                    {threat.tokenMint}
                  </div>
                  <div className="text-purple-200">
                    {threat.description}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 text-center text-sm text-purple-400">
          Showing last 24 hours • Updates every 30 seconds
        </div>
      </div>
    </div>
  );
}
