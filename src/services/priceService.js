const axios = require('axios');
const { ethers } = require('ethers');
const logger = require('../utils/logger');
const config = require('../config/config');

class PriceService {
  constructor() {
    this.ethereumProvider = new ethers.JsonRpcProvider(config.ethereum.rpcUrl);
    this.polygonProvider = new ethers.JsonRpcProvider(config.polygon.rpcUrl);
    this.priceCache = new Map();
    this.lastUpdate = new Map();
    this.cacheTimeout = 120000; // 2 minutes (increased to reduce API calls)
    this.requestDelays = new Map(); // Track last request times
    this.minRequestInterval = 2000; // 2 seconds between requests
  }

  // Rate limiting helper
  async rateLimit(source) {
    const now = Date.now();
    const lastRequest = this.requestDelays.get(source) || 0;
    const timeSinceLastRequest = now - lastRequest;
    
    if (timeSinceLastRequest < this.minRequestInterval) {
      const delay = this.minRequestInterval - timeSinceLastRequest;
      await new Promise(resolve => setTimeout(resolve, delay));
    }
    
    this.requestDelays.set(source, Date.now());
  }

  // Get price from Uniswap V2
  async getUniswapPrice(tokenAddress, chain = 'ethereum') {
    try {
      await this.rateLimit(`uniswap-${chain}`);
      const provider = chain === 'ethereum' ? this.ethereumProvider : this.polygonProvider;
      const routerAddress = config.dexes.uniswap[chain];
      
      // Uniswap V2 Router ABI (simplified for price calculation)
      const routerABI = [
        'function getAmountsOut(uint amountIn, address[] memory path) public view returns (uint[] memory amounts)'
      ];
      
      const router = new ethers.Contract(routerAddress, routerABI, provider);
      
      // Use WETH as base for price calculation
      const wethAddress = config.tokens.WETH[chain];
      const amountIn = ethers.parseUnits('1', 18); // 1 WETH
      
      const path = [wethAddress, tokenAddress];
      const amounts = await router.getAmountsOut(amountIn, path);
      
      // Calculate price: amount of token per 1 WETH
      const tokenAmount = amounts[1];
      const tokenDecimals = await this.getTokenDecimals(tokenAddress, provider);
      const price = parseFloat(ethers.formatUnits(tokenAmount, tokenDecimals));
      
      return price;
    } catch (error) {
      logger.error(`Error getting Uniswap price for ${tokenAddress} on ${chain}:`, error);
      return null;
    }
  }

  // Get price from SushiSwap
  async getSushiSwapPrice(tokenAddress, chain = 'ethereum') {
    try {
      await this.rateLimit(`sushiswap-${chain}`);
      const provider = chain === 'ethereum' ? this.ethereumProvider : this.polygonProvider;
      const routerAddress = config.dexes.sushiswap[chain];
      
      const routerABI = [
        'function getAmountsOut(uint amountIn, address[] memory path) public view returns (uint[] memory amounts)'
      ];
      
      const router = new ethers.Contract(routerAddress, routerABI, provider);
      const wethAddress = config.tokens.WETH[chain];
      const amountIn = ethers.parseUnits('1', 18);
      
      const path = [wethAddress, tokenAddress];
      const amounts = await router.getAmountsOut(amountIn, path);
      
      const tokenAmount = amounts[1];
      const tokenDecimals = await this.getTokenDecimals(tokenAddress, provider);
      const price = parseFloat(ethers.formatUnits(tokenAmount, tokenDecimals));
      
      return price;
    } catch (error) {
      logger.error(`Error getting SushiSwap price for ${tokenAddress} on ${chain}:`, error);
      return null;
    }
  }

  // Get price from CoinGecko API
  async getCoinGeckoPrice(tokenSymbol) {
    try {
      await this.rateLimit('coingecko');
      
      const response = await axios.get(`https://api.coingecko.com/api/v3/simple/price`, {
        params: {
          ids: tokenSymbol.toLowerCase(),
          vs_currencies: 'usd'
        },
        timeout: 10000,
        headers: {
          'User-Agent': 'ArbitrageBot/1.0'
        }
      });
      
      return response.data[tokenSymbol.toLowerCase()]?.usd || null;
    } catch (error) {
      if (error.response?.status === 429) {
        logger.error(`Rate limited by CoinGecko API. Waiting 60 seconds...`);
        await new Promise(resolve => setTimeout(resolve, 60000));
        return null;
      }
      logger.error(`Error getting CoinGecko price for ${tokenSymbol}:`, error);
      return null;
    }
  }

  // Get token decimals
  async getTokenDecimals(tokenAddress, provider) {
    try {
      const tokenABI = ['function decimals() view returns (uint8)'];
      const token = new ethers.Contract(tokenAddress, tokenABI, provider);
      return await token.decimals();
    } catch (error) {
      logger.error(`Error getting decimals for token ${tokenAddress}:`, error);
      return 18; // Default to 18 decimals
    }
  }

  // Get cached price or fetch new one
  async getPrice(tokenAddress, source = 'uniswap', chain = 'ethereum') {
    const cacheKey = `${tokenAddress}-${source}-${chain}`;
    const now = Date.now();
    
    // Check cache
    if (this.priceCache.has(cacheKey)) {
      const cached = this.priceCache.get(cacheKey);
      if (now - cached.timestamp < this.cacheTimeout) {
        return cached.price;
      }
    }
    
    // Fetch new price
    let price = null;
    switch (source) {
      case 'uniswap':
        price = await this.getUniswapPrice(tokenAddress, chain);
        break;
      case 'sushiswap':
        price = await this.getSushiSwapPrice(tokenAddress, chain);
        break;
      case 'coingecko':
        price = await this.getCoinGeckoPrice(tokenAddress);
        break;
      default:
        throw new Error(`Unknown price source: ${source}`);
    }
    
    // Cache the result
    if (price !== null) {
      this.priceCache.set(cacheKey, {
        price,
        timestamp: now
      });
    }
    
    return price;
  }

  // Get all prices for a token across different sources
  async getAllPrices(tokenAddress, chain = 'ethereum') {
    const prices = {};
    
    try {
      // Get DEX prices only (avoid external APIs to prevent rate limits)
      prices.uniswap = await this.getPrice(tokenAddress, 'uniswap', chain);
      prices.sushiswap = await this.getPrice(tokenAddress, 'sushiswap', chain);
      
      // Skip CoinGecko to avoid rate limits
      // prices.coingecko = await this.getPrice(tokenAddress, 'coingecko');
      
      return prices;
    } catch (error) {
      logger.error(`Error getting all prices for ${tokenAddress}:`, error);
      return prices;
    }
  }

  // Calculate price difference between two sources
  calculatePriceDifference(price1, price2) {
    if (!price1 || !price2) return null;
    
    const difference = Math.abs(price1 - price2);
    const percentage = (difference / Math.min(price1, price2)) * 100;
    
    return {
      difference,
      percentage,
      higherSource: price1 > price2 ? 'source1' : 'source2'
    };
  }

  // Get gas price for a chain
  async getGasPrice(chain = 'ethereum') {
    try {
      const provider = chain === 'ethereum' ? this.ethereumProvider : this.polygonProvider;
      const gasPrice = await provider.getFeeData();
      return gasPrice.gasPrice;
    } catch (error) {
      logger.error(`Error getting gas price for ${chain}:`, error);
      return null;
    }
  }

  // Estimate gas cost for a transaction
  async estimateGasCost(gasLimit, chain = 'ethereum') {
    try {
      const gasPrice = await this.getGasPrice(chain);
      if (!gasPrice) return null;
      
      const gasCost = gasPrice * BigInt(gasLimit);
      return parseFloat(ethers.formatEther(gasCost));
    } catch (error) {
      logger.error(`Error estimating gas cost:`, error);
      return null;
    }
  }
}

module.exports = PriceService;
