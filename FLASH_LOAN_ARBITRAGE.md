# Flash Loan Arbitrage Module

## What is Flash Loan Arbitrage?

Flash loan arbitrage is a DeFi strategy that allows you to execute arbitrage trades without requiring upfront capital. Here's how it works:

1. **Borrow**: Take a flash loan of a large amount of tokens (e.g., $10,000 USDC)
2. **Execute**: Use the borrowed funds to buy tokens on a cheaper DEX and sell them on a more expensive DEX
3. **Repay**: Repay the flash loan with interest (typically 0.09%)
4. **Profit**: Keep the difference as profit

## Why Low-Fee Chains?

Flash loan arbitrage is most profitable on chains with low transaction fees:

| Chain | Gas Fee | Flash Loan Cost | Best For |
|-------|---------|-----------------|----------|
| **Polygon** | ~$0.01-0.10 | ~$0.10-1.00 | ✅ Excellent |
| **BSC** | ~$0.10-0.50 | ~$0.50-2.00 | ✅ Great |
| **Arbitrum** | ~$0.10-1.00 | ~$1.00-3.00 | ✅ Good |
| **Ethereum** | ~$5-50 | ~$20-200 | ❌ Too expensive |

## Features

### 🔍 Opportunity Detection
- Monitors multiple DEXs on low-fee chains
- Compares prices across different sources
- Calculates potential profit after fees
- Validates opportunities for safety

### 💰 Profit Calculation
- Flash loan fees (0.09% for Aave)
- Gas costs for transactions
- Slippage estimation
- Net profit calculation

### ⚡ Execution
- Automated flash loan execution
- Atomic transactions (all-or-nothing)
- Error handling and rollback
- Profit tracking

## Supported Chains & DEXs

### Polygon
- **DEXs**: QuickSwap, SushiSwap, ApeSwap
- **Flash Loan Provider**: Aave V3
- **Tokens**: USDC, USDT, WETH, WBTC

### BSC (Binance Smart Chain)
- **DEXs**: PancakeSwap, BiSwap, ApeSwap
- **Flash Loan Provider**: Aave V3
- **Tokens**: USDC, USDT, WETH, WBTC, BUSD

## Quick Start

### 1. Environment Setup

Add these variables to your `.env` file:

```bash
# Flash Loan Configuration
FLASH_LOAN_ENABLED=true
MAX_FLASH_LOAN_AMOUNT=10000
MIN_PROFIT_AFTER_FEES=5

# BSC Configuration (recommended for flash loans)
BSC_RPC_URL=https://bsc-dataseed1.binance.org/
BSC_PRIVATE_KEY=your_bsc_private_key
BSCSCAN_API_KEY=your_bscscan_api_key
```

### 2. Deploy Smart Contract

```bash
# Deploy to Polygon
npx hardhat run scripts/deployFlashLoan.js --network polygon

# Deploy to BSC
npx hardhat run scripts/deployFlashLoan.js --network bsc
```

### 3. Test the Module

```bash
node test-flash-loan.js
```

### 4. Use in Your Code

```javascript
const FlashLoanArbitrageService = require('./src/services/flashLoanArbitrageService');

const flashLoanService = new FlashLoanArbitrageService();

// Detect opportunities
const opportunities = await flashLoanService.getAllFlashLoanOpportunities();

// Execute the best opportunity
if (opportunities.length > 0) {
  const result = await flashLoanService.executeFlashLoanArbitrage(opportunities[0]);
  console.log('Profit:', result.profit);
}
```

## How It Works

### 1. Opportunity Detection
```javascript
// The service monitors price differences between DEXs
const opportunities = await flashLoanService.detectFlashLoanOpportunities('USDC', 'polygon');
```

### 2. Profit Calculation
```javascript
// Calculates profit after all fees
const profit = await flashLoanService.calculateFlashLoanProfit(opportunity);
// Returns: { netProfit, roi, isProfitable, ... }
```

### 3. Execution
```javascript
// Executes the flash loan arbitrage
const result = await flashLoanService.executeFlashLoanArbitrage(opportunity);
// Returns: { success, profit, txHash, ... }
```

## Smart Contract Details

The `FlashLoanArbitrage.sol` contract:

- **Flash Loan**: Borrows tokens from Aave V3
- **Arbitrage**: Executes buy/sell trades across DEXs
- **Repayment**: Automatically repays the flash loan
- **Safety**: Includes reentrancy protection and validation

### Key Functions:
- `executeArbitrage()`: Main entry point
- `executeOperation()`: Flash loan callback
- `calculateArbitrageProfit()`: Estimate potential profit
- `emergencyWithdraw()`: Safety function

## Risk Management

### Built-in Protections:
- ✅ Minimum profit thresholds
- ✅ Maximum loan amounts
- ✅ Price validation
- ✅ Gas cost estimation
- ✅ Slippage protection
- ✅ Reentrancy guards

### Best Practices:
1. **Start Small**: Begin with small amounts
2. **Monitor Gas**: Watch gas prices on target chains
3. **Test First**: Use testnets before mainnet
4. **Diversify**: Don't rely on single opportunities
5. **Monitor**: Keep track of all transactions

## Example Profit Calculation

```
Flash Loan Amount: $10,000 USDC
Buy Price: $1.00 (QuickSwap)
Sell Price: $1.02 (SushiSwap)
Price Difference: 2%

Gross Profit: $200
Flash Loan Fee: $9 (0.09%)
Gas Cost: $0.50 (Polygon)
Net Profit: $190.50
ROI: 1.91%
```

## Monitoring & Alerts

The service includes monitoring capabilities:

```javascript
// Monitor and execute automatically
await flashLoanService.monitorAndExecute();

// Get statistics
const stats = flashLoanService.getOpportunityStats(opportunities);
console.log('Average ROI:', stats.averageROI);
```

## Troubleshooting

### Common Issues:

1. **"No profitable opportunities"**
   - Check minimum profit thresholds
   - Verify gas prices are low
   - Ensure price feeds are working

2. **"Transaction failed"**
   - Check gas limits
   - Verify token approvals
   - Ensure sufficient liquidity

3. **"Flash loan reverted"**
   - Check if opportunity still exists
   - Verify slippage settings
   - Ensure proper token paths

### Debug Mode:
```javascript
// Enable detailed logging
process.env.LOG_LEVEL = 'debug';
```

## Security Considerations

- 🔒 **Private Keys**: Never commit private keys to code
- 🔒 **Contract Verification**: Always verify deployed contracts
- 🔒 **Access Control**: Use proper access controls
- 🔒 **Testing**: Test thoroughly on testnets
- 🔒 **Monitoring**: Monitor all transactions

## Support

For issues or questions:
1. Check the logs for error details
2. Verify your configuration
3. Test on testnets first
4. Review gas prices and network conditions

---

**Remember**: Flash loan arbitrage requires careful monitoring and risk management. Start with small amounts and gradually increase as you gain experience.
