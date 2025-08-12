// BSC Testnet Configuration
const testnetConfig = {
  // Network Configuration
  bsc: {
    rpcUrl: 'https://data-seed-prebsc-1-s1.binance.org:8545/',
    privateKey: process.env.BSC_PRIVATE_KEY,
    chainId: 97,
    name: 'BSC Testnet'
  },

  // Testnet Token Addresses (BSC Testnet)
  tokens: {
    WBNB: {
      bsc: '0xae13d989daC2f0dEbFf460aC112a837C89BAa7cd'
    },
    BUSD: {
      bsc: '0xeD24FC36d5Ee211Ea25A80239Fb8C4Cfd80f12Ee'
    },
    USDT: {
      bsc: '0x337610d27c682E347C9cD60BD4b3b107C9d34dDd'
    },
    USDC: {
      bsc: '0x64544969ed7EBf5f083679233325356EbE738930'
    }
  },

  // Testnet DEX Addresses
  dexes: {
    pancakeswap: {
      bsc: '0xD99D1c33F9fC3444f8101754aBC46c52416550D1' // PancakeSwap V2 Router Testnet
    },
    biswap: {
      bsc: '0x3a6d8cA21D1CF76F653A67577FA0D27453350dD8' // BiSwap Router (same as mainnet for testing)
    }
  },

  // Testnet Flash Loan Providers
  flashLoanProviders: {
    aave: {
      bsc: '0x4a1c3aD6Ed28a636ee1751C69071f6bE75ddab53' // Aave V3 Pool (testnet)
    }
  },

  // Testnet-specific settings
  testnet: {
    enabled: true,
    maxFlashLoanAmount: 1000, // Smaller amounts for testing
    minProfitAfterFees: 1,    // Lower threshold for testing
    gasLimitBuffer: 1.5,      // Higher buffer for testnet
    slippageTolerance: 1.0    // Higher slippage for testnet
  },

  // Trading Configuration (Conservative for testnet)
  trading: {
    minProfitPercentage: 0.5,
    maxTradeSizeUSD: 500,     // Smaller trades for testing
    minProfitUSD: 2,          // Lower minimum profit
    gasLimitBuffer: 1.5,
    slippageTolerance: 1.0
  },

  // Monitoring
  monitoring: {
    logLevel: 'debug',        // More detailed logging for testing
    telegramBotToken: process.env.TELEGRAM_BOT_TOKEN,
    telegramChatId: process.env.TELEGRAM_CHAT_ID
  }
};

module.exports = testnetConfig;
