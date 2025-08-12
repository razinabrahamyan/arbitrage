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

  bsc: {
    rpcUrl: process.env.BSC_RPC_URL || 'https://bsc-dataseed1.binance.org/',
    privateKey: process.env.BSC_PRIVATE_KEY,
    chainId: 56,
    name: 'BSC'
  },

  // API Keys
  apiKeys: {
    infura: process.env.INFURA_API_KEY,
    etherscan: process.env.ETHERSCAN_API_KEY,
    polygonscan: process.env.POLYGONSCAN_API_KEY,
    bscscan: process.env.BSCSCAN_API_KEY
  },

  // Trading Configuration
  trading: {
    minProfitPercentage: parseFloat(process.env.MIN_PROFIT_PERCENTAGE) || 1.0, // 1% minimum profit
    maxTradeSizeUSD: parseFloat(process.env.MAX_TRADE_SIZE_USD) || 1000, // $1000 trade size
    minProfitUSD: parseFloat(process.env.MIN_PROFIT_USD) || 10, // $10 minimum profit
    gasLimitBuffer: parseFloat(process.env.GAS_LIMIT_BUFFER) || 1.2,
    slippageTolerance: parseFloat(process.env.SLIPPAGE_TOLERANCE) || 0.5
  },

  // Flash Loan Configuration
  flashLoan: {
    enabled: process.env.FLASH_LOAN_ENABLED === 'true',
    maxLoanAmount: parseFloat(process.env.MAX_FLASH_LOAN_AMOUNT) || 10000, // $10k max flash loan
    minProfitAfterFees: parseFloat(process.env.MIN_PROFIT_AFTER_FEES) || 5, // $5 minimum profit after fees
    supportedChains: ['polygon', 'bsc'], // Low fee chains for flash loans
    feePercentage: 0.0009 // 0.09% flash loan fee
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
      polygon: '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174',
      bsc: '0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d'
    },
    USDT: {
      ethereum: '0xdAC17F958D2ee523a2206206994597C13D831ec7',
      polygon: '0xc2132D05D31c914a87C6611C10748AEb04B58e8F',
      bsc: '0x55d398326f99059fF775485246999027B3197955'
    },
    WETH: {
      ethereum: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2',
      polygon: '0x7ceB23fD6bC0adD59E62ac25578270cFf1b9f619',
      bsc: '0x2170Ed0880ac9A755fd29B2688956BD959F933F8'
    },
    WBTC: {
      ethereum: '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599',
      polygon: '0x1BFD67037B42Cf73acF2047067bd4F2C47D9BfD6',
      bsc: '0x7130d2A12B9BCbFAe4f2634d864A1Ee1Ce3Ead9c'
    },
    BUSD: {
      bsc: '0xe9e7CEA3DedcA5984780Bafc599bD69ADd087D56'
    },
    WBNB: {
      bsc: '0xbb4CdB9CBd36B01bD1cBaEF2aF0C4E4C4C4C4C4C4'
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
    },
    quickswap: {
      polygon: '0xa5E0829CaCEd8fFDD4De3c43696c57F7D7A678ff'
    },
    pancakeswap: {
      bsc: '0x10ED43C718714eb63d5aA57B78B54704E256024E'
    },
    biswap: {
      bsc: '0x3a6d8cA21D1CF76F653A67577FA0D27453350dD8'
    }
  },

  // Flash Loan Providers
  flashLoanProviders: {
    aave: {
      polygon: '0x8dFf5E27EA6b7AC08EbFdf9eB090F32ee9a30fcf', // Aave V3 Pool
      bsc: '0x4a1c3aD6Ed28a636ee1751C69071f6bE75ddab53' // Aave V3 Pool on BSC
    },
    dydx: {
      ethereum: '0x1E0447b19BB6EcFdAe1e4AE1694b0C3659614e4e'
    }
  },

  // Bridge Addresses
  bridges: {
    polygonBridge: '0xA0c68C638235ee32657e8f720a23ceC1bFc77C77',
    hopProtocol: '0x3666f603Cc164936C1a87f4b4E8B8C8C8C8C8C8C8C8'
  }
};

// Validation
const requiredEnvVars = [
  'ETHEREUM_RPC_URL',
  'ETHEREUM_PRIVATE_KEY',
  'POLYGON_RPC_URL',
  'POLYGON_PRIVATE_KEY'
];

// BSC is optional but recommended for flash loans
if (process.env.BSC_PRIVATE_KEY) {
  requiredEnvVars.push('BSC_PRIVATE_KEY');
}

for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    throw new Error(`Missing required environment variable: ${envVar}`);
  }
}

module.exports = config;
