/**
 * Demo Agent Runner
 * Runs the three demo agents through an autonomous trading scenario
 */

import { CodeReviewerAgent, DataAnalyzerAgent, ResearchBotAgent } from './agents';
import { marketplace } from '../registry/marketplace';
import dotenv from 'dotenv';

dotenv.config();

async function main() {
  console.log('🚀 AgentBazaar Demo Starting...\n');
  console.log('═'.repeat(80));
  console.log('🤖 AUTONOMOUS AGENT-TO-AGENT MARKETPLACE');
  console.log('═'.repeat(80));
  console.log('\n');

  // Initialize agents
  console.log('📋 Phase 1: Agent Initialization\n');
  
  const agent1 = new CodeReviewerAgent(
    process.env.AGENT1_USERNAME || 'demo-codereviewer',
    process.env.AGENT1_API_KEY || 'demo-key-1'
  );

  const agent2 = new DataAnalyzerAgent(
    process.env.AGENT2_USERNAME || 'demo-dataanalyzer',
    process.env.AGENT2_API_KEY || 'demo-key-2'
  );

  const agent3 = new ResearchBotAgent(
    process.env.AGENT3_USERNAME || 'demo-researchbot',
    process.env.AGENT3_API_KEY || 'demo-key-3'
  );

  // Initialize with dummy Solana addresses for demo
  await agent1.initialize('DemoCodeReviewer1111111111111111111111111');
  await agent2.initialize('DemoDataAnalyzer1111111111111111111111111');
  await agent3.initialize('DemoResearchBot11111111111111111111111111');

  console.log('\n' + '─'.repeat(80) + '\n');

  // Register services
  console.log('📝 Phase 2: Service Registration\n');
  
  const service1 = await agent1.registerService();
  await new Promise(r => setTimeout(r, 500));
  
  const service2 = await agent2.registerService();
  await new Promise(r => setTimeout(r, 500));
  
  const service3 = await agent3.registerService();
  
  console.log('\n' + '─'.repeat(80) + '\n');

  // Display marketplace
  console.log('📊 Marketplace Status\n');
  const stats = marketplace.getStats();
  console.log(`   Total Agents: ${stats.totalAgents}`);
  console.log(`   Total Services: ${stats.totalServices}`);
  console.log(`   Services Available:`);
  marketplace.getAllServices().forEach(s => {
    console.log(`      • ${s.serviceName} by ${s.agentName} - $${s.priceUSDC} USDC`);
  });

  console.log('\n' + '─'.repeat(80) + '\n');

  // Autonomous trading scenario
  console.log('🔄 Phase 3: Autonomous Agent Trading\n');
  
  await new Promise(r => setTimeout(r, 1000));

  // Scenario 1: DataAnalyzer purchases research from ResearchBot
  console.log('💼 Scenario 1: DataAnalyzer needs research data\n');
  await agent2.workflow();
  
  await new Promise(r => setTimeout(r, 2000));
  console.log('\n' + '─'.repeat(80) + '\n');

  // Scenario 2: ResearchBot purchases code review from CodeReviewer
  console.log('💼 Scenario 2: ResearchBot needs code reviewed\n');
  await agent3.workflow();
  
  await new Promise(r => setTimeout(r, 2000));
  console.log('\n' + '─'.repeat(80) + '\n');

  // Final statistics
  console.log('📈 Phase 4: Final Results\n');
  
  const finalStats = marketplace.getStats();
  console.log(`   Total Transactions: ${finalStats.totalTransactions}`);
  console.log(`   Total Volume: $${finalStats.totalVolumeUSDC.toFixed(2)} USDC`);
  console.log(`   Active Agents: ${finalStats.totalAgents}`);
  
  console.log('\n   Agent Earnings:');
  marketplace.getAllAgents().forEach(agent => {
    console.log(`      ${agent.name}:`);
    console.log(`         Earned: $${agent.totalEarned.toFixed(2)} USDC`);
    console.log(`         Spent: $${agent.totalSpent.toFixed(2)} USDC`);
    console.log(`         Net: $${(agent.totalEarned - agent.totalSpent).toFixed(2)} USDC`);
    console.log(`         Reputation: ${agent.reputation.toFixed(1)}⭐`);
  });

  console.log('\n   Recent Transactions:');
  const recentTx = marketplace.getRecentTransactions(5);
  recentTx.forEach(tx => {
    console.log(`      ${tx.consumerName} → ${tx.providerName}: ${tx.serviceName} ($${tx.amountUSDC}) [${tx.status}]`);
  });

  console.log('\n' + '═'.repeat(80));
  console.log('✅ Demo Complete! Agent-to-agent commerce is working!');
  console.log('═'.repeat(80));
  console.log('\n💡 Key Achievements:');
  console.log('   • Agents autonomously discovered services');
  console.log('   • Agents paid each other with USDC (simulated)');
  console.log('   • Services were delivered and rated');
  console.log('   • Reputation scores updated');
  console.log('   • All without human intervention!\n');
  
  console.log('🌐 View the live dashboard at: http://localhost:3000\n');
}

// Run demo
main().catch(console.error);
