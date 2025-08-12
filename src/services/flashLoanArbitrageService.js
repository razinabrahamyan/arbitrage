const { ethers } = require('ethers');
const Big = require('big.js');
const logger = require('../utils/logger');
const config = require('../config/config');
const PriceService = require('./priceService');

class FlashLoanArbitrageService {
  constructor() {
    this.priceService = new PriceService();
    this.flashLoanProviders = {
      aave: {
        polygon: '0x8dFf5E27EA6b7AC08EbFdf9eB090F32ee9a30fcf', // Aave V3 Pool
        bsc: '0x4a1c3aD6Ed28a636ee1751C69071f6bE75ddab53' // Aave V3 Pool on BSC
      },
      dydx: {
        ethereum: '0x1E0447b19BB6EcFdAe1e4AE1694b0C3659614e4e'
      }
    };
    
    this.dexRouters = {
      polygon: {
        quickswap: '0xa5E0829CaCEd8fFDD4De3c43696c57F7D7A678ff',
        sushiswap: '0x1b02dA8Cb0d097eB8D57A175b88c7D8b47997506',
        apeswap: '0xC0788A3aD43d79aa53B09c2EaCc313A787d1d607'
      },
      bsc: {
        pancakeswap: '0x10ED43C718714eb63d5aA57B78B54704E256024E',
        biswap: '0x3a6d8cA21D1CF76F653A67577FA0D27453350dD8',
        apeswap: '0xcF0feBd3f17CEf5b47b0cD257aCf6025c5BFf3b7'
      }
    };
  }

  // Detect flash loan arbitrage opportunities
  async detectFlashLoanOpportunities(tokenSymbol, chain = 'polygon') {
    try {
      const tokenConfig = config.tokens[tokenSymbol];
      if (!tokenConfig || !tokenConfig[chain]) {
        throw new Error(`Token ${tokenSymbol} not configured for ${chain}`);
      }

      const tokenAddress = tokenConfig[chain];
      const prices = await this.priceService.getAllPrices(tokenAddress, chain);
      
      const opportunities = [];
      const sources = Object.keys(prices).filter(source => prices[source]);

      // Compare all DEX pairs
      for (let i = 0; i < sources.length; i++) {
        for (let j = i + 1; j < sources.length; j++) {
          const source1 = sources[i];
          const source2 = sources[j];
          const price1 = prices[source1];
          const price2 = prices[source2];

          const difference = this.priceService.calculatePriceDifference(price1, price2);
          if (!difference || difference.percentage < config.trading.minProfitPercentage) {
            continue;
          }

          // Determine buy/sell direction
          let buySource, sellSource, buyPrice, sellPrice;
          if (price1 < price2) {
            buySource = source1;
            sellSource = source2;
            buyPrice = price1;
            sellPrice = price2;
          } else {
            buySource = source2;
            sellSource = source1;
            buyPrice = price2;
            sellPrice = price1;
          }

          const opportunity = {
            token: tokenSymbol,
            chain: chain,
            tokenAddress: tokenAddress,
            buySource: {
              name: buySource,
              price: buyPrice,
              router: this.getRouterAddress(buySource, chain)
            },
            sellSource: {
              name: sellSource,
              price: sellPrice,
              router: this.getRouterAddress(sellSource, chain)
            },
            difference: difference,
            timestamp: new Date(),
            type: 'flash-loan'
          };

          // Calculate flash loan profit
          const profitAnalysis = await this.calculateFlashLoanProfit(opportunity);
          if (profitAnalysis.isProfitable) {
            opportunity.profitAnalysis = profitAnalysis;
            opportunities.push(opportunity);
          }
        }
      }

      return opportunities;
    } catch (error) {
      logger.error(`Error detecting flash loan arbitrage for ${tokenSymbol} on ${chain}:`, error);
      return [];
    }
  }

  // Calculate profit for flash loan arbitrage
  async calculateFlashLoanProfit(opportunity) {
    try {
      const { buyPrice, sellPrice } = opportunity;
      const flashLoanAmount = config.trading.maxTradeSizeUSD;
      
      // Calculate token amount to borrow
      const tokenAmount = flashLoanAmount / buyPrice;
      
      // Calculate gross profit
      const grossProfit = (sellPrice - buyPrice) * tokenAmount;
      
      // Flash loan fees (typically 0.09% for Aave)
      const flashLoanFee = flashLoanAmount * 0.0009; // 0.09%
      
      // Gas costs for the entire transaction
      const gasCost = await this.estimateFlashLoanGasCost(opportunity.chain);
      
      // Net profit
      const netProfit = grossProfit - flashLoanFee - gasCost;
      
      // ROI
      const roi = (netProfit / flashLoanAmount) * 100;
      
      return {
        flashLoanAmount,
        tokenAmount,
        buyPrice,
        sellPrice,
        grossProfit,
        flashLoanFee,
        gasCost,
        netProfit,
        roi,
        isProfitable: netProfit > 0,
        minProfitThreshold: config.trading.minProfitUSD
      };
    } catch (error) {
      logger.error('Error calculating flash loan profit:', error);
      return {
        isProfitable: false,
        error: error.message
      };
    }
  }

  // Execute flash loan arbitrage
  async executeFlashLoanArbitrage(opportunity) {
    try {
      logger.info(`Executing flash loan arbitrage for ${opportunity.token} on ${opportunity.chain}`);
      
      // Validate opportunity
      const validation = this.validateFlashLoanOpportunity(opportunity);
      if (!validation.isValid) {
        throw new Error(`Invalid opportunity: ${validation.errors.join(', ')}`);
      }

      // Get provider and wallet
      const provider = this.getProvider(opportunity.chain);
      const wallet = this.getWallet(opportunity.chain);
      
      // Create flash loan contract
      const flashLoanContract = await this.createFlashLoanContract(opportunity, provider, wallet);
      
      // Execute the flash loan
      const tx = await flashLoanContract.executeFlashLoan(
        opportunity.tokenAddress,
        opportunity.profitAnalysis.flashLoanAmount,
        opportunity.buySource.router,
        opportunity.sellSource.router,
        {
          gasLimit: 500000,
          gasPrice: await provider.getGasPrice()
        }
      );
      
      logger.info(`Flash loan arbitrage transaction sent: ${tx.hash}`);
      
      // Wait for confirmation
      const receipt = await tx.wait();
      
      if (receipt.status === 1) {
        logger.info(`Flash loan arbitrage successful! Profit: $${opportunity.profitAnalysis.netProfit.toFixed(2)}`);
        return {
          success: true,
          txHash: tx.hash,
          profit: opportunity.profitAnalysis.netProfit,
          gasUsed: receipt.gasUsed.toString()
        };
      } else {
        throw new Error('Transaction failed');
      }
      
    } catch (error) {
      logger.error('Error executing flash loan arbitrage:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Create flash loan contract
  async createFlashLoanContract(opportunity, provider, wallet) {
    const flashLoanABI = [
      'function executeFlashLoan(address asset, uint256 amount, address buyRouter, address sellRouter) external',
      'function executeOperation(address asset, uint256 amount, uint256 premium, address initiator, bytes calldata params) external returns (bool)'
    ];
    
    const flashLoanAddress = this.flashLoanProviders.aave[opportunity.chain];
    return new ethers.Contract(flashLoanAddress, flashLoanABI, wallet);
  }

  // Get router address for a DEX
  getRouterAddress(dexName, chain) {
    const routers = this.dexRouters[chain];
    if (!routers) {
      throw new Error(`Chain ${chain} not supported for flash loans`);
    }
    
    const router = routers[dexName.toLowerCase()];
    if (!router) {
      throw new Error(`DEX ${dexName} not supported on ${chain}`);
    }
    
    return router;
  }

  // Estimate gas cost for flash loan
  async estimateFlashLoanGasCost(chain) {
    const gasEstimates = {
      polygon: 0.0000001, // ~$0.01-0.10
      bsc: 0.0000002,     // ~$0.10-0.50
      arbitrum: 0.0000003, // ~$0.10-1.00
      optimism: 0.0000003  // ~$0.10-1.00
    };
    
    const gasPrice = gasEstimates[chain] || 0.0000001;
    const estimatedGas = 400000; // Approximate gas for flash loan + 2 swaps
    
    return gasPrice * estimatedGas;
  }

  // Get provider for a chain
  getProvider(chain) {
    const rpcUrl = config[chain]?.rpcUrl;
    if (!rpcUrl) {
      throw new Error(`RPC URL not configured for ${chain}`);
    }
    return new ethers.providers.JsonRpcProvider(rpcUrl);
  }

  // Get wallet for a chain
  getWallet(chain) {
    const privateKey = config[chain]?.privateKey;
    if (!privateKey) {
      throw new Error(`Private key not configured for ${chain}`);
    }
    const provider = this.getProvider(chain);
    return new ethers.Wallet(privateKey, provider);
  }

  // Validate flash loan opportunity
  validateFlashLoanOpportunity(opportunity) {
    const validations = [];
    
    // Check if prices are still valid
    const maxAge = 2 * 60 * 1000; // 2 minutes for flash loans
    if (Date.now() - opportunity.timestamp.getTime() > maxAge) {
      validations.push('Prices are too old for flash loan');
    }
    
    // Check minimum profit
    if (opportunity.profitAnalysis?.netProfit < config.trading.minProfitUSD) {
      validations.push(`Profit below minimum threshold ($${config.trading.minProfitUSD})`);
    }
    
    // Check ROI threshold
    if (opportunity.profitAnalysis?.roi < config.trading.minProfitPercentage) {
      validations.push('ROI below minimum threshold');
    }
    
    // Check for extreme values
    if (opportunity.profitAnalysis?.roi > 50) {
      validations.push('ROI too high (>50%) - likely price error');
    }
    
    if (opportunity.difference?.percentage > 20) {
      validations.push('Price difference too high (>20%) - likely error');
    }
    
    // Check if flash loan amount is reasonable
    if (opportunity.profitAnalysis?.flashLoanAmount > 100000) {
      validations.push('Flash loan amount too high (>$100k)');
    }
    
    return {
      isValid: validations.length === 0,
      errors: validations
    };
  }

  // Get all flash loan opportunities across supported chains
  async getAllFlashLoanOpportunities() {
    const allOpportunities = [];
    const supportedChains = ['polygon', 'bsc']; // Low fee chains
    
    try {
      for (const tokenSymbol of Object.keys(config.tokens)) {
        for (const chain of supportedChains) {
          if (config.tokens[tokenSymbol][chain]) {
            const opportunities = await this.detectFlashLoanOpportunities(tokenSymbol, chain);
            allOpportunities.push(...opportunities);
          }
        }
      }
      
      // Sort by ROI
      allOpportunities.sort((a, b) => {
        const roiA = a.profitAnalysis?.roi || 0;
        const roiB = b.profitAnalysis?.roi || 0;
        return roiB - roiA;
      });
      
      return allOpportunities;
    } catch (error) {
      logger.error('Error getting all flash loan opportunities:', error);
      return [];
    }
  }

  // Monitor and execute profitable opportunities
  async monitorAndExecute() {
    try {
      logger.info('Starting flash loan arbitrage monitoring...');
      
      const opportunities = await this.getAllFlashLoanOpportunities();
      
      if (opportunities.length === 0) {
        logger.info('No profitable flash loan opportunities found');
        return;
      }
      
      // Execute the most profitable opportunity
      const bestOpportunity = opportunities[0];
      logger.info(`Best opportunity: ${bestOpportunity.token} on ${bestOpportunity.chain} - ROI: ${bestOpportunity.profitAnalysis.roi.toFixed(2)}%`);
      
      const result = await this.executeFlashLoanArbitrage(bestOpportunity);
      
      if (result.success) {
        logger.info(`Flash loan arbitrage executed successfully! Profit: $${result.profit.toFixed(2)}`);
      } else {
        logger.error(`Flash loan arbitrage failed: ${result.error}`);
      }
      
    } catch (error) {
      logger.error('Error in flash loan monitoring:', error);
    }
  }
}

module.exports = FlashLoanArbitrageService;
