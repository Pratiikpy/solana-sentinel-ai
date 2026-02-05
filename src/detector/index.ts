/**
 * SENTINEL Main Detection Engine
 * Orchestrates all security checks and generates comprehensive threat reports
 */

import { Connection, PublicKey } from '@solana/web3.js';
import { HoneypotDetector, HoneypotResult } from '../patterns/honeypot-detector';
import { RugPullDetector, RugPullAlert } from '../patterns/rugpull-detector';

export interface ThreatReport {
  tokenMint: string;
  timestamp: Date;
  overallRisk: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'SAFE';
  riskScore: number; // 0-100
  shouldAvoid: boolean;
  
  honeypot: HoneypotResult;
  rugPull: RugPullAlert;
  
  summary: string;
  actionableAdvice: string[];
  technicalDetails: any;
}

export class SentinelDetector {
  private connection: Connection;
  private honeypotDetector: HoneypotDetector;
  private rugPullDetector: RugPullDetector;

  constructor(rpcUrl: string) {
    this.connection = new Connection(rpcUrl, 'confirmed');
    this.honeypotDetector = new HoneypotDetector(rpcUrl);
    this.rugPullDetector = new RugPullDetector(rpcUrl);
  }

  /**
   * Comprehensive security scan of a token
   */
  async scanToken(tokenMint: string): Promise<ThreatReport> {
    console.log(`\n🔍 SENTINEL: Scanning token ${tokenMint}...\n`);

    try {
      // Validate address
      const mintPubkey = new PublicKey(tokenMint);

      // Run all detectors in parallel
      const [honeypotResult, rugPullResult] = await Promise.all([
        this.honeypotDetector.detectHoneypot(tokenMint),
        this.rugPullDetector.detectRugPull(tokenMint)
      ]);

      // Calculate overall risk score
      const overallScore = this.calculateOverallRisk(honeypotResult, rugPullResult);
      const overallRisk = this.categorizeRisk(overallScore);
      const shouldAvoid = overallScore >= 50;

      // Generate summary and advice
      const summary = this.generateSummary(honeypotResult, rugPullResult, overallRisk);
      const advice = this.generateAdvice(honeypotResult, rugPullResult, overallRisk);

      const report: ThreatReport = {
        tokenMint,
        timestamp: new Date(),
        overallRisk,
        riskScore: overallScore,
        shouldAvoid,
        honeypot: honeypotResult,
        rugPull: rugPullResult,
        summary,
        actionableAdvice: advice,
        technicalDetails: {
          honeypotScore: honeypotResult.riskScore,
          rugPullConfidence: rugPullResult.confidence,
          detectorsRun: ['honeypot', 'rugpull']
        }
      };

      // Print report
      this.printReport(report);

      return report;

    } catch (error) {
      console.error('Error during token scan:', error);
      throw error;
    }
  }

  /**
   * Calculate overall risk score from all detectors
   */
  private calculateOverallRisk(
    honeypot: HoneypotResult,
    rugPull: RugPullAlert
  ): number {
    // Weighted average
    const honeypotWeight = 0.4;
    const rugPullWeight = 0.6;

    const score = (
      honeypot.riskScore * honeypotWeight +
      rugPull.confidence * rugPullWeight
    );

    return Math.round(score);
  }

  /**
   * Categorize numerical score into risk level
   */
  private categorizeRisk(score: number): 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'SAFE' {
    if (score >= 80) return 'CRITICAL';
    if (score >= 60) return 'HIGH';
    if (score >= 40) return 'MEDIUM';
    if (score >= 20) return 'LOW';
    return 'SAFE';
  }

  /**
   * Generate human-readable summary
   */
  private generateSummary(
    honeypot: HoneypotResult,
    rugPull: RugPullAlert,
    overallRisk: string
  ): string {
    const parts: string[] = [];

    if (overallRisk === 'CRITICAL' || overallRisk === 'HIGH') {
      parts.push('⛔️ DANGER: This token shows multiple red flags.');
    } else if (overallRisk === 'MEDIUM') {
      parts.push('⚠️ WARNING: This token has concerning indicators.');
    } else if (overallRisk === 'LOW') {
      parts.push('⚡️ CAUTION: Minor risks detected.');
    } else {
      parts.push('✅ This token passes basic security checks.');
    }

    if (honeypot.isHoneypot) {
      parts.push(`Honeypot indicators: ${honeypot.indicators.length} found.`);
    }

    if (rugPull.isRugPull) {
      parts.push(`Rug pull risk: ${rugPull.severity} severity.`);
    }

    return parts.join(' ');
  }

  /**
   * Generate actionable advice
   */
  private generateAdvice(
    honeypot: HoneypotResult,
    rugPull: RugPullAlert,
    overallRisk: string
  ): string[] {
    const advice: string[] = [];

    if (overallRisk === 'CRITICAL') {
      advice.push('🚨 DO NOT INTERACT with this token under any circumstances');
      advice.push('If you currently hold this token, consider selling immediately');
      advice.push('Report this token to the community');
    } else if (overallRisk === 'HIGH') {
      advice.push('⚠️ Strongly recommend avoiding this token');
      advice.push('If you still want to proceed, only risk what you can afford to lose');
      advice.push('Set stop-loss orders and monitor constantly');
    } else if (overallRisk === 'MEDIUM') {
      advice.push('⚡️ Exercise extreme caution');
      advice.push('Verify the team and project before investing');
      advice.push('Start with a small test transaction');
      advice.push('Keep position size minimal');
    } else if (overallRisk === 'LOW') {
      advice.push('📊 Standard due diligence recommended');
      advice.push('Check project website and social media');
      advice.push('Verify contract on Solana explorer');
    } else {
      advice.push('✅ Token appears safe based on automated checks');
      advice.push('Always do your own research');
      advice.push('No investment is without risk');
    }

    // Add specific advice based on findings
    if (honeypot.isHoneypot) {
      advice.push('🔒 Honeypot detected - you may not be able to sell');
    }

    if (rugPull.isRugPull) {
      advice.push(`⏰ ${rugPull.timeline?.timeToAction || 'Time sensitive'} - act quickly`);
    }

    return advice;
  }

  /**
   * Print formatted report to console
   */
  private printReport(report: ThreatReport) {
    console.log('\n' + '='.repeat(80));
    console.log('🛡️  SENTINEL SECURITY REPORT');
    console.log('='.repeat(80));
    console.log(`\nToken: ${report.tokenMint}`);
    console.log(`Scan Time: ${report.timestamp.toISOString()}`);
    console.log(`\nOVERALL RISK: ${report.overallRisk}`);
    console.log(`Risk Score: ${report.riskScore}/100`);
    console.log(`Recommendation: ${report.shouldAvoid ? '❌ AVOID' : '✅ PROCEED WITH CAUTION'}`);
    
    console.log('\n' + '-'.repeat(80));
    console.log('SUMMARY');
    console.log('-'.repeat(80));
    console.log(report.summary);

    console.log('\n' + '-'.repeat(80));
    console.log('HONEYPOT ANALYSIS');
    console.log('-'.repeat(80));
    console.log(`Status: ${report.honeypot.isHoneypot ? '⛔️ HONEYPOT DETECTED' : '✅ No honeypot detected'}`);
    console.log(`Score: ${report.honeypot.riskScore}/100`);
    if (report.honeypot.indicators.length > 0) {
      console.log('\nIndicators:');
      report.honeypot.indicators.forEach((ind, i) => {
        console.log(`  ${i + 1}. ${ind}`);
      });
    }

    console.log('\n' + '-'.repeat(80));
    console.log('RUG PULL ANALYSIS');
    console.log('-'.repeat(80));
    console.log(`Status: ${report.rugPull.isRugPull ? '🚨 RUG PULL RISK' : '✅ No immediate rug pull risk'}`);
    console.log(`Severity: ${report.rugPull.severity}`);
    console.log(`Confidence: ${report.rugPull.confidence}%`);
    if (report.rugPull.indicators.length > 0) {
      console.log('\nIndicators:');
      report.rugPull.indicators.forEach((ind, i) => {
        console.log(`  ${i + 1}. [${ind.severity}] ${ind.description}`);
      });
    }

    console.log('\n' + '-'.repeat(80));
    console.log('ACTIONABLE ADVICE');
    console.log('-'.repeat(80));
    report.actionableAdvice.forEach((advice, i) => {
      console.log(`${i + 1}. ${advice}`);
    });

    console.log('\n' + '='.repeat(80));
    console.log('End of Report');
    console.log('='.repeat(80) + '\n');
  }

  /**
   * Monitor a token continuously and alert on changes
   */
  async monitorToken(
    tokenMint: string,
    onAlert: (report: ThreatReport) => void,
    intervalMs: number = 60000
  ): Promise<() => void> {
    console.log(`📡 Started monitoring ${tokenMint}`);

    const monitor = setInterval(async () => {
      try {
        const report = await this.scanToken(tokenMint);
        
        if (report.shouldAvoid) {
          onAlert(report);
        }
      } catch (error) {
        console.error('Error during monitoring:', error);
      }
    }, intervalMs);

    return () => {
      clearInterval(monitor);
      console.log(`📡 Stopped monitoring ${tokenMint}`);
    };
  }

  /**
   * Batch scan multiple tokens
   */
  async scanMultiple(tokenMints: string[]): Promise<ThreatReport[]> {
    console.log(`\n🔍 Scanning ${tokenMints.length} tokens...\n`);

    const reports: ThreatReport[] = [];

    for (const mint of tokenMints) {
      try {
        const report = await this.scanToken(mint);
        reports.push(report);
        
        // Brief pause between scans to avoid rate limits
        await new Promise(resolve => setTimeout(resolve, 1000));
      } catch (error) {
        console.error(`Failed to scan ${mint}:`, error);
      }
    }

    // Summary statistics
    const dangerous = reports.filter(r => r.shouldAvoid).length;
    console.log(`\n📊 Scan Summary: ${dangerous}/${reports.length} tokens flagged as dangerous\n`);

    return reports;
  }
}

/**
 * CLI entry point
 */
async function main() {
  const args = process.argv.slice(2);
  
  if (args.length === 0) {
    console.log('Usage: npm run detector <token-mint-address>');
    console.log('\nExample:');
    console.log('  npm run detector So11111111111111111111111111111111111111112');
    process.exit(1);
  }

  const tokenMint = args[0];
  const rpcUrl = process.env.SOLANA_RPC_URL || 'https://api.devnet.solana.com';

  const detector = new SentinelDetector(rpcUrl);
  
  try {
    await detector.scanToken(tokenMint);
  } catch (error) {
    console.error('Scan failed:', error);
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  main();
}

export default SentinelDetector;
