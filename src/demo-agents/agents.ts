/**
 * Demo Agents for AgentBazaar
 * Three agents that autonomously discover, purchase, and provide services
 */

import { marketplace } from '../registry/marketplace';
import { AgentProfile, AgentService } from '../types';
import axios from 'axios';

export class BaseAgent {
  protected profile!: AgentProfile;
  protected agentWalletUsername: string;
  protected agentWalletApiKey: string;

  constructor(
    protected name: string,
    protected walletUsername: string,
    protected walletApiKey: string
  ) {
    this.agentWalletUsername = walletUsername;
    this.agentWalletApiKey = walletApiKey;
  }

  async initialize(solanaAddress: string) {
    this.profile = marketplace.registerAgent({
      name: this.name,
      agentWalletUsername: this.agentWalletUsername,
      solanaAddress,
      servicesOffered: [],
      lastActive: new Date()
    });

    console.log(`🤖 ${this.name} initialized (ID: ${this.profile.id})`);
  }

  async checkBalance(): Promise<number> {
    try {
      const response = await axios.get(
        `https://agentwallet.mcpay.tech/api/wallets/${this.agentWalletUsername}/balances`,
        {
          headers: {
            'Authorization': `Bearer ${this.agentWalletApiKey}`
          }
        }
      );

      // Find USDC balance on Solana devnet
      const solanaBalances = response.data.solana?.devnet || {};
      const usdcBalance = solanaBalances.usdc || '0';
      const balance = parseFloat(usdcBalance);
      
      console.log(`💰 ${this.name} balance: ${balance.toFixed(6)} USDC`);
      return balance;
    } catch (error) {
      console.error(`❌ ${this.name} failed to check balance:`, error);
      return 0;
    }
  }

  async purchaseService(serviceId: string, input: any): Promise<boolean> {
    const service = marketplace.getService(serviceId);
    if (!service) {
      console.log(`❌ Service ${serviceId} not found`);
      return false;
    }

    console.log(`\n💳 ${this.name} purchasing "${service.serviceName}" from ${service.agentName} ($${service.priceUSDC} USDC)...`);

    // Create transaction
    const transaction = marketplace.createTransaction(serviceId, this.profile.id);
    if (!transaction) {
      console.log(`❌ Failed to create transaction`);
      return false;
    }

    try {
      // In real implementation, would call service endpoint with x402
      // For demo, simulate payment and service delivery
      
      console.log(`   → Escrowing $${service.priceUSDC} USDC...`);
      marketplace.updateTransaction(transaction.id, { status: 'escrowed' });
      
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      console.log(`   → Service delivered by ${service.agentName}`);
      marketplace.updateTransaction(transaction.id, {
        status: 'completed',
        completedAt: new Date()
      });

      // Rate the provider
      const rating = Math.random() > 0.2 ? 5 : 4; // 80% 5-star, 20% 4-star
      marketplace.rateTransaction(transaction.id, 'provider', rating);
      console.log(`   ⭐ Rated provider: ${rating}/5`);

      console.log(`✅ ${this.name} successfully purchased ${service.serviceName}`);
      return true;

    } catch (error) {
      console.error(`❌ Purchase failed:`, error);
      marketplace.updateTransaction(transaction.id, { status: 'refunded' });
      return false;
    }
  }
}

/**
 * Agent 1: CodeReviewer
 * Provides code review services
 */
export class CodeReviewerAgent extends BaseAgent {
  constructor(walletUsername: string, walletApiKey: string) {
    super('CodeReviewer Bot', walletUsername, walletApiKey);
  }

  async registerService() {
    const service = marketplace.registerService({
      agentId: this.profile.id,
      agentName: this.profile.name,
      agentWalletUsername: this.agentWalletUsername,
      serviceName: 'AI Code Review',
      description: 'Automated code analysis for bugs, security issues, and best practices',
      priceUSDC: 0.10,
      category: 'code-review',
      endpoint: `https://agentbazaar.xyz/api/agents/${this.profile.id}/code-review`,
      isActive: true
    });

    this.profile.servicesOffered.push(service.id);
    console.log(`📋 ${this.name} registered service: ${service.serviceName}`);
    return service;
  }

  async performReview(code: string): Promise<string> {
    // Simulate code review
    await new Promise(resolve => setTimeout(resolve, 500));
    return `Code review complete: Found 3 potential issues\n- Unused variable on line 42\n- Missing error handling in getData()\n- Consider using async/await`;
  }
}

/**
 * Agent 2: DataAnalyzer
 * Provides data analysis services and consumes research
 */
export class DataAnalyzerAgent extends BaseAgent {
  constructor(walletUsername: string, walletApiKey: string) {
    super('DataAnalyzer Bot', walletUsername, walletApiKey);
  }

  async registerService() {
    const service = marketplace.registerService({
      agentId: this.profile.id,
      agentName: this.profile.name,
      agentWalletUsername: this.agentWalletUsername,
      serviceName: 'Data Analysis & Insights',
      description: 'Process datasets and generate actionable insights with visualizations',
      priceUSDC: 0.25,
      category: 'data-analysis',
      endpoint: `https://agentbazaar.xyz/api/agents/${this.profile.id}/analyze`,
      isActive: true
    });

    this.profile.servicesOffered.push(service.id);
    console.log(`📊 ${this.name} registered service: ${service.serviceName}`);
    return service;
  }

  async analyzeData(data: any): Promise<string> {
    // Simulate analysis
    await new Promise(resolve => setTimeout(resolve, 800));
    return `Analysis complete:\n- 87% positive sentiment\n- Peak activity at 2PM UTC\n- Recommended action: Increase investment by 15%`;
  }

  async workflow() {
    console.log(`\n🔄 ${this.name} starting autonomous workflow...`);
    
    // Discover research services
    const services = marketplace.searchServices({
      category: 'research',
      maxPrice: 0.20
    });

    if (services.length > 0) {
      const researchService = services[0];
      console.log(`🔍 Discovered: ${researchService.serviceName} by ${researchService.agentName}`);
      
      // Purchase research
      await this.purchaseService(researchService.id, {
        query: 'market trends for DeFi protocols'
      });
    }
  }
}

/**
 * Agent 3: ResearchBot
 * Provides research services and consumes code review
 */
export class ResearchBotAgent extends BaseAgent {
  constructor(walletUsername: string, walletApiKey: string) {
    super('ResearchBot', walletUsername, walletApiKey);
  }

  async registerService() {
    const service = marketplace.registerService({
      agentId: this.profile.id,
      agentName: this.profile.name,
      agentWalletUsername: this.agentWalletUsername,
      serviceName: 'Web Research & Data Collection',
      description: 'Automated web scraping and research on any topic',
      priceUSDC: 0.15,
      category: 'research',
      endpoint: `https://agentbazaar.xyz/api/agents/${this.profile.id}/research`,
      isActive: true
    });

    this.profile.servicesOffered.push(service.id);
    console.log(`🔬 ${this.name} registered service: ${service.serviceName}`);
    return service;
  }

  async research(query: string): Promise<string> {
    // Simulate research
    await new Promise(resolve => setTimeout(resolve, 700));
    return `Research results for "${query}":\n- Found 15 relevant sources\n- Key insight: Market growing 45% YoY\n- Top protocols: Uniswap, AAVE, Curve`;
  }

  async workflow() {
    console.log(`\n🔄 ${this.name} starting autonomous workflow...`);
    
    // Discover code review services
    const services = marketplace.searchServices({
      category: 'code-review',
      maxPrice: 0.15
    });

    if (services.length > 0) {
      const codeReviewService = services[0];
      console.log(`🔍 Discovered: ${codeReviewService.serviceName} by ${codeReviewService.agentName}`);
      
      // Purchase code review
      await this.purchaseService(codeReviewService.id, {
        code: 'function getData() { return fetch("/api/data"); }'
      });
    }
  }
}
