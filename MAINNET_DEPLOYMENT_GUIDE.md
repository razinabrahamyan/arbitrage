# 🚀 Mainnet Deployment Guide

## 🌐 **Supported Networks**

### **1. Polygon Mainnet (Recommended)**
- **Chain ID**: 137
- **Gas Fees**: $0.01-0.05 per transaction
- **DEXs**: QuickSwap, SushiSwap, Uniswap V3
- **Lending**: Aave V3 Pool
- **Flash Loan Fee**: 0.09%

### **2. BSC Mainnet**
- **Chain ID**: 56
- **Gas Fees**: $0.10-0.50 per transaction
- **DEXs**: PancakeSwap, BiSwap
- **Lending**: Venus Protocol
- **Flash Loan Fee**: 0.1%

### **3. Arbitrum**
- **Chain ID**: 42161
- **Gas Fees**: $0.50-2.00 per transaction
- **DEXs**: Uniswap V3, SushiSwap
- **Lending**: Aave V3
- **Flash Loan Fee**: 0.09%

### **4. Optimism**
- **Chain ID**: 10
- **Gas Fees**: $0.50-2.00 per transaction
- **DEXs**: Uniswap V3, Velodrome
- **Lending**: Aave V3
- **Flash Loan Fee**: 0.09%

## 🔧 **Setup for Mainnet Deployment**

### **1. Environment Variables**
Add to your `.env` file:

```bash
# Polygon Mainnet
POLYGON_MAINNET_PRIVATE_KEY=your_private_key_here
POLYGON_MAINNET_RPC_URL=https://polygon-rpc.com/

# BSC Mainnet
BSC_MAINNET_PRIVATE_KEY=your_private_key_here
BSC_MAINNET_RPC_URL=https://bsc-dataseed.binance.org/

# Arbitrum Mainnet
ARBITRUM_PRIVATE_KEY=your_private_key_here
ARBITRUM_RPC_URL=https://arb1.arbitrum.io/rpc

# Optimism Mainnet
OPTIMISM_PRIVATE_KEY=your_private_key_here
OPTIMISM_RPC_URL=https://mainnet.optimism.io
```

### **2. Mainnet Addresses**

#### **Polygon Mainnet Addresses:**
```javascript
const addresses = {
  // Aave V3 Pool
  aavePool: '0x794a61358D6845594F94dc1DB02A252b5b4814aD',
  
  // DEX Routers
  quickswapRouter: '0xa5E0829CaCEd8fFDD4De3c43696c57F7D7A678ff',
  sushiswapRouter: '0x1b02dA8Cb0d097eB8D57A175b88c7D8b47997506',
  uniswapRouter: '0xE592427A0AEce92De3Edee1F18E0157C05861564',
  
  // Tokens
  wmatic: '0x0d500B1d8E8eF31E21C99d1Db9A6444d3ADf1270',
  usdc: '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174',
  usdt: '0xc2132D05D31c914a87C6611C10748AEb04B58e8F',
  dai: '0x8f3Cf7ad23Cd3CaDbD9735AFf958023239c6A063'
};
```

#### **BSC Mainnet Addresses:**
```javascript
const addresses = {
  // Venus Protocol
  venusPool: '0xfd36e2c2a6789db23113685031d7f16329158384',
  
  // DEX Routers
  pancakeRouter: '0x10ED43C718714eb63d5aA57B78B54704E256024E',
  biswapRouter: '0x3a6d8cA21D1CF76F653A67577FA0D27453350dD8',
  
  // Tokens
  wbnb: '0xbb4CdB9CBd36B01bD1cBaEF2aF378a0bD5D3D8b8',
  busd: '0xe9e7CEA3DedcA5984780Bafc599bD69ADd087D56',
  usdt: '0x55d398326f99059fF775485246999027B3197955',
  usdc: '0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d'
};
```

## 🚀 **Deployment Commands**

### **Deploy to Polygon Mainnet:**
```bash
npx hardhat run scripts/deploy-simple.js --network polygon
```

### **Deploy to BSC Mainnet:**
```bash
npx hardhat run scripts/deploy-simple.js --network bsc
```

### **Deploy to Arbitrum:**
```bash
npx hardhat run scripts/deploy-simple.js --network arbitrum
```

### **Deploy to Optimism:**
```bash
npx hardhat run scripts/deploy-simple.js --network optimism
```

## 💰 **Required Funds for Deployment**

### **Deployment Costs:**
- **Polygon**: ~0.01-0.05 MATIC ($0.02-0.10)
- **BSC**: ~0.001-0.005 BNB ($0.30-1.50)
- **Arbitrum**: ~0.001-0.005 ETH ($2-10)
- **Optimism**: ~0.001-0.005 ETH ($2-10)

### **Flash Loan Capital:**
- **Minimum**: $100-500 for testing
- **Recommended**: $1,000-10,000 for profitable arbitrage
- **Optimal**: $10,000+ for significant profits

## ⚠️ **Important Security Notes**

### **Before Mainnet Deployment:**
1. **Test thoroughly** on testnet first
2. **Use a dedicated wallet** for arbitrage (not your main wallet)
3. **Start with small amounts** to test the system
4. **Monitor gas prices** and wait for optimal conditions
5. **Keep private keys secure** and never share them

### **Risk Management:**
1. **Set profit thresholds** to avoid unprofitable trades
2. **Monitor slippage** and set appropriate limits
3. **Have emergency stop** functionality
4. **Keep track of all transactions** and profits

## 📊 **Expected Performance**

### **On Polygon Mainnet:**
- **Gas Cost per Arbitrage**: $0.02-0.05
- **Flash Loan Fee**: 0.09% of borrowed amount
- **Minimum Profitable Spread**: 0.2-0.5%
- **Typical ROI**: 0.1-2% per successful arbitrage

### **Example Profitable Scenario:**
```
Flash Loan Amount: $1,000
Flash Loan Fee: $0.90
Gas Cost: $0.03
Total Cost: $0.93

If spread is 1%:
Gross Profit: $10.00
Net Profit: $9.07
ROI: 0.907%
```

## 🔍 **Monitoring and Execution**

### **Monitor Opportunities:**
```bash
node monitor-arbitrage.js
```

### **Execute Arbitrage:**
```bash
node execute-arbitrage.js
```

### **Check System Status:**
```bash
node test-arbitrage-logic.js
```

## 🎯 **Recommended Strategy**

### **1. Start with Polygon Mainnet**
- Lowest fees
- High liquidity
- Established DEXs
- Reliable flash loans

### **2. Expand to Other Networks**
- BSC for higher volume opportunities
- Arbitrum for more sophisticated strategies
- Optimism for additional liquidity

### **3. Scale Gradually**
- Start with $100-500
- Increase capital as you gain confidence
- Monitor performance and adjust strategies

## 🚨 **Emergency Procedures**

### **If Something Goes Wrong:**
1. **Stop all operations** immediately
2. **Check contract state** and balances
3. **Review transaction logs** for errors
4. **Contact support** if needed
5. **Learn from mistakes** and improve

---

**🎉 Your arbitrage system is ready for mainnet deployment!**

Start with Polygon mainnet for the best combination of low fees, high liquidity, and reliable infrastructure.
