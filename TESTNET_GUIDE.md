# 🧪 Flash Loan Arbitrage Testnet Guide

## 🎯 Why Test on Testnet?

✅ **Free BNB** - No real money needed  
✅ **Real DEXs** - Same protocols as mainnet  
✅ **Safe Environment** - No risk of losing funds  
✅ **Same Code** - Identical to mainnet  
✅ **Learn Safely** - Perfect for beginners  

## 🚀 Quick Start

### 1. **Setup Testnet Environment**
```bash
# Run the testnet setup script
node scripts/setup-testnet.js
```

### 2. **Get Free Testnet BNB**
- Visit: https://testnet.binance.org/faucet-smart
- Enter your wallet address
- Click "Give me BNB"
- Wait 1-2 minutes

### 3. **Test the System**
```bash
# Run testnet tests
node test-testnet.js
```

## 📊 BSC Testnet Details

### **Network Information**
- **Name**: BSC Testnet (Chapel)
- **Chain ID**: 97
- **RPC URL**: https://data-seed-prebsc-1-s1.binance.org:8545/
- **Explorer**: https://testnet.bscscan.com/
- **Faucet**: https://testnet.binance.org/faucet-smart

### **Testnet Tokens**
| Token | Address |
|-------|---------|
| **WBNB** | 0xae13d989daC2f0dEbFf460aC112a837C89BAa7cd |
| **BUSD** | 0xeD24FC36d5Ee211Ea25A80239Fb8C4Cfd80f12Ee |
| **USDT** | 0x337610d27c682E347C9cD60BD4b3b107C9d34dDd |
| **USDC** | 0x64544969ed7EBf5f083679233325356EbE738930 |

### **Testnet DEXs**
- **PancakeSwap Testnet**: https://testnet.pancakeswap.finance/
- **BiSwap Testnet**: https://testnet.biswap.org/

## 🔧 Testnet Configuration

### **Environment Variables**
```bash
# BSC Testnet Configuration
BSC_RPC_URL=https://data-seed-prebsc-1-s1.binance.org:8545/
BSC_PRIVATE_KEY=your_testnet_private_key
BSC_CHAIN_ID=97

# Flash Loan Configuration (Testnet)
FLASH_LOAN_ENABLED=true
MAX_FLASH_LOAN_AMOUNT=1000
MIN_PROFIT_AFTER_FEES=1

# Trading Configuration (Conservative for testing)
MIN_PROFIT_PERCENTAGE=0.5
MAX_TRADE_SIZE_USD=500
MIN_PROFIT_USD=2
GAS_LIMIT_BUFFER=1.5
SLIPPAGE_TOLERANCE=1.0

# Testnet Tokens
TESTNET_TOKENS=true

# Monitoring
LOG_LEVEL=debug
```

### **Testnet-Specific Settings**
- **Max Flash Loan**: $1,000 (smaller for testing)
- **Min Profit**: $1 (lower threshold)
- **Gas Buffer**: 1.5x (higher for testnet)
- **Slippage**: 1.0% (higher tolerance)

## 🧪 Testing Process

### **Step 1: Setup Verification**
```bash
# Check network connection
node -e "
const { ethers } = require('ethers');
const provider = new ethers.providers.JsonRpcProvider('https://data-seed-prebsc-1-s1.binance.org:8545/');
provider.getNetwork().then(network => {
  console.log('Network:', network.name, 'Chain ID:', network.chainId);
});
"
```

### **Step 2: Balance Check**
```bash
# Check testnet BNB balance
node -e "
const { ethers } = require('ethers');
const provider = new ethers.providers.JsonRpcProvider('https://data-seed-prebsc-1-s1.binance.org:8545/');
provider.getBalance('YOUR_WALLET_ADDRESS').then(balance => {
  console.log('BNB Balance:', ethers.utils.formatEther(balance));
});
"
```

### **Step 3: Run Testnet Tests**
```bash
# Comprehensive testnet testing
node test-testnet.js
```

### **Step 4: Deploy Testnet Contract**
```bash
# Deploy flash loan contract to testnet
npx hardhat run scripts/deployFlashLoan.js --network bsc-testnet
```

## 📈 Testnet vs Mainnet Comparison

| Aspect | Testnet | Mainnet |
|--------|---------|---------|
| **Cost** | Free | Real money |
| **BNB** | Free from faucet | Must purchase |
| **Gas Fees** | Free | Real gas costs |
| **Risk** | None | Real financial risk |
| **DEXs** | Testnet versions | Real DEXs |
| **Liquidity** | Limited | Full liquidity |
| **Opportunities** | Fewer | More opportunities |

## 🎯 Testnet Testing Scenarios

### **Scenario 1: Basic Setup Test**
```javascript
// Test network connection and configuration
const provider = new ethers.providers.JsonRpcProvider(testnetRpcUrl);
const network = await provider.getNetwork();
console.log('Connected to:', network.name);
```

### **Scenario 2: Opportunity Detection Test**
```javascript
// Test opportunity detection on testnet
const opportunities = await flashLoanService.detectFlashLoanOpportunities('BUSD', 'bsc');
console.log('Found opportunities:', opportunities.length);
```

### **Scenario 3: Validation Test**
```javascript
// Test opportunity validation
const validation = flashLoanService.validateFlashLoanOpportunity(opportunity);
console.log('Validation result:', validation.isValid);
```

### **Scenario 4: Gas Estimation Test**
```javascript
// Test gas cost estimation
const gasCost = await flashLoanService.estimateFlashLoanGasCost('bsc');
console.log('Estimated gas cost:', gasCost);
```

## 🚨 Testnet Limitations

### **Limited Liquidity**
- Testnet DEXs have less liquidity
- Fewer trading pairs available
- May not find many arbitrage opportunities

### **Price Differences**
- Testnet prices may not reflect mainnet
- Limited price feeds
- Less accurate arbitrage calculations

### **Network Stability**
- Testnet may be less stable
- Occasional downtime
- Slower transaction processing

## 💡 Testnet Best Practices

### **1. Start Small**
- Use small flash loan amounts
- Test with minimal profit thresholds
- Gradually increase parameters

### **2. Monitor Closely**
- Watch for failed transactions
- Monitor gas costs
- Track opportunity detection

### **3. Document Everything**
- Log all test results
- Note any issues or errors
- Keep track of successful tests

### **4. Iterate and Improve**
- Adjust parameters based on results
- Fix any issues found
- Optimize for mainnet

## 🔍 Troubleshooting Testnet Issues

### **Common Issues**

1. **"No opportunities found"**
   - Testnet has limited liquidity
   - Try different tokens
   - Lower profit thresholds

2. **"Transaction failed"**
   - Check gas limits
   - Verify token addresses
   - Ensure sufficient BNB balance

3. **"Network connection error"**
   - Check RPC URL
   - Verify network configuration
   - Try alternative RPC endpoints

### **Debug Commands**
```bash
# Check network status
curl -X POST -H "Content-Type: application/json" \
  --data '{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}' \
  https://data-seed-prebsc-1-s1.binance.org:8545/

# Check gas price
node -e "
const { ethers } = require('ethers');
const provider = new ethers.providers.JsonRpcProvider('https://data-seed-prebsc-1-s1.binance.org:8545/');
provider.getGasPrice().then(price => {
  console.log('Gas price:', ethers.utils.formatUnits(price, 'gwei'), 'Gwei');
});
"
```

## 📋 Testnet Checklist

### **Before Testing**
- [ ] Setup testnet environment
- [ ] Get free testnet BNB
- [ ] Verify network connection
- [ ] Check wallet balance
- [ ] Deploy testnet contract

### **During Testing**
- [ ] Run opportunity detection
- [ ] Validate opportunities
- [ ] Test gas estimation
- [ ] Monitor transaction success
- [ ] Document results

### **After Testing**
- [ ] Review all test results
- [ ] Identify any issues
- [ ] Adjust parameters
- [ ] Plan mainnet deployment
- [ ] Document lessons learned

## 🎉 Success Criteria

### **Testnet Success Indicators**
- ✅ Network connection stable
- ✅ Opportunity detection working
- ✅ Validation system functional
- ✅ Gas estimation accurate
- ✅ No critical errors
- ✅ Ready for mainnet

### **Ready for Mainnet When**
- All testnet tests pass
- No critical issues found
- Parameters optimized
- Risk management in place
- Monitoring systems ready

---

**Remember**: Testnet is your safe playground. Take your time, test thoroughly, and only move to mainnet when you're confident!
