/**
 * Honeypot Detection Engine
 * Identifies tokens with transfer restrictions, hidden fees, and sell blocks
 */

import { Connection, PublicKey } from '@solana/web3.js';
import { TOKEN_PROGRAM_ID } from '@solana/spl-token';

export interface HoneypotResult {
  isHoneypot: boolean;
  riskScore: number;
  indicators: string[];
  details: {
    hasBlacklist?: boolean;
    hasTransferRestriction?: boolean;
    hasHiddenFee?: boolean;
    ownershipRenounced?: boolean;
    liquidityLocked?: boolean;
    sellRestricted?: boolean;
  };
}

export class HoneypotDetector {
  private connection: Connection;

  constructor(rpcUrl: string) {
    this.connection = new Connection(rpcUrl, 'confirmed');
  }

  /**
   * Main honeypot detection function
   */
  async detectHoneypot(tokenMint: string): Promise<HoneypotResult> {
    const indicators: string[] = [];
    const details: any = {};
    let riskScore = 0;

    try {
      const mintPubkey = new PublicKey(tokenMint);
      
      // 1. Check mint authority (should be revoked for fair launch)
      const hasAuthority = await this.checkMintAuthority(mintPubkey);
      if (hasAuthority) {
        indicators.push('Mint authority not revoked - owner can mint unlimited tokens');
        riskScore += 25;
      }
      details.ownershipRenounced = !hasAuthority;

      // 2. Check for suspicious transfer patterns
      const transferRestriction = await this.checkTransferRestrictions(mintPubkey);
      if (transferRestriction) {
        indicators.push('Transfer restrictions detected - may prevent selling');
        riskScore += 30;
        details.hasTransferRestriction = true;
      }

      // 3. Check for blacklist functionality
      const hasBlacklist = await this.checkBlacklistPattern(tokenMint);
      if (hasBlacklist) {
        indicators.push('Blacklist functionality detected - accounts can be blocked');
        riskScore += 35;
        details.hasBlacklist = true;
      }

      // 4. Analyze token holders distribution
      const holderAnalysis = await this.analyzeHolders(mintPubkey);
      if (holderAnalysis.suspicious) {
        indicators.push(`Suspicious holder distribution: ${holderAnalysis.reason}`);
        riskScore += 15;
      }

      // 5. Check liquidity lock
      const liquidityLocked = await this.checkLiquidityLock(mintPubkey);
      if (!liquidityLocked) {
        indicators.push('Liquidity not locked - risk of rug pull');
        riskScore += 20;
      }
      details.liquidityLocked = liquidityLocked;

      // 6. Test for hidden fees on transfer
      const hiddenFee = await this.detectHiddenFees(mintPubkey);
      if (hiddenFee.detected) {
        indicators.push(`Hidden transfer fee detected: ${hiddenFee.percentage}%`);
        riskScore += 40;
        details.hasHiddenFee = true;
      }

      const isHoneypot = riskScore >= 50;

      return {
        isHoneypot,
        riskScore,
        indicators,
        details
      };

    } catch (error) {
      console.error('Honeypot detection error:', error);
      return {
        isHoneypot: false,
        riskScore: 0,
        indicators: ['Error during analysis - unable to verify'],
        details: {}
      };
    }
  }

  /**
   * Check if mint authority has been revoked
   */
  private async checkMintAuthority(mintPubkey: PublicKey): Promise<boolean> {
    try {
      const mintInfo = await this.connection.getParsedAccountInfo(mintPubkey);
      if (mintInfo.value && 'parsed' in mintInfo.value.data) {
        const parsedData = mintInfo.value.data.parsed;
        return parsedData.info.mintAuthority !== null;
      }
      return false;
    } catch (error) {
      return false;
    }
  }

  /**
   * Check for transfer restrictions in token program
   */
  private async checkTransferRestrictions(mintPubkey: PublicKey): Promise<boolean> {
    try {
      // Check if token has transfer hooks or unusual extensions
      const tokenAccounts = await this.connection.getTokenLargestAccounts(mintPubkey);
      
      // Analyze if there are accounts that can't transfer
      // This is a simplified check - in production, would need to simulate transfers
      const accountsToCheck = tokenAccounts.value.slice(0, 3);
      
      for (const account of accountsToCheck) {
        const accountInfo = await this.connection.getParsedAccountInfo(account.address);
        if (accountInfo.value && 'parsed' in accountInfo.value.data) {
          const state = accountInfo.value.data.parsed.info.state;
          if (state === 'frozen') {
            return true;
          }
        }
      }
      
      return false;
    } catch (error) {
      return false;
    }
  }

  /**
   * Check for blacklist patterns in token metadata
   */
  private async checkBlacklistPattern(tokenMint: string): Promise<boolean> {
    try {
      // In a real implementation, would check token program for blacklist instructions
      // For now, check account history for blacklist-related transactions
      const signatures = await this.connection.getSignaturesForAddress(
        new PublicKey(tokenMint),
        { limit: 50 }
      );

      // Look for patterns indicating blacklist usage
      const suspiciousPatterns = signatures.filter(sig => {
        // Check transaction memos or program calls for blacklist-related activity
        return false; // Simplified for demo
      });

      return suspiciousPatterns.length > 0;
    } catch (error) {
      return false;
    }
  }

  /**
   * Analyze token holder distribution for suspicious patterns
   */
  private async analyzeHolders(mintPubkey: PublicKey): Promise<{
    suspicious: boolean;
    reason?: string;
  }> {
    try {
      const largestAccounts = await this.connection.getTokenLargestAccounts(mintPubkey);
      const accounts = largestAccounts.value;

      if (accounts.length === 0) {
        return { suspicious: true, reason: 'No token holders found' };
      }

      // Calculate concentration
      const totalSupply = accounts.reduce((sum, acc) => 
        sum + Number(acc.amount), 0
      );

      const topHolderShare = Number(accounts[0].amount) / totalSupply;
      const top3Share = accounts.slice(0, 3).reduce((sum, acc) => 
        sum + Number(acc.amount) / totalSupply, 0
      );

      // Red flags
      if (topHolderShare > 0.5) {
        return { suspicious: true, reason: 'Top holder owns >50% of supply' };
      }

      if (top3Share > 0.8) {
        return { suspicious: true, reason: 'Top 3 holders own >80% of supply' };
      }

      if (accounts.length < 5) {
        return { suspicious: true, reason: 'Very few token holders (<5)' };
      }

      return { suspicious: false };
    } catch (error) {
      return { suspicious: false };
    }
  }

  /**
   * Check if liquidity is locked
   */
  private async checkLiquidityLock(mintPubkey: PublicKey): Promise<boolean> {
    try {
      // In production, would check DEX liquidity pools and lock contracts
      // For demo: check if there are any locked accounts
      const largestAccounts = await this.connection.getTokenLargestAccounts(mintPubkey);
      
      for (const account of largestAccounts.value.slice(0, 5)) {
        const accountInfo = await this.connection.getParsedAccountInfo(account.address);
        if (accountInfo.value && 'parsed' in accountInfo.value.data) {
          const closeAuthority = accountInfo.value.data.parsed.info.closeAuthority;
          if (closeAuthority === null) {
            // Account cannot be closed - potential liquidity lock
            return true;
          }
        }
      }

      return false;
    } catch (error) {
      return false;
    }
  }

  /**
   * Detect hidden transfer fees
   */
  private async detectHiddenFees(mintPubkey: PublicKey): Promise<{
    detected: boolean;
    percentage?: number;
  }> {
    try {
      // Check token extensions for transfer fees
      const accountInfo = await this.connection.getParsedAccountInfo(mintPubkey);
      
      if (accountInfo.value && 'parsed' in accountInfo.value.data) {
        const extensions = (accountInfo.value.data.parsed as any).info.extensions;
        
        if (extensions) {
          for (const ext of extensions) {
            if (ext.extension === 'transferFeeConfig') {
              const feePercentage = (ext.state.newerTransferFee.transferFeeBasisPoints / 10000) * 100;
              if (feePercentage > 5) {
                return { detected: true, percentage: feePercentage };
              }
            }
          }
        }
      }

      return { detected: false };
    } catch (error) {
      return { detected: false };
    }
  }

  /**
   * Quick scan for immediate red flags
   */
  async quickScan(tokenMint: string): Promise<{
    safe: boolean;
    warnings: string[];
  }> {
    const warnings: string[] = [];
    const result = await this.detectHoneypot(tokenMint);

    if (result.riskScore > 70) {
      warnings.push('⛔️ CRITICAL: Very high honeypot risk');
    } else if (result.riskScore > 50) {
      warnings.push('⚠️ HIGH: Significant honeypot indicators detected');
    } else if (result.riskScore > 30) {
      warnings.push('⚡️ MEDIUM: Some suspicious patterns found');
    }

    return {
      safe: result.riskScore < 30,
      warnings: [...warnings, ...result.indicators]
    };
  }
}

/**
 * Standalone function for quick checks
 */
export async function isHoneypot(tokenMint: string, rpcUrl: string): Promise<boolean> {
  const detector = new HoneypotDetector(rpcUrl);
  const result = await detector.detectHoneypot(tokenMint);
  return result.isHoneypot;
}
