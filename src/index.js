const cron = require('node-cron');
const logger = require('./utils/logger');
const config = require('./config/config');
const ArbitrageService = require('./services/arbitrageService');
const TradingService = require('./services/tradingService');
const MonitoringService = require('./services/monitoringService');

class ArbitrageBot {
  constructor() {
    this.arbitrageService = new ArbitrageService();
    this.tradingService = new TradingService();
    this.monitoringService = new MonitoringService();
    this.isRunning = false;
    this.lastOpportunityCheck = null;
    this.reportedOpportunities = new Set(); // Track reported opportunities to avoid duplicates
  }

  // Initialize the bot
  async initialize() {
    try {
      logger.info('🚀 Initializing Arbitrage Bot...');
      
      // Send startup notification
      await this.monitoringService.sendStartupNotification();
      
      // Test connections
      await this.testConnections();
      
      logger.info('✅ Bot initialized successfully');
      return true;
    } catch (error) {
      logger.error('❌ Failed to initialize bot:', error);
      await this.monitoringService.sendErrorAlert(error, 'Bot Initialization');
      return false;
    }
  }

  // Test all connections
  async testConnections() {
    logger.info('🔍 Testing connections...');
    
    try {
      // Test Ethereum connection
      const ethBalance = await this.tradingService.getWalletBalances();
      logger.info('✅ Ethereum connection successful', { balance: ethBalance.ethereum.ethBalance });
      
      // Test Polygon connection
      logger.info('✅ Polygon connection successful', { balance: ethBalance.polygon.ethBalance });
      
      // Test price service
      const testPrice = await this.arbitrageService.priceService.getPrice(
        config.tokens.USDC.ethereum, 
        'uniswap', 
        'ethereum'
      );
      logger.info('✅ Price service working', { testPrice });
      
    } catch (error) {
      logger.error('❌ Connection test failed:', error);
      throw error;
    }
  }

  // Start the bot
  async start() {
    if (this.isRunning) {
      logger.warn('Bot is already running');
      return;
    }

    try {
      const initialized = await this.initialize();
      if (!initialized) {
        throw new Error('Failed to initialize bot');
      }

      this.isRunning = true;
      logger.info('🤖 Bot started successfully');

      // Schedule tasks
      this.scheduleTasks();

      // Run initial opportunity check
      await this.checkOpportunities();

    } catch (error) {
      logger.error('❌ Failed to start bot:', error);
      await this.monitoringService.sendErrorAlert(error, 'Bot Startup');
      this.isRunning = false;
    }
  }

  // Stop the bot
  async stop() {
    if (!this.isRunning) {
      logger.warn('Bot is not running');
      return;
    }

    try {
      this.isRunning = false;
      logger.info('🛑 Bot stopped');
      
      // Send final performance summary
      await this.monitoringService.sendPerformanceSummary();
      
    } catch (error) {
      logger.error('❌ Error stopping bot:', error);
    }
  }

  // Schedule recurring tasks
  scheduleTasks() {
    // Check for arbitrage opportunities every 2 seconds (ultra-fast monitoring for arbitrage)
    cron.schedule('*/2 * * * * *', async () => {
      if (this.isRunning) {
        await this.checkOpportunities();
      }
    });

    // Send performance summary every hour
    cron.schedule('0 * * * *', async () => {
      if (this.isRunning) {
        this.monitoringService.logPerformanceMetrics();
      }
    });

    // Send health check every 6 hours
    cron.schedule('0 */6 * * *', async () => {
      if (this.isRunning) {
        await this.monitoringService.sendHealthCheck();
      }
    });

    // Send market conditions update every 2 hours
    cron.schedule('0 */2 * * *', async () => {
      if (this.isRunning) {
        await this.checkMarketConditions();
      }
    });

    logger.info('📅 Scheduled tasks configured');
  }

  // Check for arbitrage opportunities
  async checkOpportunities() {
    try {
      this.lastOpportunityCheck = new Date();
      
      // Get all opportunities
      const opportunities = await this.arbitrageService.getAllOpportunities();
      
      if (opportunities.length === 0) {
        return; // Don't log when no opportunities found
      }

      logger.info(`💰 Found ${opportunities.length} opportunities`, {
        profitable: opportunities.filter(opp => opp.profitAnalysis?.isProfitable).length,
        averageROI: opportunities.reduce((sum, opp) => sum + (opp.profitAnalysis?.roi || 0), 0) / opportunities.length
      });

      // Process each opportunity
      for (const opportunity of opportunities) {
        await this.processOpportunity(opportunity);
      }

    } catch (error) {
      logger.error('❌ Error checking opportunities:', error);
      await this.monitoringService.sendErrorAlert(error, 'Opportunity Check');
    }
  }

  // Process a single arbitrage opportunity
  async processOpportunity(opportunity) {
    try {
      // Validate opportunity
      const validation = this.arbitrageService.validateOpportunity(opportunity);
      if (!validation.isValid) {
        logger.warn('⚠️ Opportunity validation failed', { 
          errors: validation.errors,
          token: opportunity.token,
          type: opportunity.type
        });
        return;
      }

      // Create unique opportunity key to prevent duplicates
      const opportunityKey = `${opportunity.token}-${opportunity.type}-${opportunity.profitAnalysis.roi.toFixed(2)}`;
      
      // Only log if we haven't seen this opportunity recently
      if (!this.reportedOpportunities.has(opportunityKey)) {
        this.reportedOpportunities.add(opportunityKey);
        
        // Determine buy and sell sources
        let buySource, sellSource;
        if (opportunity.type === 'cross-chain') {
          if (opportunity.ethereum.price < opportunity.polygon.price) {
            buySource = `${opportunity.ethereum.source} (Ethereum)`;
            sellSource = `${opportunity.polygon.source} (Polygon)`;
          } else {
            buySource = `${opportunity.polygon.source} (Polygon)`;
            sellSource = `${opportunity.ethereum.source} (Ethereum)`;
          }
        } else {
          // Intra-chain arbitrage
          if (opportunity.source1.price < opportunity.source2.price) {
            buySource = opportunity.source1.name;
            sellSource = opportunity.source2.name;
          } else {
            buySource = opportunity.source2.name;
            sellSource = opportunity.source1.name;
          }
        }
        
        // Log opportunity details with buy/sell instructions
        logger.arbitrage('Opportunity found', {
          token: opportunity.token,
          type: opportunity.type,
          roi: opportunity.profitAnalysis.roi.toFixed(2),
          expectedProfit: opportunity.profitAnalysis.netProfit.toFixed(2),
          buyPrice: opportunity.profitAnalysis.buyPrice?.toFixed(6),
          sellPrice: opportunity.profitAnalysis.sellPrice?.toFixed(6),
          buyFrom: buySource,
          sellTo: sellSource,
          gasCost: opportunity.profitAnalysis.totalGasCost?.toFixed(4)
        });
        
        // Clear old opportunities after 5 minutes
        setTimeout(() => {
          this.reportedOpportunities.delete(opportunityKey);
        }, 5 * 60 * 1000);
      }

      // Send alert
      await this.monitoringService.sendArbitrageAlert(opportunity);

      // Execute trade if auto-trading is enabled (disabled for monitoring only)
      if (false && config.trading.autoExecute !== false) {
        await this.executeTrade(opportunity);
      }

    } catch (error) {
      logger.error('❌ Error processing opportunity:', error);
      await this.monitoringService.sendErrorAlert(error, 'Opportunity Processing');
    }
  }

  // Execute a trade
  async executeTrade(opportunity) {
    try {
      logger.trade('Executing arbitrage trade', {
        token: opportunity.token,
        type: opportunity.type,
        expectedROI: opportunity.profitAnalysis.roi.toFixed(2)
      });

      // Execute the trade
      const tradeRecord = await this.tradingService.executeArbitrageTrade(opportunity);
      
      // Update monitoring
      this.monitoringService.updatePerformanceMetrics(tradeRecord);
      
      // Send execution alert
      await this.monitoringService.sendTradeExecutionAlert(tradeRecord);
      
      logger.trade('Trade executed successfully', {
        tradeId: tradeRecord.id,
        actualProfit: tradeRecord.actualProfit?.toFixed(2)
      });

    } catch (error) {
      logger.error('❌ Error executing trade:', error);
      await this.monitoringService.sendErrorAlert(error, 'Trade Execution');
    }
  }

  // Check market conditions
  async checkMarketConditions() {
    try {
      logger.info('📊 Checking market conditions...');
      
      const opportunities = await this.arbitrageService.getAllOpportunities();
      await this.monitoringService.sendMarketConditionsAlert(opportunities);
      
    } catch (error) {
      logger.error('❌ Error checking market conditions:', error);
    }
  }

  // Get bot status
  getStatus() {
    return {
      isRunning: this.isRunning,
      lastOpportunityCheck: this.lastOpportunityCheck,
      performanceMetrics: this.monitoringService.getPerformanceMetrics(),
      tradeHistory: this.tradingService.getTradeHistory(),
      alertHistory: this.monitoringService.getAlertHistory()
    };
  }

  // Handle graceful shutdown
  async handleShutdown() {
    logger.info('🛑 Received shutdown signal, cleaning up...');
    await this.stop();
    process.exit(0);
  }
}

// Main execution
async function main() {
  const bot = new ArbitrageBot();

  // Handle shutdown signals
  process.on('SIGINT', () => bot.handleShutdown());
  process.on('SIGTERM', () => bot.handleShutdown());

  // Handle uncaught exceptions
  process.on('uncaughtException', async (error) => {
    logger.error('❌ Uncaught Exception:', error);
    await bot.monitoringService.sendErrorAlert(error, 'Uncaught Exception');
    process.exit(1);
  });

  process.on('unhandledRejection', async (reason, promise) => {
    logger.error('❌ Unhandled Rejection:', reason);
    await bot.monitoringService.sendErrorAlert(new Error(reason), 'Unhandled Rejection');
    process.exit(1);
  });

  try {
    // Start the bot
    await bot.start();
    
    // Keep the process running
    setInterval(() => {
      // Heartbeat
      if (bot.isRunning) {
        logger.debug('💓 Bot heartbeat');
      }
    }, 60000); // Every minute

  } catch (error) {
    logger.error('❌ Fatal error in main:', error);
    await bot.monitoringService.sendErrorAlert(error, 'Main Process');
    process.exit(1);
  }
}

// Export for testing
module.exports = ArbitrageBot;

// Run if this is the main module
if (require.main === module) {
  main().catch(error => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
}
