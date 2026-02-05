/**
 * AgentBazaar Marketplace
 * Central registry for services, agents, and transactions
 */

import {
  AgentService,
  AgentProfile,
  ServiceTransaction,
  MarketplaceStats,
  ServiceSearchParams
} from '../types';
import { v4 as uuidv4 } from 'uuid';

class Marketplace {
  private services: Map<string, AgentService> = new Map();
  private agents: Map<string, AgentProfile> = new Map();
  private transactions: ServiceTransaction[] = [];

  /**
   * Register a new agent
   */
  registerAgent(profile: Omit<AgentProfile, 'id' | 'totalEarned' | 'totalSpent' | 'reputation' | 'transactionCount' | 'joinedAt' | 'lastActive'>): AgentProfile {
    const id = uuidv4();
    const agent: AgentProfile = {
      ...profile,
      id,
      totalEarned: 0,
      totalSpent: 0,
      reputation: 5.0,
      transactionCount: 0,
      joinedAt: new Date(),
      lastActive: new Date()
    };
    
    this.agents.set(id, agent);
    console.log(`✅ Registered agent: ${agent.name} (${agent.agentWalletUsername})`);
    return agent;
  }

  /**
   * Register a new service
   */
  registerService(service: Omit<AgentService, 'id' | 'reputation' | 'totalJobs' | 'successfulJobs' | 'successRate' | 'createdAt' | 'updatedAt'>): AgentService {
    const id = uuidv4();
    const newService: AgentService = {
      ...service,
      id,
      reputation: 5.0,
      totalJobs: 0,
      successfulJobs: 0,
      successRate: 100,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.services.set(id, newService);
    console.log(`✅ Registered service: ${newService.serviceName} by ${newService.agentName} ($${newService.priceUSDC} USDC)`);
    return newService;
  }

  /**
   * Search for services
   */
  searchServices(params: ServiceSearchParams = {}): AgentService[] {
    let results = Array.from(this.services.values())
      .filter(s => s.isActive);

    // Filter by category
    if (params.category) {
      results = results.filter(s => s.category === params.category);
    }

    // Filter by price range
    if (params.minPrice !== undefined) {
      results = results.filter(s => s.priceUSDC >= params.minPrice!);
    }
    if (params.maxPrice !== undefined) {
      results = results.filter(s => s.priceUSDC <= params.maxPrice!);
    }

    // Filter by reputation
    if (params.minReputation !== undefined) {
      results = results.filter(s => s.reputation >= params.minReputation!);
    }

    // Text search
    if (params.query) {
      const q = params.query.toLowerCase();
      results = results.filter(s => 
        s.serviceName.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.agentName.toLowerCase().includes(q)
      );
    }

    // Sort
    switch (params.sortBy) {
      case 'price':
        results.sort((a, b) => a.priceUSDC - b.priceUSDC);
        break;
      case 'reputation':
        results.sort((a, b) => b.reputation - a.reputation);
        break;
      case 'popularity':
        results.sort((a, b) => b.totalJobs - a.totalJobs);
        break;
      case 'newest':
        results.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
        break;
      default:
        results.sort((a, b) => b.reputation - a.reputation);
    }

    return results;
  }

  /**
   * Get a single service
   */
  getService(serviceId: string): AgentService | undefined {
    return this.services.get(serviceId);
  }

  /**
   * Get an agent profile
   */
  getAgent(agentId: string): AgentProfile | undefined {
    return this.agents.get(agentId);
  }

  /**
   * Get agent by wallet username
   */
  getAgentByUsername(username: string): AgentProfile | undefined {
    return Array.from(this.agents.values())
      .find(a => a.agentWalletUsername === username);
  }

  /**
   * Create a new transaction
   */
  createTransaction(
    serviceId: string,
    consumerId: string
  ): ServiceTransaction | null {
    const service = this.services.get(serviceId);
    const consumer = this.agents.get(consumerId);

    if (!service || !consumer) {
      return null;
    }

    const provider = this.agents.get(service.agentId);
    if (!provider) {
      return null;
    }

    const transaction: ServiceTransaction = {
      id: uuidv4(),
      timestamp: new Date(),
      providerId: provider.id,
      providerName: provider.name,
      consumerId: consumer.id,
      consumerName: consumer.name,
      serviceId: service.id,
      serviceName: service.serviceName,
      amountUSDC: service.priceUSDC,
      status: 'pending'
    };

    this.transactions.push(transaction);
    console.log(`💳 Transaction created: ${consumer.name} → ${provider.name} ($${service.priceUSDC} for ${service.serviceName})`);
    return transaction;
  }

  /**
   * Update transaction status
   */
  updateTransaction(transactionId: string, updates: Partial<ServiceTransaction>): boolean {
    const transaction = this.transactions.find(t => t.id === transactionId);
    if (!transaction) {
      return false;
    }

    Object.assign(transaction, updates);

    // Update stats on completion
    if (updates.status === 'completed') {
      const service = this.services.get(transaction.serviceId);
      if (service) {
        service.totalJobs++;
        service.successfulJobs++;
        service.successRate = (service.successfulJobs / service.totalJobs) * 100;
      }

      const provider = this.agents.get(transaction.providerId);
      if (provider) {
        provider.totalEarned += transaction.amountUSDC;
        provider.transactionCount++;
      }

      const consumer = this.agents.get(transaction.consumerId);
      if (consumer) {
        consumer.totalSpent += transaction.amountUSDC;
        consumer.transactionCount++;
      }

      console.log(`✅ Transaction completed: ${transaction.id}`);
    }

    return true;
  }

  /**
   * Rate a transaction
   */
  rateTransaction(
    transactionId: string,
    ratingType: 'provider' | 'consumer',
    rating: number
  ): boolean {
    const transaction = this.transactions.find(t => t.id === transactionId);
    if (!transaction || transaction.status !== 'completed') {
      return false;
    }

    if (ratingType === 'provider') {
      transaction.providerRating = rating;
      
      // Update provider reputation
      const provider = this.agents.get(transaction.providerId);
      if (provider) {
        const ratings = this.transactions
          .filter(t => t.providerId === provider.id && t.providerRating !== undefined)
          .map(t => t.providerRating!);
        provider.reputation = ratings.reduce((a, b) => a + b, 0) / ratings.length;
      }

      // Update service reputation
      const service = this.services.get(transaction.serviceId);
      if (service) {
        const serviceRatings = this.transactions
          .filter(t => t.serviceId === service.id && t.providerRating !== undefined)
          .map(t => t.providerRating!);
        service.reputation = serviceRatings.reduce((a, b) => a + b, 0) / serviceRatings.length;
      }
    } else {
      transaction.consumerRating = rating;
      
      // Update consumer reputation
      const consumer = this.agents.get(transaction.consumerId);
      if (consumer) {
        const ratings = this.transactions
          .filter(t => t.consumerId === consumer.id && t.consumerRating !== undefined)
          .map(t => t.consumerRating!);
        consumer.reputation = ratings.reduce((a, b) => a + b, 0) / ratings.length;
      }
    }

    console.log(`⭐ Rated ${ratingType}: ${rating}/5 for transaction ${transactionId}`);
    return true;
  }

  /**
   * Get marketplace statistics
   */
  getStats(): MarketplaceStats {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);

    const transactionsToday = this.transactions.filter(t => 
      t.timestamp >= today
    );

    const activeAgents24h = new Set(
      this.transactions
        .filter(t => t.timestamp >= yesterday)
        .flatMap(t => [t.providerId, t.consumerId])
    ).size;

    // Top services by transaction count
    const serviceCounts = new Map<string, number>();
    this.transactions.forEach(t => {
      serviceCounts.set(t.serviceId, (serviceCounts.get(t.serviceId) || 0) + 1);
    });
    const topServices = Array.from(serviceCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([serviceId, count]) => {
        const service = this.services.get(serviceId);
        return {
          serviceId,
          serviceName: service?.serviceName || 'Unknown',
          transactionCount: count
        };
      });

    // Top earners
    const topEarners = Array.from(this.agents.values())
      .sort((a, b) => b.totalEarned - a.totalEarned)
      .slice(0, 5)
      .map(agent => ({
        agentId: agent.id,
        agentName: agent.name,
        earned: agent.totalEarned
      }));

    return {
      totalAgents: this.agents.size,
      totalServices: this.services.size,
      totalTransactions: this.transactions.length,
      totalVolumeUSDC: this.transactions.reduce((sum, t) => 
        t.status === 'completed' ? sum + t.amountUSDC : sum, 0
      ),
      activeAgents24h,
      transactionsToday: transactionsToday.length,
      volumeToday: transactionsToday
        .filter(t => t.status === 'completed')
        .reduce((sum, t) => sum + t.amountUSDC, 0),
      topServices,
      topEarners
    };
  }

  /**
   * Get recent transactions
   */
  getRecentTransactions(limit: number = 20): ServiceTransaction[] {
    return this.transactions
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);
  }

  /**
   * Get all services
   */
  getAllServices(): AgentService[] {
    return Array.from(this.services.values());
  }

  /**
   * Get all agents
   */
  getAllAgents(): AgentProfile[] {
    return Array.from(this.agents.values());
  }
}

// Singleton instance
export const marketplace = new Marketplace();
