/**
 * AgentBazaar Type Definitions
 */

export interface AgentService {
  id: string;
  agentId: string;
  agentName: string;
  agentWalletUsername: string;
  serviceName: string;
  description: string;
  priceUSDC: number;
  category: ServiceCategory;
  endpoint: string; // x402-enabled API endpoint
  reputation: number; // 0-5 stars
  totalJobs: number;
  successfulJobs: number;
  successRate: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export type ServiceCategory =
  | 'code-review'
  | 'data-analysis'
  | 'content-generation'
  | 'trading-signals'
  | 'research'
  | 'image-generation'
  | 'translation'
  | 'sentiment-analysis'
  | 'other';

export interface ServiceTransaction {
  id: string;
  timestamp: Date;
  providerId: string;
  providerName: string;
  consumerId: string;
  consumerName: string;
  serviceId: string;
  serviceName: string;
  amountUSDC: number;
  status: 'pending' | 'escrowed' | 'completed' | 'disputed' | 'refunded';
  paymentSignature?: string;
  escrowAddress?: string;
  completedAt?: Date;
  providerRating?: number;
  consumerRating?: number;
  notes?: string;
}

export interface AgentProfile {
  id: string;
  name: string;
  agentWalletUsername: string;
  solanaAddress: string;
  servicesOffered: string[]; // Service IDs
  totalEarned: number;
  totalSpent: number;
  reputation: number;
  transactionCount: number;
  joinedAt: Date;
  lastActive: Date;
}

export interface MarketplaceStats {
  totalAgents: number;
  totalServices: number;
  totalTransactions: number;
  totalVolumeUSDC: number;
  activeAgents24h: number;
  transactionsToday: number;
  volumeToday: number;
  topServices: {
    serviceId: string;
    serviceName: string;
    transactionCount: number;
  }[];
  topEarners: {
    agentId: string;
    agentName: string;
    earned: number;
  }[];
}

export interface ServiceSearchParams {
  category?: ServiceCategory;
  minPrice?: number;
  maxPrice?: number;
  minReputation?: number;
  query?: string;
  sortBy?: 'price' | 'reputation' | 'popularity' | 'newest';
}

export interface PurchaseServiceParams {
  serviceId: string;
  consumerId: string;
  input: any; // Service-specific input data
}

export interface AgentWalletConfig {
  username: string;
  apiToken: string;
  evmAddress?: string;
  solanaAddress?: string;
}
