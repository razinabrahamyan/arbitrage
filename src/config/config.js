require('dotenv').config();

const config = {
  // Network Configuration
  ethereum: {
    rpcUrl: process.env.ETHEREUM_RPC_URL,
    privateKey: process.env.ETHEREUM_PRIVATE_KEY,
    chainId: 1,
    name: 'Ethereum'
  },
  
  polygon: {
    rpcUrl: process.env.POLYGON_RPC_URL,
    privateKey: process.env.POLYGON_PRIVATE_KEY,
    chainId: 137,
    name: 'Polygon'
  },

  // API Keys
  apiKeys: {
    infura: process.env.INFURA_API_KEY,
    etherscan: process.env.ETHERSCAN_API_KEY,
    polygonscan: process.env.POLYGONSCAN_API_KEY
  },

  // Trading Configuration
  trading: {
    minProfitPercentage: parseFloat(process.env.MIN_PROFIT_PERCENTAGE) || 1.0, // 1% minimum profit
    maxTradeSizeUSD: parseFloat(process.env.MAX_TRADE_SIZE_USD) || 1000, // $1000 trade size
    minProfitUSD: parseFloat(process.env.MIN_PROFIT_USD) || 10, // $10 minimum profit
    gasLimitBuffer: parseFloat(process.env.GAS_LIMIT_BUFFER) || 1.2,
    slippageTolerance: parseFloat(process.env.SLIPPAGE_TOLERANCE) || 0.5
  },

  // Monitoring
  monitoring: {
    logLevel: process.env.LOG_LEVEL || 'info',
    telegramBotToken: process.env.TELEGRAM_BOT_TOKEN,
    telegramChatId: process.env.TELEGRAM_CHAT_ID
  },

  // Token Addresses
  tokens: {
    USDC: {
      ethereum: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
      polygon: '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174'
    },
    USDT: {
      ethereum: '0xdAC17F958D2ee523a2206206994597C13D831ec7',
      polygon: '0xc2132D05D31c914a87C6611C10748AEb04B58e8F'
    },
    WETH: {
      ethereum: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2',
      polygon: '0x7ceB23fD6bC0adD59E62ac25578270cFf1b9f619'
    },
    WBTC: {
      ethereum: '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599',
      polygon: '0x1BFD67037B42Cf73acF2047067bd4F2C47D9BfD6'
    }
  },

  // DEX Addresses
  dexes: {
    uniswap: {
      ethereum: '0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D',
      polygon: '0xa5E0829CaCEd8fFDD4De3c43696c57F7D7A678ff'
    },
    sushiswap: {
      ethereum: '0xd9e1cE17f2641f24aE83637ab66a2cca9C378B9F',
      polygon: '0x1b02dA8Cb0d097eB8D57A175b88c7D8b47997506'
    }
  },

  // Bridge Addresses
  bridges: {
    polygonBridge: '0xA0c68C638235ee32657e8f720a23ceC1bFc77C77',
    hopProtocol: '0x3666f603Cc164936C1a87f4b4E8B8C8C8C8C8C8C8'
  }
};

// Validation
const requiredEnvVars = [
  'ETHEREUM_RPC_URL',
  'ETHEREUM_PRIVATE_KEY',
  'POLYGON_RPC_URL',
  'POLYGON_PRIVATE_KEY'
];

for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    throw new Error(`Missing required environment variable: ${envVar}`);
  }
}

module.exports = config;
