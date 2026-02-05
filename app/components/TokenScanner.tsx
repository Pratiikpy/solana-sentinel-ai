'use client';

import { useState } from 'react';

interface ScanResult {
  tokenMint: string;
  overallRisk: string;
  riskScore: number;
  shouldAvoid: boolean;
  summary: string;
  actionableAdvice: string[];
  honeypot: {
    isHoneypot: boolean;
    riskScore: number;
    indicators: string[];
  };
  rugPull: {
    isRugPull: boolean;
    severity: string;
    confidence: number;
    indicators: Array<{
      type: string;
      severity: string;
      description: string;
    }>;
  };
}

export function TokenScanner() {
  const [tokenAddress, setTokenAddress] = useState('');
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [error, setError] = useState('');

  const handleScan = async () => {
    if (!tokenAddress.trim()) {
      setError('Please enter a token address');
      return;
    }

    setScanning(true);
    setError('');
    setResult(null);

    try {
      const response = await fetch('/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tokenMint: tokenAddress })
      });

      if (!response.ok) {
        throw new Error('Scan failed');
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError('Failed to scan token. Please try again.');
      console.error(err);
    } finally {
      setScanning(false);
    }
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'CRITICAL': return 'text-red-500 bg-red-500/20 border-red-500';
      case 'HIGH': return 'text-orange-500 bg-orange-500/20 border-orange-500';
      case 'MEDIUM': return 'text-yellow-500 bg-yellow-500/20 border-yellow-500';
      case 'LOW': return 'text-blue-500 bg-blue-500/20 border-blue-500';
      default: return 'text-green-500 bg-green-500/20 border-green-500';
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Scanner Input */}
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-8 border border-purple-500/20">
        <h2 className="text-2xl font-bold text-white mb-4">Scan Token for Threats</h2>
        <p className="text-purple-300 mb-6">
          Enter a Solana token mint address to analyze for rug pulls, honeypots, and vulnerabilities
        </p>

        <div className="flex gap-4 mb-4">
          <input
            type="text"
            value={tokenAddress}
            onChange={(e) => setTokenAddress(e.target.value)}
            placeholder="Token mint address (e.g., So11111111...)"
            className="flex-1 px-4 py-3 bg-slate-900 border border-purple-500/30 rounded-lg text-white placeholder-purple-300/50 focus:outline-none focus:border-purple-500"
          />
          <button
            onClick={handleScan}
            disabled={scanning}
            className="px-8 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:from-slate-600 disabled:to-slate-600 text-white font-semibold rounded-lg transition-all"
          >
            {scanning ? 'Scanning...' : 'Scan'}
          </button>
        </div>

        {error && (
          <div className="p-4 bg-red-500/20 border border-red-500 rounded-lg text-red-300">
            {error}
          </div>
        )}

        {/* Example Tokens */}
        <div className="mt-4 text-sm text-purple-300">
          <span>Try: </span>
          <button
            onClick={() => setTokenAddress('So11111111111111111111111111111111111111112')}
            className="text-purple-400 hover:text-purple-200 underline"
          >
            SOL
          </button>
          {' • '}
          <button
            onClick={() => setTokenAddress('EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v')}
            className="text-purple-400 hover:text-purple-200 underline"
          >
            USDC
          </button>
        </div>
      </div>

      {/* Scan Results */}
      {result && (
        <div className="mt-8 space-y-6">
          {/* Overall Risk */}
          <div className={`p-6 rounded-2xl border-2 ${getRiskColor(result.overallRisk)}`}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-2xl font-bold">Overall Risk: {result.overallRisk}</h3>
              <div className="text-3xl font-bold">{result.riskScore}/100</div>
            </div>
            <p className="text-lg mb-4">{result.summary}</p>
            <div className="px-4 py-2 bg-black/30 rounded-lg inline-block font-semibold">
              {result.shouldAvoid ? '❌ AVOID THIS TOKEN' : '✅ PROCEED WITH CAUTION'}
            </div>
          </div>

          {/* Honeypot Analysis */}
          <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-purple-500/20">
            <h3 className="text-xl font-bold text-white mb-4">
              🍯 Honeypot Analysis
            </h3>
            <div className="flex items-center gap-4 mb-4">
              <div className={`px-4 py-2 rounded-lg font-semibold ${
                result.honeypot.isHoneypot 
                  ? 'bg-red-500/20 text-red-400 border border-red-500' 
                  : 'bg-green-500/20 text-green-400 border border-green-500'
              }`}>
                {result.honeypot.isHoneypot ? '⛔️ HONEYPOT DETECTED' : '✅ No Honeypot'}
              </div>
              <div className="text-purple-300">
                Score: {result.honeypot.riskScore}/100
              </div>
            </div>
            {result.honeypot.indicators.length > 0 && (
              <div className="space-y-2">
                <div className="text-sm text-purple-400 font-semibold mb-2">Indicators:</div>
                {result.honeypot.indicators.map((indicator, i) => (
                  <div key={i} className="flex items-start gap-2 text-sm text-purple-200">
                    <span className="text-red-400 mt-0.5">▸</span>
                    <span>{indicator}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Rug Pull Analysis */}
          <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-purple-500/20">
            <h3 className="text-xl font-bold text-white mb-4">
              🚨 Rug Pull Analysis
            </h3>
            <div className="flex items-center gap-4 mb-4">
              <div className={`px-4 py-2 rounded-lg font-semibold ${
                result.rugPull.isRugPull 
                  ? 'bg-red-500/20 text-red-400 border border-red-500' 
                  : 'bg-green-500/20 text-green-400 border border-green-500'
              }`}>
                {result.rugPull.isRugPull ? '🚨 RUG PULL RISK' : '✅ No Immediate Risk'}
              </div>
              <div className="text-purple-300">
                Severity: {result.rugPull.severity}
              </div>
              <div className="text-purple-300">
                Confidence: {result.rugPull.confidence}%
              </div>
            </div>
            {result.rugPull.indicators.length > 0 && (
              <div className="space-y-3">
                <div className="text-sm text-purple-400 font-semibold mb-2">Indicators:</div>
                {result.rugPull.indicators.map((indicator, i) => (
                  <div key={i} className="p-3 bg-slate-900/50 rounded-lg">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`px-2 py-0.5 rounded text-xs font-semibold ${
                        indicator.severity === 'CRITICAL' ? 'bg-red-500 text-white' :
                        indicator.severity === 'HIGH' ? 'bg-orange-500 text-white' :
                        indicator.severity === 'MEDIUM' ? 'bg-yellow-500 text-black' :
                        'bg-blue-500 text-white'
                      }`}>
                        {indicator.severity}
                      </span>
                      <span className="text-xs text-purple-400">{indicator.type}</span>
                    </div>
                    <div className="text-sm text-purple-200">{indicator.description}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Actionable Advice */}
          <div className="bg-gradient-to-br from-purple-900/50 to-pink-900/50 backdrop-blur-sm rounded-2xl p-6 border border-purple-500/30">
            <h3 className="text-xl font-bold text-white mb-4">
              💡 Actionable Advice
            </h3>
            <div className="space-y-2">
              {result.actionableAdvice.map((advice, i) => (
                <div key={i} className="flex items-start gap-3 text-white">
                  <span className="text-purple-400 font-bold">{i + 1}.</span>
                  <span>{advice}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
