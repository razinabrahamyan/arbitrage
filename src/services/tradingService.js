const { ethers } = require('ethers');
const logger = require('../utils/logger');
const config = require('../config/config');

class TradingService {
  constructor() {
    this.ethereumProvider = new ethers.JsonRpcProvider(config.ethereum.rpcUrl);
    this.polygonProvider = new ethers.JsonRpcProvider(config.polygon.rpcUrl);
    
    this.ethereumWallet = new ethers.Wallet(config.ethereum.privateKey, this.ethereumProvider);
    this.polygonWallet = new ethers.Wallet(config.polygon.privateKey, this.polygonProvider);
    
    this.pendingTrades = new Map();
    this.completedTrades = [];
  }

  // Execute a swap on Uniswap V2
  async executeUniswapSwap(tokenAddress, amountIn, isExactInput = true, chain = 'ethereum') {
    try {
      const provider = chain === 'ethereum' ? this.ethereumProvider : this.polygonProvider;
      const wallet = chain === 'ethereum' ? this.ethereumWallet : this.polygonWallet;
      const routerAddress = config.dexes.uniswap[chain];
      const wethAddress = config.tokens.WETH[chain];

      // Uniswap V2 Router ABI
      const routerABI = [
        'function swapExactTokensForTokens(uint amountIn, uint amountOutMin, address[] calldata path, address to, uint deadline) external returns (uint[] memory amounts)',
        'function swapTokensForExactTokens(uint amountOut, uint amountInMax, address[] calldata path, address to, uint deadline) external returns (uint[] memory amounts)',
        'function swapExactETHForTokens(uint amountOutMin, address[] calldata path, address to, uint deadline) external payable returns (uint[] memory amounts)',
        'function swapTokensForExactETH(uint amountOut, uint amountInMax, address[] calldata path, address to, uint deadline) external returns (uint[] memory amounts)'
      ];

      const router = new ethers.Contract(routerAddress, routerABI, wallet);
      
      const deadline = Math.floor(Date.now() / 1000) + 300; // 5 minutes
      const path = [wethAddress, tokenAddress];
      const slippageTolerance = config.trading.slippageTolerance / 100;

      let tx;
      if (isExactInput) {
        // Swap exact input tokens for output tokens
        const amountOutMin = 0; // We'll calculate this based on slippage
        tx = await router.swapExactTokensForTokens(
          amountIn,
          amountOutMin,
          path,
          wallet.address,
          deadline,
          { gasLimit: 200000 }
        );
      } else {
        // Swap tokens for exact output tokens
        const amountInMax = ethers.MaxUint256; // We'll calculate this based on slippage
        tx = await router.swapTokensForExactTokens(
          amountIn,
          amountInMax,
          path,
          wallet.address,
          deadline,
          { gasLimit: 200000 }
        );
      }

      logger.trade(`Uniswap swap transaction sent: ${tx.hash}`, {
        chain,
        tokenAddress,
        amountIn: ethers.formatEther(amountIn),
        isExactInput
      });

      return tx;
    } catch (error) {
      logger.error(`Error executing Uniswap swap:`, error);
      throw error;
    }
  }

  // Execute a swap on SushiSwap
  async executeSushiSwap(tokenAddress, amountIn, isExactInput = true, chain = 'ethereum') {
    try {
      const provider = chain === 'ethereum' ? this.ethereumProvider : this.polygonProvider;
      const wallet = chain === 'ethereum' ? this.ethereumWallet : this.polygonWallet;
      const routerAddress = config.dexes.sushiswap[chain];
      const wethAddress = config.tokens.WETH[chain];

      const routerABI = [
        'function swapExactTokensForTokens(uint amountIn, uint amountOutMin, address[] calldata path, address to, uint deadline) external returns (uint[] memory amounts)',
        'function swapTokensForExactTokens(uint amountOut, uint amountInMax, address[] calldata path, address to, uint deadline) external returns (uint[] memory amounts)'
      ];

      const router = new ethers.Contract(routerAddress, routerABI, wallet);
      
      const deadline = Math.floor(Date.now() / 1000) + 300;
      const path = [wethAddress, tokenAddress];
      const amountOutMin = 0;

      let tx;
      if (isExactInput) {
        tx = await router.swapExactTokensForTokens(
          amountIn,
          amountOutMin,
          path,
          wallet.address,
          deadline,
          { gasLimit: 200000 }
        );
      } else {
        const amountInMax = ethers.MaxUint256;
        tx = await router.swapTokensForExactTokens(
          amountIn,
          amountInMax,
          path,
          wallet.address,
          deadline,
          { gasLimit: 200000 }
        );
      }

      logger.trade(`SushiSwap swap transaction sent: ${tx.hash}`, {
        chain,
        tokenAddress,
        amountIn: ethers.formatEther(amountIn),
        isExactInput
      });

      return tx;
    } catch (error) {
      logger.error(`Error executing SushiSwap swap:`, error);
      throw error;
    }
  }

  // Execute arbitrage trade
  async executeArbitrageTrade(opportunity) {
    try {
      const tradeId = `trade_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      logger.trade(`Starting arbitrage trade: ${tradeId}`, {
        tradeId,
        token: opportunity.token,
        type: opportunity.type,
        expectedROI: opportunity.profitAnalysis?.roi
      });

      // Validate opportunity
      const validation = this.validateTrade(opportunity);
      if (!validation.isValid) {
        throw new Error(`Trade validation failed: ${validation.errors.join(', ')}`);
      }

      const trades = [];

      if (opportunity.type === 'cross-chain') {
        // Execute cross-chain arbitrage
        const result = await this.executeCrossChainArbitrage(opportunity, tradeId);
        trades.push(result);
      } else {
        // Execute intra-chain arbitrage
        const result = await this.executeIntraChainArbitrage(opportunity, tradeId);
        trades.push(result);
      }

      // Record the trade
      const tradeRecord = {
        id: tradeId,
        opportunity,
        trades,
        timestamp: new Date(),
        status: 'pending'
      };

      this.pendingTrades.set(tradeId, tradeRecord);

      // Wait for confirmations
      await this.waitForConfirmations(trades);

      // Update trade status
      tradeRecord.status = 'completed';
      this.completedTrades.push(tradeRecord);
      this.pendingTrades.delete(tradeId);

      logger.trade(`Arbitrage trade completed: ${tradeId}`, {
        tradeId,
        actualProfit: this.calculateActualProfit(tradeRecord)
      });

      return tradeRecord;
    } catch (error) {
      logger.error(`Error executing arbitrage trade:`, error);
      throw error;
    }
  }

  // Execute cross-chain arbitrage
  async executeCrossChainArbitrage(opportunity, tradeId) {
    const trades = [];

    try {
      // Step 1: Buy on cheaper chain
      const buyChain = opportunity.profitAnalysis.buyChain;
      const buyTokenAddress = opportunity[buyChain].address;
      const buyAmount = ethers.parseEther(opportunity.profitAnalysis.tokenAmount.toString());

      let buyTx;
      if (opportunity[buyChain].source === 'uniswap') {
        buyTx = await this.executeUniswapSwap(buyTokenAddress, buyAmount, true, buyChain);
      } else if (opportunity[buyChain].source === 'sushiswap') {
        buyTx = await this.executeSushiSwap(buyTokenAddress, buyAmount, true, buyChain);
      }

      trades.push({
        type: 'buy',
        chain: buyChain,
        source: opportunity[buyChain].source,
        txHash: buyTx.hash,
        amount: buyAmount
      });

      // Step 2: Bridge tokens (simplified - in reality you'd use a bridge contract)
      logger.trade(`Bridging tokens from ${buyChain} to ${opportunity.profitAnalysis.sellChain}`, {
        tradeId,
        amount: ethers.formatEther(buyAmount)
      });

      // Step 3: Sell on expensive chain
      const sellChain = opportunity.profitAnalysis.sellChain;
      const sellTokenAddress = opportunity[sellChain].address;

      let sellTx;
      if (opportunity[sellChain].source === 'uniswap') {
        sellTx = await this.executeUniswapSwap(sellTokenAddress, buyAmount, false, sellChain);
      } else if (opportunity[sellChain].source === 'sushiswap') {
        sellTx = await this.executeSushiSwap(sellTokenAddress, buyAmount, false, sellChain);
      }

      trades.push({
        type: 'sell',
        chain: sellChain,
        source: opportunity[sellChain].source,
        txHash: sellTx.hash,
        amount: buyAmount
      });

      return trades;
    } catch (error) {
      logger.error(`Error in cross-chain arbitrage execution:`, error);
      throw error;
    }
  }

  // Execute intra-chain arbitrage
  async executeIntraChainArbitrage(opportunity, tradeId) {
    const trades = [];

    try {
      const chain = opportunity.chain;
      const tokenAddress = config.tokens[opportunity.token][chain];
      const amount = ethers.parseEther(opportunity.profitAnalysis.tokenAmount.toString());

      // Buy from cheaper source
      let buyTx;
      if (opportunity.source1.price < opportunity.source2.price) {
        if (opportunity.source1.name === 'uniswap') {
          buyTx = await this.executeUniswapSwap(tokenAddress, amount, true, chain);
        } else if (opportunity.source1.name === 'sushiswap') {
          buyTx = await this.executeSushiSwap(tokenAddress, amount, true, chain);
        }
      } else {
        if (opportunity.source2.name === 'uniswap') {
          buyTx = await this.executeUniswapSwap(tokenAddress, amount, true, chain);
        } else if (opportunity.source2.name === 'sushiswap') {
          buyTx = await this.executeSushiSwap(tokenAddress, amount, true, chain);
        }
      }

      trades.push({
        type: 'buy',
        chain,
        source: opportunity.source1.price < opportunity.source2.price ? opportunity.source1.name : opportunity.source2.name,
        txHash: buyTx.hash,
        amount
      });

      // Sell to expensive source
      let sellTx;
      if (opportunity.source1.price > opportunity.source2.price) {
        if (opportunity.source1.name === 'uniswap') {
          sellTx = await this.executeUniswapSwap(tokenAddress, amount, false, chain);
        } else if (opportunity.source1.name === 'sushiswap') {
          sellTx = await this.executeSushiSwap(tokenAddress, amount, false, chain);
        }
      } else {
        if (opportunity.source2.name === 'uniswap') {
          sellTx = await this.executeUniswapSwap(tokenAddress, amount, false, chain);
        } else if (opportunity.source2.name === 'sushiswap') {
          sellTx = await this.executeSushiSwap(tokenAddress, amount, false, chain);
        }
      }

      trades.push({
        type: 'sell',
        chain,
        source: opportunity.source1.price > opportunity.source2.price ? opportunity.source1.name : opportunity.source2.name,
        txHash: sellTx.hash,
        amount
      });

      return trades;
    } catch (error) {
      logger.error(`Error in intra-chain arbitrage execution:`, error);
      throw error;
    }
  }

  // Wait for transaction confirmations
  async waitForConfirmations(trades) {
    const confirmations = [];
    
    for (const trade of trades) {
      const provider = trade.chain === 'ethereum' ? this.ethereumProvider : this.polygonProvider;
      const receipt = await provider.waitForTransaction(trade.txHash, 1); // Wait for 1 confirmation
      confirmations.push(receipt);
      
      logger.trade(`Transaction confirmed: ${trade.txHash}`, {
        chain: trade.chain,
        type: trade.type,
        gasUsed: receipt.gasUsed.toString()
      });
    }

    return confirmations;
  }

  // Validate trade before execution
  validateTrade(opportunity) {
    const errors = [];

    // Check if we have enough balance
    // This is a simplified check - in reality you'd check actual balances
    if (opportunity.profitAnalysis.tradeSize > config.trading.maxTradeSizeUSD) {
      errors.push('Trade size exceeds maximum allowed');
    }

    // Check if opportunity is still valid
    if (Date.now() - opportunity.timestamp.getTime() > 5 * 60 * 1000) {
      errors.push('Opportunity is too old');
    }

    // Check if profit is still above threshold
    if (opportunity.profitAnalysis.roi < config.trading.minProfitPercentage) {
      errors.push('Profit below minimum threshold');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  // Calculate actual profit from completed trade
  calculateActualProfit(tradeRecord) {
    // This would calculate the actual profit based on the executed trades
    // For now, return the expected profit
    return tradeRecord.opportunity.profitAnalysis.netProfit;
  }

  // Get trade history
  getTradeHistory() {
    return {
      pending: Array.from(this.pendingTrades.values()),
      completed: this.completedTrades
    };
  }

  // Get wallet balances
  async getWalletBalances() {
    try {
      const ethBalance = await this.ethereumProvider.getBalance(this.ethereumWallet.address);
      const polyBalance = await this.polygonProvider.getBalance(this.polygonWallet.address);

      return {
        ethereum: {
          address: this.ethereumWallet.address,
          ethBalance: ethers.formatEther(ethBalance)
        },
        polygon: {
          address: this.polygonWallet.address,
          ethBalance: ethers.formatEther(polyBalance)
        }
      };
    } catch (error) {
      logger.error('Error getting wallet balances:', error);
      throw error;
    }
  }
}

module.exports = TradingService;
