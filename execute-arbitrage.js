const { ethers } = require('ethers');

async function executeArbitrage() {
  console.log('🚀 Executing Flash Loan Arbitrage on Polygon Amoy Testnet\n');
  
  try {
    // Configuration
    const config = {
      rpcUrl: 'https://rpc-amoy.polygon.technology/',
      privateKey: '0xe794156daaa7a83210494021d33fd55cc5b439753fb84be48c646e05b38737be',
      walletAddress: '0x94e8bb9ca41B0CFC17f6FD17Ab0fE445d5FC4B61',
      contractAddress: '0x6a55eA379dc1C7663eC4ac19605A9fbdf1757eda' // From deployment
    };
    
    // Polygon Amoy Testnet Addresses
    const addresses = {
      aavePool: '0x8dFf5E27EA6b7AC08EbFdf9eB090F32ee9a30fcf',
      quickswapRouter: '0xa5E0829CaCEd8fFDD4De3c43696c57F7D7A678ff',
      sushiswapRouter: '0x1b02dA8Cb0d097eB8D57A175b88c7D8b47997506',
      wmatic: '0x9c3C9283D3e44854697Cd22D3Faa240Cfb032889',
      usdc: '0xe6b8a5CF854791412c1f6EFC7CAf629f5Df1c747',
      usdt: '0xA02f6adc7926efeBBd59Fd43a84f4E0c0c91e832',
      dai: '0x001B3B4d0F3714Ca98ba10F6042DaEbF0B1B7b6F'
    };
    
    console.log('=== Arbitrage Configuration ===');
    console.log(`Contract: ${config.contractAddress}`);
    console.log(`Wallet: ${config.walletAddress}`);
    console.log(`Network: Polygon Amoy Testnet\n`);
    
    // Connect to network
    const provider = new ethers.JsonRpcProvider(config.rpcUrl);
    const wallet = new ethers.Wallet(config.privateKey, provider);
    
    // Contract ABI (simplified)
    const contractABI = [
      "function executeArbitrage(address asset, uint256 amount, address buyRouter, address sellRouter, address[] calldata buyPath, address[] calldata sellPath) external",
      "function calculateArbitrageProfit(address asset, uint256 amount, address buyRouter, address sellRouter, address[] calldata buyPath, address[] calldata sellPath) external view returns (uint256 profit, bool profitable)",
      "function getBalance(address token) external view returns (uint256)",
      "function owner() external view returns (address)",
      "event ArbitrageExecuted(address token, uint256 flashLoanAmount, uint256 profit, address buyRouter, address sellRouter)",
      "event ArbitrageFailed(address token, string reason)"
    ];
    
    const contract = new ethers.Contract(config.contractAddress, contractABI, wallet);
    
    // Check contract owner
    console.log('=== Contract Verification ===');
    const owner = await contract.owner();
    console.log(`✅ Contract owner: ${owner}`);
    
    if (owner.toLowerCase() !== config.walletAddress.toLowerCase()) {
      console.log('❌ You are not the contract owner!');
      return;
    }
    
    // Check wallet balance
    const balance = await provider.getBalance(config.walletAddress);
    const balanceMATIC = ethers.formatEther(balance);
    console.log(`✅ Wallet balance: ${balanceMATIC} MATIC`);
    
    if (parseFloat(balanceMATIC) < 0.01) {
      console.log('❌ Insufficient MATIC for gas fees!');
      return;
    }
    
    // Test arbitrage opportunity
    console.log('\n=== Testing Arbitrage Opportunity ===');
    
    // Create arbitrage path: WMATIC -> USDC -> WMATIC
    const buyPath = [addresses.wmatic, addresses.usdc];
    const sellPath = [addresses.usdc, addresses.wmatic];
    const testAmount = ethers.parseEther("10"); // 10 WMATIC
    
    console.log(`Testing arbitrage path:`);
    console.log(`  Buy: WMATIC → USDC (via QuickSwap)`);
    console.log(`  Sell: USDC → WMATIC (via SushiSwap)`);
    console.log(`  Amount: ${ethers.formatEther(testAmount)} WMATIC`);
    
    try {
      const [profit, profitable] = await contract.calculateArbitrageProfit(
        addresses.wmatic,
        testAmount,
        addresses.quickswapRouter,
        addresses.sushiswapRouter,
        buyPath,
        sellPath
      );
      
      console.log(`\nArbitrage Analysis:`);
      console.log(`  Profitable: ${profitable}`);
      console.log(`  Potential profit: ${ethers.formatEther(profit)} WMATIC`);
      
      if (profitable && parseFloat(ethers.formatEther(profit)) > 0.001) {
        console.log('\n✅ Profitable opportunity found!');
        
        // Ask user if they want to execute
        console.log('\n=== Execute Arbitrage? ===');
        console.log('This will execute a flash loan arbitrage trade.');
        console.log('⚠️  This is a testnet transaction - no real money involved.');
        console.log('Press Ctrl+C to cancel or wait 10 seconds to execute...');
        
        // Wait 10 seconds
        await new Promise(resolve => setTimeout(resolve, 10000));
        
        console.log('\n🚀 Executing arbitrage...');
        
        // Execute arbitrage
        const tx = await contract.executeArbitrage(
          addresses.wmatic,
          testAmount,
          addresses.quickswapRouter,
          addresses.sushiswapRouter,
          buyPath,
          sellPath,
          {
            gasLimit: 500000
          }
        );
        
        console.log(`Transaction sent: ${tx.hash}`);
        console.log('Waiting for confirmation...');
        
        const receipt = await tx.wait();
        console.log(`✅ Transaction confirmed in block ${receipt.blockNumber}`);
        
        // Check for events
        const events = receipt.logs.map(log => {
          try {
            return contract.interface.parseLog(log);
          } catch {
            return null;
          }
        }).filter(Boolean);
        
        events.forEach(event => {
          if (event.name === 'ArbitrageExecuted') {
            console.log('\n🎉 Arbitrage executed successfully!');
            console.log(`Profit: ${ethers.formatEther(event.args.profit)} WMATIC`);
            console.log(`Flash loan amount: ${ethers.formatEther(event.args.flashLoanAmount)} WMATIC`);
          } else if (event.name === 'ArbitrageFailed') {
            console.log('\n❌ Arbitrage failed!');
            console.log(`Reason: ${event.args.reason}`);
          }
        });
        
      } else {
        console.log('\n❌ No profitable opportunity found.');
        console.log('This is normal on testnet where liquidity is limited.');
      }
      
    } catch (error) {
      console.log(`\n⚠️  Arbitrage calculation failed: ${error.message}`);
      console.log('This is expected on testnet where DEXs may not have sufficient liquidity.');
    }
    
    console.log('\n=== Arbitrage Execution Complete ===');
    console.log('🔗 View transaction on explorer:');
    console.log(`https://www.oklink.com/amoy/address/${config.contractAddress}`);
    
  } catch (error) {
    console.error('❌ Arbitrage execution failed:', error);
  }
}

// Run arbitrage
if (require.main === module) {
  executeArbitrage()
    .then(() => {
      console.log('\n✅ Arbitrage execution completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n❌ Arbitrage execution failed:', error);
      process.exit(1);
    });
}

module.exports = { executeArbitrage };
