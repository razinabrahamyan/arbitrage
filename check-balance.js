const { ethers } = require('ethers');

async function checkBalance() {
  console.log('💰 Checking Testnet Balance\n');
  
  // BSC Testnet - Multiple RPC endpoints
  const bscRpcUrls = [
    'https://data-seed-prebsc-1-s1.binance.org:8545/',
    'https://data-seed-prebsc-2-s1.binance.org:8545/',
    'https://bsc-testnet.public.blastapi.io'
  ];
  
  // Polygon Testnet - Multiple RPC endpoints
  const polygonRpcUrls = [
    'https://polygon-mumbai-bor.publicnode.com',
    'https://rpc.ankr.com/polygon_mumbai',
    'https://polygon-mumbai.blockpi.network/v1/rpc/public'
  ];
  
  const walletAddress = '0x4C4e0d1c22E050F793fCf9B09D84cbA35359C975';
  
  console.log(`Wallet Address: ${walletAddress}\n`);
  
  // Check BSC Testnet Balance
  console.log('=== BSC Testnet Balance ===');
  let bscBalance = '0';
  let bscProvider = null;
  
  for (const rpcUrl of bscRpcUrls) {
    try {
      console.log(`Trying RPC: ${rpcUrl}`);
      const provider = new ethers.JsonRpcProvider(rpcUrl);
      const balance = await provider.getBalance(walletAddress);
      bscBalance = ethers.formatEther(balance);
      bscProvider = provider;
      console.log(`✅ Connected to: ${rpcUrl}`);
      break;
    } catch (error) {
      console.log(`❌ Failed: ${error.message}`);
    }
  }
  
  console.log(`BNB Balance: ${bscBalance} BNB`);
  
  if (parseFloat(bscBalance) > 0) {
    console.log('✅ You have BSC testnet BNB!');
  } else {
    console.log('❌ No BSC testnet BNB found');
    console.log('   Get BNB from: https://faucet.quicknode.com/binance-smart-chain/bnb-testnet');
  }
  
  // Check Polygon Testnet Balance
  console.log('\n=== Polygon Testnet Balance ===');
  let polygonBalance = '0';
  let polygonProvider = null;
  
  for (const rpcUrl of polygonRpcUrls) {
    try {
      console.log(`Trying RPC: ${rpcUrl}`);
      const provider = new ethers.JsonRpcProvider(rpcUrl);
      const balance = await provider.getBalance(walletAddress);
      polygonBalance = ethers.formatEther(balance);
      polygonProvider = provider;
      console.log(`✅ Connected to: ${rpcUrl}`);
      break;
    } catch (error) {
      console.log(`❌ Failed: ${error.message}`);
    }
  }
  
  console.log(`MATIC Balance: ${polygonBalance} MATIC`);
  
  if (parseFloat(polygonBalance) > 0) {
    console.log('✅ You have Polygon testnet MATIC!');
  } else {
    console.log('❌ No Polygon testnet MATIC found');
    console.log('   Get MATIC from: https://faucet.polygon.technology/');
  }
  
  // Summary and Next Steps
  console.log('\n=== Summary & Next Steps ===');
  
  if (parseFloat(bscBalance) > 0) {
    console.log('🎉 You can test on BSC Testnet!');
    console.log('   Run: node scripts/setup-testnet.js');
    console.log(`   You have ${bscBalance} BNB for testing`);
  } else if (parseFloat(polygonBalance) > 0) {
    console.log('🎉 You can test on Polygon Testnet!');
    console.log('   Run: node scripts/setup-polygon-testnet.js');
    console.log(`   You have ${polygonBalance} MATIC for testing`);
  } else {
    console.log('❌ No testnet tokens found');
    console.log('\n🔧 Getting Testnet Tokens:');
    console.log('1. BSC Testnet BNB:');
    console.log('   - https://faucet.quicknode.com/binance-smart-chain/bnb-testnet');
    console.log('   - https://faucets.chain.link/bnb-chain-testnet');
    console.log('2. Polygon Testnet MATIC:');
    console.log('   - https://faucet.polygon.technology/');
    console.log('   - https://mumbaifaucet.com/');
  }
  
  // Network Information
  if (bscProvider) {
    try {
      const network = await bscProvider.getNetwork();
      console.log(`\n📡 BSC Network: ${network.name} (Chain ID: ${network.chainId})`);
    } catch (error) {
      console.log('\n📡 BSC Network: Connected');
    }
  }
  
  if (polygonProvider) {
    try {
      const network = await polygonProvider.getNetwork();
      console.log(`📡 Polygon Network: ${network.name} (Chain ID: ${network.chainId})`);
    } catch (error) {
      console.log('\n📡 Polygon Network: Connected');
    }
  }
}

// Run the check
checkBalance()
  .then(() => {
    console.log('\n✅ Balance check completed!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Balance check failed:', error);
    process.exit(1);
  });
