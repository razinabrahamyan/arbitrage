require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: {
    compilers: [
      {
        version: "0.8.20",
        settings: {
          optimizer: {
            enabled: true,
            runs: 200
          }
        }
      },
      {
        version: "0.8.19",
        settings: {
          optimizer: {
            enabled: true,
            runs: 200
          }
        }
      }
    ]
  },
  networks: {
    // Testnets
    "polygon-amoy": {
      url: "https://rpc-amoy.polygon.technology/",
      chainId: 80002,
      accounts: [process.env.POLYGON_PRIVATE_KEY || "0x0000000000000000000000000000000000000000000000000000000000000000"],
      gasPrice: 30000000000, // 30 gwei
      gas: 5000000
    },
    "bsc-testnet": {
      url: "https://data-seed-prebsc-1-s1.binance.org:8545/",
      chainId: 97,
      accounts: [process.env.BSC_PRIVATE_KEY || "0x0000000000000000000000000000000000000000000000000000000000000000"],
      gasPrice: 10000000000, // 10 gwei
      gas: 5000000
    },
    // Mainnets
    "polygon": {
      url: "https://polygon-rpc.com/",
      chainId: 137,
      accounts: [process.env.POLYGON_MAINNET_PRIVATE_KEY || "0x0000000000000000000000000000000000000000000000000000000000000000"],
      gasPrice: 30000000000, // 30 gwei
      gas: 5000000
    },
    "bsc": {
      url: "https://bsc-dataseed.binance.org/",
      chainId: 56,
      accounts: [process.env.BSC_MAINNET_PRIVATE_KEY || "0x0000000000000000000000000000000000000000000000000000000000000000"],
      gasPrice: 5000000000, // 5 gwei
      gas: 5000000
    },
    "arbitrum": {
      url: "https://arb1.arbitrum.io/rpc",
      chainId: 42161,
      accounts: [process.env.ARBITRUM_PRIVATE_KEY || "0x0000000000000000000000000000000000000000000000000000000000000000"],
      gasPrice: 100000000, // 0.1 gwei
      gas: 5000000
    },
    "optimism": {
      url: "https://mainnet.optimism.io",
      chainId: 10,
      accounts: [process.env.OPTIMISM_PRIVATE_KEY || "0x0000000000000000000000000000000000000000000000000000000000000000"],
      gasPrice: 1000000, // 0.001 gwei
      gas: 5000000
    }
  },
  etherscan: {
    apiKey: {
      polygonAmoy: process.env.POLYGONSCAN_API_KEY || "",
      bscTestnet: process.env.BSCSCAN_API_KEY || "",
      polygon: process.env.POLYGONSCAN_API_KEY || "",
      bsc: process.env.BSCSCAN_API_KEY || "",
      arbitrum: process.env.ARBISCAN_API_KEY || "",
      optimisticEthereum: process.env.OPTIMISM_API_KEY || ""
    },
    customChains: [
      {
        network: "polygonAmoy",
        chainId: 80002,
        urls: {
          apiURL: "https://www.oklink.com/api/v5/explorer/contract/verify-source-code",
          browserURL: "https://www.oklink.com/amoy"
        }
      }
    ]
  }
};
