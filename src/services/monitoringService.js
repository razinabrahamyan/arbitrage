const axios = require('axios');
const logger = require('../utils/logger');
const config = require('../config/config');

class MonitoringService {
  constructor() {
    this.telegramEnabled = !!(config.monitoring.telegramBotToken && config.monitoring.telegramChatId);
    this.alerts = [];
    this.performanceMetrics = {
      totalTrades: 0,
      successfulTrades: 0,
      totalProfit: 0,
      averageROI: 0,
      startTime: new Date()
    };
  }

  // Send Telegram notification
  async sendTelegramMessage(message, parseMode = 'HTML') {
    if (!this.telegramEnabled) {
      logger.info('Telegram notifications disabled');
      return;
    }

    try {
      const url = `https://api.telegram.org/bot${config.monitoring.telegramBotToken}/sendMessage`;
      const payload = {
        chat_id: config.monitoring.telegramChatId,
        text: message,
        parse_mode: parseMode
      };

      await axios.post(url, payload, {
        timeout: 10000
      });

      logger.info('Telegram notification sent successfully');
    } catch (error) {
      logger.error('Error sending Telegram notification:', error);
    }
  }

  // Send arbitrage opportunity alert
  async sendArbitrageAlert(opportunity) {
    const message = `
🚨 <b>Arbitrage Opportunity Detected!</b>

💰 <b>Token:</b> ${opportunity.token}
📊 <b>Type:</b> ${opportunity.type}
📈 <b>ROI:</b> ${opportunity.profitAnalysis.roi.toFixed(2)}%
💵 <b>Expected Profit:</b> $${opportunity.profitAnalysis.netProfit.toFixed(2)}
⏰ <b>Timestamp:</b> ${opportunity.timestamp.toLocaleString()}

${opportunity.type === 'cross-chain' ? 
  `🔗 <b>Cross-Chain Details:</b>
  📉 Buy: ${opportunity.profitAnalysis.buyChain} (${opportunity[opportunity.profitAnalysis.buyChain].source})
  📈 Sell: ${opportunity.profitAnalysis.sellChain} (${opportunity[opportunity.profitAnalysis.sellChain].source})` :
  `🔗 <b>Intra-Chain Details:</b>
  📉 Buy: ${opportunity.source1.name} ($${opportunity.source1.price.toFixed(6)})
  📈 Sell: ${opportunity.source2.name} ($${opportunity.source2.price.toFixed(6)})`
}
    `;

    await this.sendTelegramMessage(message);
  }

  // Send trade execution alert
  async sendTradeExecutionAlert(tradeRecord) {
    const message = `
✅ <b>Trade Executed Successfully!</b>

🆔 <b>Trade ID:</b> ${tradeRecord.id}
💰 <b>Token:</b> ${tradeRecord.opportunity.token}
📊 <b>Type:</b> ${tradeRecord.opportunity.type}
💵 <b>Actual Profit:</b> $${tradeRecord.actualProfit?.toFixed(2) || 'Calculating...'}
⏰ <b>Execution Time:</b> ${tradeRecord.timestamp.toLocaleString()}

📋 <b>Transactions:</b>
${tradeRecord.trades.map(trade => 
  `• ${trade.type.toUpperCase()}: ${trade.txHash.substring(0, 10)}... (${trade.chain})`
).join('\n')}
    `;

    await this.sendTelegramMessage(message);
  }

  // Send error alert
  async sendErrorAlert(error, context = '') {
    const message = `
❌ <b>Error Alert!</b>

🔍 <b>Context:</b> ${context}
💬 <b>Error:</b> ${error.message}
⏰ <b>Time:</b> ${new Date().toLocaleString()}

${error.stack ? `<code>${error.stack.substring(0, 500)}...</code>` : ''}
    `;

    await this.sendTelegramMessage(message);
  }

  // Send performance summary
  async sendPerformanceSummary() {
    const uptime = Date.now() - this.performanceMetrics.startTime.getTime();
    const uptimeHours = Math.floor(uptime / (1000 * 60 * 60));
    const successRate = this.performanceMetrics.totalTrades > 0 ? 
      (this.performanceMetrics.successfulTrades / this.performanceMetrics.totalTrades * 100).toFixed(2) : 0;

    const message = `
📊 <b>Performance Summary</b>

⏱️ <b>Uptime:</b> ${uptimeHours} hours
📈 <b>Total Trades:</b> ${this.performanceMetrics.totalTrades}
✅ <b>Successful Trades:</b> ${this.performanceMetrics.successfulTrades}
📊 <b>Success Rate:</b> ${successRate}%
💰 <b>Total Profit:</b> $${this.performanceMetrics.totalProfit.toFixed(2)}
📈 <b>Average ROI:</b> ${this.performanceMetrics.averageROI.toFixed(2)}%
    `;

    await this.sendTelegramMessage(message);
  }

  // Send startup notification
  async sendStartupNotification() {
    const message = `
🚀 <b>Arbitrage Bot Started!</b>

⏰ <b>Start Time:</b> ${new Date().toLocaleString()}
🔗 <b>Chains:</b> Ethereum & Polygon
💰 <b>Tokens:</b> ${Object.keys(config.tokens).join(', ')}
📊 <b>Min Profit Threshold:</b> ${config.trading.minProfitPercentage}%
💵 <b>Max Trade Size:</b> $${config.trading.maxTradeSizeUSD}

🤖 <b>Bot is now monitoring for opportunities...</b>
    `;

    await this.sendTelegramMessage(message);
  }

  // Update performance metrics
  updatePerformanceMetrics(tradeRecord) {
    this.performanceMetrics.totalTrades++;
    
    if (tradeRecord.status === 'completed') {
      this.performanceMetrics.successfulTrades++;
      const profit = tradeRecord.actualProfit || 0;
      this.performanceMetrics.totalProfit += profit;
      
      // Update average ROI
      const currentTotal = this.performanceMetrics.averageROI * (this.performanceMetrics.successfulTrades - 1);
      this.performanceMetrics.averageROI = (currentTotal + tradeRecord.opportunity.profitAnalysis.roi) / this.performanceMetrics.successfulTrades;
    }
  }

  // Log performance metrics
  logPerformanceMetrics() {
    logger.info('Performance Metrics', {
      totalTrades: this.performanceMetrics.totalTrades,
      successfulTrades: this.performanceMetrics.successfulTrades,
      successRate: this.performanceMetrics.totalTrades > 0 ? 
        (this.performanceMetrics.successfulTrades / this.performanceMetrics.totalTrades * 100).toFixed(2) : 0,
      totalProfit: this.performanceMetrics.totalProfit.toFixed(2),
      averageROI: this.performanceMetrics.averageROI.toFixed(2),
      uptime: Math.floor((Date.now() - this.performanceMetrics.startTime.getTime()) / (1000 * 60 * 60))
    });
  }

  // Send health check
  async sendHealthCheck() {
    const uptime = Date.now() - this.performanceMetrics.startTime.getTime();
    const uptimeHours = Math.floor(uptime / (1000 * 60 * 60));
    
    const message = `
💚 <b>Health Check</b>

⏰ <b>Uptime:</b> ${uptimeHours} hours
📊 <b>Status:</b> Running
💰 <b>Total Profit:</b> $${this.performanceMetrics.totalProfit.toFixed(2)}
📈 <b>Recent Trades:</b> ${this.performanceMetrics.totalTrades}
    `;

    await this.sendTelegramMessage(message);
  }

  // Send market conditions alert
  async sendMarketConditionsAlert(opportunities) {
    if (opportunities.length === 0) return;

    const stats = this.calculateOpportunityStats(opportunities);
    
    const message = `
📈 <b>Market Conditions Update</b>

🔍 <b>Opportunities Found:</b> ${stats.total}
💰 <b>Profitable Opportunities:</b> ${stats.profitableCount}
📊 <b>Average ROI:</b> ${stats.averageROI.toFixed(2)}%
💵 <b>Total Potential Profit:</b> $${stats.totalPotentialProfit.toFixed(2)}

⏰ <b>Last Check:</b> ${new Date().toLocaleString()}
    `;

    await this.sendTelegramMessage(message);
  }

  // Calculate opportunity statistics
  calculateOpportunityStats(opportunities) {
    if (opportunities.length === 0) {
      return {
        total: 0,
        averageROI: 0,
        totalPotentialProfit: 0,
        profitableCount: 0
      };
    }

    const profitableOpps = opportunities.filter(opp => opp.profitAnalysis?.isProfitable);
    const totalPotentialProfit = profitableOpps.reduce((sum, opp) => sum + (opp.profitAnalysis?.netProfit || 0), 0);
    const averageROI = profitableOpps.reduce((sum, opp) => sum + (opp.profitAnalysis?.roi || 0), 0) / profitableOpps.length;

    return {
      total: opportunities.length,
      averageROI: averageROI || 0,
      totalPotentialProfit,
      profitableCount: profitableOpps.length
    };
  }

  // Add alert to history
  addAlert(alert) {
    this.alerts.push({
      ...alert,
      timestamp: new Date()
    });

    // Keep only last 100 alerts
    if (this.alerts.length > 100) {
      this.alerts = this.alerts.slice(-100);
    }
  }

  // Get alert history
  getAlertHistory() {
    return this.alerts;
  }

  // Get performance metrics
  getPerformanceMetrics() {
    return { ...this.performanceMetrics };
  }
}

module.exports = MonitoringService;
