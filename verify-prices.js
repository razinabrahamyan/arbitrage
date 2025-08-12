const { ethers } = require('ethers');
const config = require('./src/config/config');

// Simple price verification script
async function verifyPrices() {
  console.log('🔍 Verifying DEX Prices...\n');
  
  const ethereumProvider = new ethers.JsonRpcProvider(config.ethereum.rpcUrl);
  
  // Uniswap V2 Router
  const uniswapRouter = new ethers.Contract(
    config.dexes.uniswap.ethereum,
    ['function getAmountsOut(uint amountIn, address[] memory path) public view returns (uint[] memory amounts)'],
    ethereumProvider
  );
  
  // SushiSwap Router
  const sushiswapRouter = new ethers.Contract(
    config.dexes.sushiswap.ethereum,
    ['function getAmountsOut(uint amountIn, address[] memory path) public view returns (uint[] memory amounts)'],
    ethereumProvider
  );
  
  // WETH and USDT addresses
  const wethAddress = config.tokens.WETH.ethereum;
  const usdtAddress = config.tokens.USDT.ethereum;
  
  // 1 WETH = 10^18 wei
  const oneWeth = ethers.parseUnits('1', 18);
  
  try {
    // Get Uniswap price
    const uniswapAmounts = await uniswapRouter.getAmountsOut(oneWeth, [wethAddress, usdtAddress]);
    const uniswapUsdtAmount = uniswapAmounts[1];
    const uniswapPrice = parseFloat(ethers.formatUnits(uniswapUsdtAmount, 6)); // USDT has 6 decimals
    
    // Get SushiSwap price
    const sushiswapAmounts = await sushiswapRouter.getAmountsOut(oneWeth, [wethAddress, usdtAddress]);
    const sushiswapUsdtAmount = sushiswapAmounts[1];
    const sushiswapPrice = parseFloat(ethers.formatUnits(sushiswapUsdtAmount, 6));
    
    console.log('📊 Current WETH/USDT Prices:');
    console.log(`Uniswap:  1 WETH = ${uniswapPrice.toFixed(2)} USDT`);
    console.log(`SushiSwap: 1 WETH = ${sushiswapPrice.toFixed(2)} USDT`);
    console.log('');
    
    // Calculate difference
    const difference = Math.abs(uniswapPrice - sushiswapPrice);
    const percentage = (difference / Math.min(uniswapPrice, sushiswapPrice)) * 100;
    
    console.log('💰 Arbitrage Analysis:');
    console.log(`Price Difference: ${difference.toFixed(2)} USDT`);
    console.log(`Percentage: ${percentage.toFixed(2)}%`);
    
    // Calculate profit for $1000 trade
    const tradeSize = 1000; // $1000
    const tokenAmount = tradeSize / Math.min(uniswapPrice, sushiswapPrice);
    const grossProfit = difference * tokenAmount;
    const estimatedGasCost = 0.05; // Estimated gas cost in ETH
    const netProfit = grossProfit - estimatedGasCost;
    
    console.log('💰 Profit Analysis (for $1000 trade):');
    console.log(`Gross Profit: $${grossProfit.toFixed(2)}`);
    console.log(`Estimated Gas Cost: $${estimatedGasCost.toFixed(2)}`);
    console.log(`Net Profit: $${netProfit.toFixed(2)}`);
    console.log('');
    
         if (percentage > 1.0 && netProfit >= 10) {
       console.log('✅ Profitable arbitrage opportunity detected!');
       console.log(`✅ Meets requirements: >1% ROI and >$10 profit`);
       if (uniswapPrice < sushiswapPrice) {
         console.log('📈 Strategy: Buy on Uniswap, Sell on SushiSwap');
         console.log(`   Buy: 1 WETH = ${uniswapPrice.toFixed(2)} USDT (Uniswap)`);
         console.log(`   Sell: 1 WETH = ${sushiswapPrice.toFixed(2)} USDT (SushiSwap)`);
       } else {
         console.log('📈 Strategy: Buy on SushiSwap, Sell on Uniswap');
         console.log(`   Buy: 1 WETH = ${sushiswapPrice.toFixed(2)} USDT (SushiSwap)`);
         console.log(`   Sell: 1 WETH = ${uniswapPrice.toFixed(2)} USDT (Uniswap)`);
       }
     } else if (percentage > 0.5) {
       console.log('⚠️ Small arbitrage opportunity detected (below $10 profit threshold)');
       if (uniswapPrice < sushiswapPrice) {
         console.log('📈 Strategy: Buy on Uniswap, Sell on SushiSwap');
       } else {
         console.log('📈 Strategy: Buy on SushiSwap, Sell on Uniswap');
       }
     } else {
       console.log('❌ No significant arbitrage opportunity');
     }
    
  } catch (error) {
    console.error('Error fetching prices:', error);
  }
}

// Run verification
verifyPrices();
