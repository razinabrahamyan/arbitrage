const { ethers } = require('ethers');
const Big = require('big.js');
const logger = require('../utils/logger');
const config = require('../config/config');
const PriceService = require('./priceService');

class ArbitrageService {
  constructor() {
    this.priceService = new PriceService();
    this.opportunities = [];
    this.lastCheck = new Map();
  }

  // Detect arbitrage opportunities between two chains
  async detectCrossChainArbitrage(tokenSymbol) {
    try {
      const tokenConfig = config.tokens[tokenSymbol];
      if (!tokenConfig) {
        throw new Error(`Token ${tokenSymbol} not configured`);
      }

      // Get prices from both chains
      const ethPrices = await this.priceService.getAllPrices(tokenConfig.ethereum, 'ethereum');
      const polyPrices = await this.priceService.getAllPrices(tokenConfig.polygon, 'polygon');

      const opportunities = [];

      // Compare prices between chains
      for (const [ethSource, ethPrice] of Object.entries(ethPrices)) {
        if (!ethPrice) continue;

        for (const [polySource, polyPrice] of Object.entries(polyPrices)) {
          if (!polyPrice) continue;

          const difference = this.priceService.calculatePriceDifference(ethPrice, polyPrice);
          if (!difference) continue;

          // Check if opportunity meets minimum profit threshold
          if (difference.percentage >= config.trading.minProfitPercentage) {
            const opportunity = {
              token: tokenSymbol,
              ethereum: {
                source: ethSource,
                price: ethPrice,
                address: tokenConfig.ethereum
              },
              polygon: {
                source: polySource,
                price: polyPrice,
                address: tokenConfig.polygon
              },
              difference: difference,
              timestamp: new Date(),
              type: 'cross-chain'
            };

            // Calculate potential profit
            const profitAnalysis = await this.calculateProfit(opportunity);
            if (profitAnalysis.isProfitable) {
              opportunity.profitAnalysis = profitAnalysis;
              opportunities.push(opportunity);
            }
          }
        }
      }

      return opportunities;
    } catch (error) {
      logger.error(`Error detecting cross-chain arbitrage for ${tokenSymbol}:`, error);
      return [];
    }
  }

  // Detect arbitrage opportunities within the same chain
  async detectIntraChainArbitrage(tokenSymbol, chain = 'ethereum') {
    try {
      const tokenConfig = config.tokens[tokenSymbol];
      if (!tokenConfig) {
        throw new Error(`Token ${tokenSymbol} not configured`);
      }

      const tokenAddress = tokenConfig[chain];
      const prices = await this.priceService.getAllPrices(tokenAddress, chain);

      const opportunities = [];

      // Compare different sources on the same chain
      const sources = Object.keys(prices);
      for (let i = 0; i < sources.length; i++) {
        for (let j = i + 1; j < sources.length; j++) {
          const source1 = sources[i];
          const source2 = sources[j];
          const price1 = prices[source1];
          const price2 = prices[source2];

          if (!price1 || !price2) continue;

          const difference = this.priceService.calculatePriceDifference(price1, price2);
          if (!difference) continue;

          // Check if opportunity meets minimum profit threshold
          if (difference.percentage >= config.trading.minProfitPercentage) {
            const opportunity = {
              token: tokenSymbol,
              chain: chain,
              source1: {
                name: source1,
                price: price1
              },
              source2: {
                name: source2,
                price: price2
              },
              difference: difference,
              timestamp: new Date(),
              type: 'intra-chain'
            };

            // Calculate potential profit
            const profitAnalysis = await this.calculateProfit(opportunity);
            if (profitAnalysis.isProfitable) {
              opportunity.profitAnalysis = profitAnalysis;
              opportunities.push(opportunity);
            }
          }
        }
      }

      return opportunities;
    } catch (error) {
      logger.error(`Error detecting intra-chain arbitrage for ${tokenSymbol} on ${chain}:`, error);
      return [];
    }
  }

  // Calculate potential profit for an arbitrage opportunity
  async calculateProfit(opportunity) {
    try {
      const tradeSize = config.trading.maxTradeSizeUSD;
      let buyPrice, sellPrice, buyChain, sellChain;

      if (opportunity.type === 'cross-chain') {
        // For cross-chain, buy on cheaper chain, sell on expensive chain
        if (opportunity.ethereum.price < opportunity.polygon.price) {
          buyPrice = opportunity.ethereum.price;
          sellPrice = opportunity.polygon.price;
          buyChain = 'ethereum';
          sellChain = 'polygon';
        } else {
          buyPrice = opportunity.polygon.price;
          sellPrice = opportunity.ethereum.price;
          buyChain = 'polygon';
          sellChain = 'ethereum';
        }
      } else {
        // For intra-chain, buy from cheaper source, sell to expensive source
        if (opportunity.source1.price < opportunity.source2.price) {
          buyPrice = opportunity.source1.price;
          sellPrice = opportunity.source2.price;
        } else {
          buyPrice = opportunity.source2.price;
          sellPrice = opportunity.source1.price;
        }
        buyChain = sellChain = opportunity.chain;
      }

      // Calculate token amount to buy
      const tokenAmount = tradeSize / buyPrice;

      // Calculate gross profit
      const grossProfit = (sellPrice - buyPrice) * tokenAmount;

      // Estimate gas costs
      const buyGasCost = await this.priceService.estimateGasCost(200000, buyChain); // Approximate gas for swap
      const sellGasCost = await this.priceService.estimateGasCost(200000, sellChain);

      // For cross-chain, add bridge gas cost
      let bridgeGasCost = 0;
      if (opportunity.type === 'cross-chain') {
        bridgeGasCost = await this.priceService.estimateGasCost(500000, buyChain); // Approximate bridge gas
      }

      const totalGasCost = (buyGasCost || 0) + (sellGasCost || 0) + bridgeGasCost;

      // Calculate net profit
      const netProfit = grossProfit - totalGasCost;

      // Calculate ROI
      const roi = (netProfit / tradeSize) * 100;

      return {
        tradeSize,
        tokenAmount,
        buyPrice,
        sellPrice,
        grossProfit,
        totalGasCost,
        netProfit,
        roi,
        isProfitable: netProfit > 0,
        buyChain,
        sellChain
      };
    } catch (error) {
      logger.error('Error calculating profit:', error);
      return {
        isProfitable: false,
        error: error.message
      };
    }
  }

  // Get all arbitrage opportunities for all configured tokens
  async getAllOpportunities() {
    const allOpportunities = [];

    try {
      // Check all configured tokens
      for (const tokenSymbol of Object.keys(config.tokens)) {
        // Cross-chain opportunities
        const crossChainOpps = await this.detectCrossChainArbitrage(tokenSymbol);
        allOpportunities.push(...crossChainOpps);

        // Intra-chain opportunities
        const ethIntraOpps = await this.detectIntraChainArbitrage(tokenSymbol, 'ethereum');
        allOpportunities.push(...ethIntraOpps);

        const polyIntraOpps = await this.detectIntraChainArbitrage(tokenSymbol, 'polygon');
        allOpportunities.push(...polyIntraOpps);
      }

      // Sort by ROI
      allOpportunities.sort((a, b) => {
        const roiA = a.profitAnalysis?.roi || 0;
        const roiB = b.profitAnalysis?.roi || 0;
        return roiB - roiA;
      });

      return allOpportunities;
    } catch (error) {
      logger.error('Error getting all arbitrage opportunities:', error);
      return [];
    }
  }

  // Validate an arbitrage opportunity
  validateOpportunity(opportunity) {
    const validations = [];

    // Check if prices are still valid (not too old)
    
    // Sanity checks for realistic opportunities
    if (opportunity.profitAnalysis?.roi > 100) {
      validations.push('ROI too high (>100%) - likely price error');
    }
    
    if (opportunity.profitAnalysis?.roi < 0.1) {
      validations.push('ROI too low (<0.1%) - not profitable after gas');
    }
    
    // Check for extreme price differences
    if (opportunity.difference?.percentage > 50) {
      validations.push('Price difference too high (>50%) - likely error');
    }
    
    // Check for zero or negative prices
    if (opportunity.profitAnalysis?.buyPrice <= 0 || opportunity.profitAnalysis?.sellPrice <= 0) {
      validations.push('Invalid prices (zero or negative)');
    }
    
    // Check for reasonable profit amounts
    if (opportunity.profitAnalysis?.netProfit > 10000) {
      validations.push('Profit too high (>$10k) - likely calculation error');
    }
    const maxAge = 5 * 60 * 1000; // 5 minutes
    if (Date.now() - opportunity.timestamp.getTime() > maxAge) {
      validations.push('Prices are too old');
    }

    // Check if profit is still above threshold
    if (opportunity.profitAnalysis?.roi < config.trading.minProfitPercentage) {
      validations.push('Profit percentage below minimum threshold');
    }
    
    // Check if profit in USD is above minimum
    if (opportunity.profitAnalysis?.netProfit < config.trading.minProfitUSD) {
      validations.push(`Profit below minimum USD threshold ($${config.trading.minProfitUSD})`);
    }

    // Check if gas costs are reasonable
    const maxGasCost = opportunity.profitAnalysis?.grossProfit * 0.5; // Max 50% of gross profit
    if (opportunity.profitAnalysis?.totalGasCost > maxGasCost) {
      validations.push('Gas costs too high');
    }

    return {
      isValid: validations.length === 0,
      errors: validations
    };
  }

  // Get opportunity statistics
  getOpportunityStats(opportunities) {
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
}

module.exports = ArbitrageService;
