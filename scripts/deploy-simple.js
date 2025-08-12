const { ethers } = require("hardhat");

async function main() {
  console.log('🚀 Deploying Flash Loan Arbitrage Contract to Polygon Amoy Testnet\n');
  
  try {
    // Get deployer
    const [deployer] = await ethers.getSigners();
    console.log(`Deploying contracts with account: ${deployer.address}`);
    
    // Check balance
    const balance = await ethers.provider.getBalance(deployer.address);
    console.log(`Account balance: ${ethers.formatEther(balance)} MATIC`);
    
    if (parseFloat(ethers.formatEther(balance)) < 0.01) {
      console.log('❌ Insufficient MATIC for deployment!');
      return;
    }
    
    // Polygon Amoy Testnet Addresses
    const addresses = {
      // Aave V3 Pool (Polygon Amoy testnet)
      aavePool: '0x8dFf5E27EA6b7AC08EbFdf9eB090F32ee9a30fcf',
      
      // DEX Routers
      quickswapRouter: '0xa5E0829CaCEd8fFDD4De3c43696c57F7D7A678ff',
      sushiswapRouter: '0x1b02dA8Cb0d097eB8D57A175b88c7D8b47997506',
      
      // Testnet Tokens
      wmatic: '0x9c3C9283D3e44854697Cd22D3Faa240Cfb032889',
      usdc: '0xe6b8a5CF854791412c1f6EFC7CAf629f5Df1c747',
      usdt: '0xA02f6adc7926efeBBd59Fd43a84f4E0c0c91e832',
      dai: '0x001B3B4d0F3714Ca98ba10F6042DaEbF0B1B7b6F'
    };
    
    console.log('\n=== Deployment Configuration ===');
    console.log(`Aave Pool: ${addresses.aavePool}`);
    console.log(`QuickSwap Router: ${addresses.quickswapRouter}`);
    console.log(`SushiSwap Router: ${addresses.sushiswapRouter}`);
    console.log(`WMATIC: ${addresses.wmatic}`);
    console.log(`USDC: ${addresses.usdc}`);
    console.log(`USDT: ${addresses.usdt}`);
    console.log(`DAI: ${addresses.dai}\n`);
    
    // Deploy FlashLoanArbitrage contract
    console.log('=== Deploying FlashLoanArbitrage Contract ===');
    const FlashLoanArbitrage = await ethers.getContractFactory("FlashLoanArbitrage");
    
    console.log('Deploying FlashLoanArbitrage...');
    console.log(`Lending Pool: ${addresses.aavePool}`);
    console.log(`Owner: ${deployer.address}`);
    
    const flashLoanArbitrage = await FlashLoanArbitrage.deploy(
      addresses.aavePool,
      deployer.address
    );
    
    await flashLoanArbitrage.waitForDeployment();
    
    const contractAddress = await flashLoanArbitrage.getAddress();
    console.log(`\n✅ FlashLoanArbitrage deployed to: ${contractAddress}`);
    
    // Verify deployment
    console.log('\n=== Verifying Deployment ===');
    const code = await ethers.provider.getCode(contractAddress);
    if (code !== '0x') {
      console.log('✅ Contract code deployed successfully');
    } else {
      console.log('❌ Contract deployment failed');
      return;
    }
    
    // Test basic functions
    console.log('\n=== Testing Contract Functions ===');
    
    // Test owner
    const owner = await flashLoanArbitrage.owner();
    console.log(`✅ Owner: ${owner}`);
    
    // Test balance
    const wmaticBalance = await flashLoanArbitrage.getBalance(addresses.wmatic);
    console.log(`✅ WMATIC balance: ${ethers.formatEther(wmaticBalance)}`);
    
    // Test arbitrage profit calculation (simulation)
    console.log('\n=== Testing Arbitrage Profit Calculation ===');
    
    // Create a simple arbitrage path: WMATIC -> USDC -> WMATIC
    const buyPath = [addresses.wmatic, addresses.usdc];
    const sellPath = [addresses.usdc, addresses.wmatic];
    const testAmount = ethers.parseEther("1"); // 1 WMATIC
    
    try {
      const [profit, profitable] = await flashLoanArbitrage.calculateArbitrageProfit(
        addresses.wmatic,
        testAmount,
        addresses.quickswapRouter,
        addresses.sushiswapRouter,
        buyPath,
        sellPath
      );
      
      console.log(`Test arbitrage calculation:`);
      console.log(`  Amount: ${ethers.formatEther(testAmount)} WMATIC`);
      console.log(`  Profitable: ${profitable}`);
      console.log(`  Potential profit: ${ethers.formatEther(profit)} WMATIC`);
      
    } catch (error) {
      console.log(`⚠️  Arbitrage calculation test failed (expected on testnet): ${error.message}`);
    }
    
    // Save deployment info
    const deploymentInfo = {
      network: 'Polygon Amoy Testnet',
      chainId: (await ethers.provider.getNetwork()).chainId,
      contractAddress: contractAddress,
      deployer: deployer.address,
      owner: owner,
      aavePool: addresses.aavePool,
      quickswapRouter: addresses.quickswapRouter,
      sushiswapRouter: addresses.sushiswapRouter,
      tokens: addresses,
      deploymentTx: flashLoanArbitrage.deploymentTransaction().hash,
      timestamp: new Date().toISOString()
    };
    
    const fs = require('fs');
    fs.writeFileSync('deployment-info.json', JSON.stringify(deploymentInfo, null, 2));
    console.log('\n✅ Deployment info saved to deployment-info.json');
    
    // Next steps
    console.log('\n=== Next Steps ===');
    console.log('1. Test arbitrage opportunity detection');
    console.log('2. Execute a small test flash loan');
    console.log('3. Monitor for profitable opportunities');
    console.log('4. Scale up when confident');
    
    console.log('\n🔗 Contract Explorer:');
    console.log(`https://www.oklink.com/amoy/address/${contractAddress}`);
    
    console.log('\n🎉 Flash Loan Arbitrage Contract deployed successfully!');
    console.log('Ready to execute arbitrage trades! 🚀');
    
  } catch (error) {
    console.error('❌ Deployment failed:', error);
    console.error('Error details:', error.message);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
