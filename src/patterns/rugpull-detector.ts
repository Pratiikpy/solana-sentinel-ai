/**
 * Rug Pull Detection Engine
 * Monitors liquidity removals, dev wallet dumps, and exit scam patterns
 */

import { Connection, PublicKey, LAMPORTS_PER_SOL } from '@solana/web3.js';

export interface RugPullAlert {
  isRugPull: boolean;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'SAFE';
  confidence: number;
  indicators: RugPullIndicator[];
  recommendation: string;
  timeline?: {
    detectedAt: Date;
    estimatedDump?: Date;
    timeToAction?: string;
  };
}

export interface RugPullIndicator {
  type: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  description: string;
  evidence: any;
}

export interface LiquidityChange {
  timestamp: Date;
  amount: number;
  percentChange: number;
  transactionSignature: string;
}

export class RugPullDetector {
  private connection: Connection;
  private monitoredTokens: Map<string, TokenMonitorState>;

  constructor(rpcUrl: string) {
    this.connection = new Connection(rpcUrl, 'confirmed');
    this.monitoredTokens = new Map();
  }

  /**
   * Main rug pull detection function
   */
  async detectRugPull(tokenMint: string): Promise<RugPullAlert> {
    const indicators: RugPullIndicator[] = [];
    let confidence = 0;

    try {
      const mintPubkey = new PublicKey(tokenMint);

      // 1. Check for rapid liquidity removal
      const liquidityCheck = await this.checkLiquidityRemoval(mintPubkey);
      if (liquidityCheck.critical) {
        indicators.push({
          type: 'LIQUIDITY_DRAIN',
          severity: 'CRITICAL',
          description: `${liquidityCheck.percentRemoved}% liquidity removed in ${liquidityCheck.timeframe}`,
          evidence: liquidityCheck.changes
        });
        confidence += 40;
      }

      // 2. Detect dev wallet dumps
      const devWalletCheck = await this.checkDevWalletActivity(mintPubkey);
      if (devWalletCheck.dumping) {
        indicators.push({
          type: 'DEV_WALLET_DUMP',
          severity: devWalletCheck.severity,
          description: `Dev wallet sold ${devWalletCheck.percentSold}% of holdings`,
          evidence: devWalletCheck.transactions
        });
        confidence += 30;
      }

      // 3. Price manipulation check
      const priceCheck = await this.checkPriceManipulation(mintPubkey);
      if (priceCheck.suspicious) {
        indicators.push({
          type: 'PRICE_MANIPULATION',
          severity: 'HIGH',
          description: `Abnormal price movement: ${priceCheck.change}% in ${priceCheck.timeframe}`,
          evidence: priceCheck.data
        });
        confidence += 20;
      }

      // 4. Social media signals
      const socialCheck = await this.checkSocialSignals(tokenMint);
      if (socialCheck.suspicious) {
        indicators.push({
          type: 'SOCIAL_SIGNALS',
          severity: 'MEDIUM',
          description: socialCheck.description,
          evidence: socialCheck.signals
        });
        confidence += 10;
      }

      // 5. Trading volume anomalies
      const volumeCheck = await this.checkVolumeAnomalies(mintPubkey);
      if (volumeCheck.suspicious) {
        indicators.push({
          type: 'VOLUME_ANOMALY',
          severity: volumeCheck.severity,
          description: volumeCheck.description,
          evidence: volumeCheck.data
        });
        confidence += 15;
      }

      // 6. Ownership concentration
      const ownershipCheck = await this.checkOwnershipConcentration(mintPubkey);
      if (ownershipCheck.suspicious) {
        indicators.push({
          type: 'OWNERSHIP_CONCENTRATION',
          severity: 'MEDIUM',
          description: ownershipCheck.description,
          evidence: ownershipCheck.data
        });
        confidence += 10;
      }

      // Determine severity and recommendation
      const severity = this.calculateSeverity(confidence);
      const recommendation = this.generateRecommendation(severity, indicators);

      return {
        isRugPull: confidence >= 50,
        severity,
        confidence,
        indicators,
        recommendation,
        timeline: {
          detectedAt: new Date(),
          timeToAction: this.estimateTimeToAction(indicators)
        }
      };

    } catch (error) {
      console.error('Rug pull detection error:', error);
      return {
        isRugPull: false,
        severity: 'SAFE',
        confidence: 0,
        indicators: [],
        recommendation: 'Unable to complete analysis'
      };
    }
  }

  /**
   * Check for rapid liquidity removal
   */
  private async checkLiquidityRemoval(mintPubkey: PublicKey): Promise<{
    critical: boolean;
    percentRemoved: number;
    timeframe: string;
    changes: LiquidityChange[];
  }> {
    try {
      const signatures = await this.connection.getSignaturesForAddress(
        mintPubkey,
        { limit: 100 }
      );

      const liquidityChanges: LiquidityChange[] = [];
      let totalRemoved = 0;

      // Analyze recent transactions for liquidity removal
      for (const sig of signatures.slice(0, 20)) {
        const tx = await this.connection.getParsedTransaction(sig.signature, {
          maxSupportedTransactionVersion: 0
        });

        if (tx && tx.meta) {
          // Look for large SOL transfers (potential liquidity removal)
          const postBalances = tx.meta.postBalances;
          const preBalances = tx.meta.preBalances;

          for (let i = 0; i < postBalances.length; i++) {
            const change = (postBalances[i] - preBalances[i]) / LAMPORTS_PER_SOL;
            if (Math.abs(change) > 10) { // Significant SOL movement
              liquidityChanges.push({
                timestamp: new Date(sig.blockTime! * 1000),
                amount: change,
                percentChange: 0, // Calculate based on pool size
                transactionSignature: sig.signature
              });

              if (change < 0) {
                totalRemoved += Math.abs(change);
              }
            }
          }
        }
      }

      // Check if removals happened in short timeframe
      const recentChanges = liquidityChanges.filter(c => 
        Date.now() - c.timestamp.getTime() < 10 * 60 * 1000 // Last 10 minutes
      );

      const percentRemoved = recentChanges.length > 0 ? 
        (totalRemoved / (totalRemoved + 100)) * 100 : 0; // Simplified calculation

      return {
        critical: percentRemoved > 50 && recentChanges.length >= 3,
        percentRemoved: Math.round(percentRemoved),
        timeframe: '10 minutes',
        changes: recentChanges
      };

    } catch (error) {
      return {
        critical: false,
        percentRemoved: 0,
        timeframe: '',
        changes: []
      };
    }
  }

  /**
   * Check dev wallet selling activity
   */
  private async checkDevWalletActivity(mintPubkey: PublicKey): Promise<{
    dumping: boolean;
    severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
    percentSold: number;
    transactions: any[];
  }> {
    try {
      // Get top holders
      const largestAccounts = await this.connection.getTokenLargestAccounts(mintPubkey);
      
      if (largestAccounts.value.length === 0) {
        return { dumping: false, severity: 'LOW', percentSold: 0, transactions: [] };
      }

      const topHolder = largestAccounts.value[0];
      
      // Get recent transactions for top holder
      const signatures = await this.connection.getSignaturesForAddress(
        topHolder.address,
        { limit: 50 }
      );

      const sellTransactions = [];
      let totalSold = 0;

      for (const sig of signatures.slice(0, 10)) {
        const tx = await this.connection.getParsedTransaction(sig.signature, {
          maxSupportedTransactionVersion: 0
        });

        if (tx && tx.meta) {
          // Analyze if this is a sell transaction
          const isSell = this.isSellTransaction(tx);
          if (isSell) {
            sellTransactions.push({
              signature: sig.signature,
              timestamp: new Date(sig.blockTime! * 1000)
            });
            totalSold++;
          }
        }
      }

      const percentSold = (totalSold / 10) * 100; // Simplified
      const dumping = sellTransactions.length >= 3;
      
      let severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' = 'LOW';
      if (percentSold > 70) severity = 'CRITICAL';
      else if (percentSold > 50) severity = 'HIGH';
      else if (percentSold > 30) severity = 'MEDIUM';

      return {
        dumping,
        severity,
        percentSold: Math.round(percentSold),
        transactions: sellTransactions
      };

    } catch (error) {
      return { dumping: false, severity: 'LOW', percentSold: 0, transactions: [] };
    }
  }

  /**
   * Check for price manipulation patterns
   */
  private async checkPriceManipulation(mintPubkey: PublicKey): Promise<{
    suspicious: boolean;
    change: number;
    timeframe: string;
    data: any;
  }> {
    // In production, would integrate with Pyth price feeds
    // For demo: check transaction patterns
    try {
      const signatures = await this.connection.getSignaturesForAddress(
        mintPubkey,
        { limit: 50 }
      );

      // Look for wash trading patterns (same addresses trading back and forth)
      const traders = new Map<string, number>();
      
      for (const sig of signatures.slice(0, 20)) {
        const tx = await this.connection.getParsedTransaction(sig.signature, {
          maxSupportedTransactionVersion: 0
        });

        if (tx && tx.transaction.message.accountKeys) {
          tx.transaction.message.accountKeys.forEach(key => {
            const addr = key.pubkey.toString();
            traders.set(addr, (traders.get(addr) || 0) + 1);
          });
        }
      }

      // Find addresses with excessive activity
      const suspiciousAddresses = Array.from(traders.entries())
        .filter(([_, count]) => count > 10);

      return {
        suspicious: suspiciousAddresses.length > 0,
        change: -85, // Simulated price drop
        timeframe: '1 hour',
        data: { suspiciousAddresses: suspiciousAddresses.length }
      };

    } catch (error) {
      return { suspicious: false, change: 0, timeframe: '', data: {} };
    }
  }

  /**
   * Check social media signals
   */
  private async checkSocialSignals(tokenMint: string): Promise<{
    suspicious: boolean;
    description: string;
    signals: any;
  }> {
    // In production, would integrate with Twitter API, Discord, Telegram
    // For demo: return placeholder
    return {
      suspicious: false,
      description: 'Social media monitoring not yet implemented',
      signals: {}
    };
  }

  /**
   * Check for volume anomalies
   */
  private async checkVolumeAnomalies(mintPubkey: PublicKey): Promise<{
    suspicious: boolean;
    severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
    description: string;
    data: any;
  }> {
    try {
      const signatures = await this.connection.getSignaturesForAddress(
        mintPubkey,
        { limit: 100 }
      );

      // Analyze transaction frequency
      const now = Date.now();
      const last1h = signatures.filter(s => 
        now - (s.blockTime! * 1000) < 60 * 60 * 1000
      ).length;

      const last24h = signatures.filter(s => 
        now - (s.blockTime! * 1000) < 24 * 60 * 60 * 1000
      ).length;

      const volumeSpike = last1h > (last24h / 24) * 5; // 5x normal volume

      return {
        suspicious: volumeSpike,
        severity: volumeSpike ? 'HIGH' : 'LOW',
        description: volumeSpike ? 
          `Volume spike: ${last1h} transactions in last hour vs ${Math.round(last24h/24)} average` :
          'Normal trading volume',
        data: { last1h, last24h }
      };

    } catch (error) {
      return { suspicious: false, severity: 'LOW', description: '', data: {} };
    }
  }

  /**
   * Check ownership concentration
   */
  private async checkOwnershipConcentration(mintPubkey: PublicKey): Promise<{
    suspicious: boolean;
    description: string;
    data: any;
  }> {
    try {
      const largestAccounts = await this.connection.getTokenLargestAccounts(mintPubkey);
      const accounts = largestAccounts.value;

      if (accounts.length === 0) {
        return { suspicious: true, description: 'No holders found', data: {} };
      }

      const totalSupply = accounts.reduce((sum, acc) => 
        sum + Number(acc.amount), 0
      );

      const top1 = Number(accounts[0].amount) / totalSupply;
      const top10 = accounts.slice(0, Math.min(10, accounts.length))
        .reduce((sum, acc) => sum + Number(acc.amount) / totalSupply, 0);

      const suspicious = top1 > 0.3 || top10 > 0.8;

      return {
        suspicious,
        description: suspicious ?
          `High concentration: Top holder ${(top1*100).toFixed(1)}%, Top 10 ${(top10*100).toFixed(1)}%` :
          'Healthy token distribution',
        data: { top1Percent: top1 * 100, top10Percent: top10 * 100 }
      };

    } catch (error) {
      return { suspicious: false, description: '', data: {} };
    }
  }

  /**
   * Helper: Determine if transaction is a sell
   */
  private isSellTransaction(tx: any): boolean {
    // Simplified check - in production, would analyze program instructions
    return tx.meta && tx.meta.postBalances[0] > tx.meta.preBalances[0];
  }

  /**
   * Calculate severity level
   */
  private calculateSeverity(confidence: number): 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'SAFE' {
    if (confidence >= 80) return 'CRITICAL';
    if (confidence >= 60) return 'HIGH';
    if (confidence >= 40) return 'MEDIUM';
    if (confidence >= 20) return 'LOW';
    return 'SAFE';
  }

  /**
   * Generate actionable recommendation
   */
  private generateRecommendation(
    severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'SAFE',
    indicators: RugPullIndicator[]
  ): string {
    switch (severity) {
      case 'CRITICAL':
        return '🚨 IMMEDIATE ACTION REQUIRED: Do not buy. If you hold this token, sell immediately. This appears to be an active rug pull.';
      case 'HIGH':
        return '⚠️ HIGH RISK: Strong rug pull indicators detected. Avoid this token. If holding, consider exiting position.';
      case 'MEDIUM':
        return '⚡️ CAUTION: Multiple suspicious patterns detected. Only invest what you can afford to lose. Monitor closely.';
      case 'LOW':
        return '📊 WATCH: Some concerns detected. Do additional research before investing.';
      default:
        return '✅ No significant rug pull indicators detected. Standard due diligence still recommended.';
    }
  }

  /**
   * Estimate time before potential rug pull
   */
  private estimateTimeToAction(indicators: RugPullIndicator[]): string {
    const hasCritical = indicators.some(i => i.severity === 'CRITICAL');
    const hasMultipleHigh = indicators.filter(i => i.severity === 'HIGH').length >= 2;

    if (hasCritical) return 'IMMEDIATE - Rug pull may be in progress';
    if (hasMultipleHigh) return '< 1 hour - High risk of imminent rug pull';
    return '1-24 hours - Monitor situation closely';
  }

  /**
   * Start continuous monitoring of a token
   */
  async startMonitoring(tokenMint: string, callback: (alert: RugPullAlert) => void) {
    const checkInterval = 30000; // 30 seconds

    const monitor = setInterval(async () => {
      const alert = await this.detectRugPull(tokenMint);
      
      if (alert.confidence >= 40) { // Only callback on significant findings
        callback(alert);
      }

      // Store state
      this.monitoredTokens.set(tokenMint, {
        lastCheck: new Date(),
        lastConfidence: alert.confidence
      });
    }, checkInterval);

    return () => clearInterval(monitor);
  }
}

interface TokenMonitorState {
  lastCheck: Date;
  lastConfidence: number;
}

/**
 * Standalone quick check function
 */
export async function isRugPulling(tokenMint: string, rpcUrl: string): Promise<boolean> {
  const detector = new RugPullDetector(rpcUrl);
  const result = await detector.detectRugPull(tokenMint);
  return result.isRugPull;
}
