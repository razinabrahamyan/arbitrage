const { ethers } = require('ethers');
const fs = require('fs');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

async function setupPolygonAmoy() {
  console.log('🧪 Flash Loan Arbitrage - Polygon Amoy Testnet Setup\n');
  
  console.log('=== Polygon Amoy Testnet Configuration ===');
  console.log('Network: Polygon Amoy Testnet');
  console.log('Chain ID: 80002');
  console.log('RPC URL: https://rpc-amoy.polygon.technology/');
  console.log('Explorer: https://www.oklink.com/amoy');
  console.log('Faucet: https://faucet.polygon.technology/\n');
  
  // Step 1: Create or import wallet
  console.log('=== Step 1: Wallet Setup ===');
  const walletChoice = await askQuestion(
    'Do you want to:\n' +
    '1. Create a new testnet wallet\n' +
    '2. Use existing wallet\n' +
    'Enter choice (1 or 2): '
  );
  
  let privateKey, walletAddress;
  
  if (walletChoice === '1') {
    console.log('\n📝 Creating new testnet wallet...');
    const wallet = ethers.Wallet.createRandom();
    privateKey = wallet.privateKey;
    walletAddress = wallet.address;
    
    console.log('✅ New testnet wallet created!');
    console.log(`Address: ${walletAddress}`);
    console.log(`Private Key: ${privateKey}`);
    console.log('\n⚠️  Save this private key for testnet use only!');
    
  } else if (walletChoice === '2') {
    console.log('\n📝 Using existing wallet...');
    privateKey = await askQuestion('Enter your private key (0x...): ');
    
    try {
      const wallet = new ethers.Wallet(privateKey);
      walletAddress = wallet.address;
      console.log(`✅ Wallet address: ${walletAddress}`);
    } catch (error) {
      console.log('❌ Invalid private key!');
      process.exit(1);
    }
  }
  
  // Step 2: Get testnet MATIC
  console.log('\n=== Step 2: Get Testnet MATIC ===');
  console.log(`Your wallet address: ${walletAddress}\n`);
  console.log('🆓 Getting free testnet MATIC:');
  console.log('1. Visit: https://faucet.polygon.technology/');
  console.log('2. Connect your wallet (MetaMask)');
  console.log('3. Select "Amoy" network (not Mumbai)');
  console.log('4. Click "Submit" to get MATIC');
  console.log('5. Wait 1-2 minutes for MATIC to arrive\n');
  
  const getMATIC = await askQuestion('Have you requested testnet MATIC? (y/n): ');
  if (getMATIC.toLowerCase() !== 'y') {
    console.log('Please get testnet MATIC first, then run this script again.');
    process.exit(0);
  }
  
  // Step 3: Create testnet configuration
  console.log('\n=== Step 3: Polygon Amoy Testnet Configuration ===');
  
  const testnetConfig = {
    rpcUrl: 'https://rpc-amoy.polygon.technology/',
    chainId: 80002,
    name: 'Polygon Amoy Testnet',
    explorer: 'https://www.oklink.com/amoy',
    faucet: 'https://faucet.polygon.technology/'
  };
  
  const envContent = `# Polygon Amoy Testnet Configuration
POLYGON_RPC_URL=${testnetConfig.rpcUrl}
POLYGON_PRIVATE_KEY=${privateKey}
POLYGON_CHAIN_ID=${testnetConfig.chainId}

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

# Testnet Tokens (Polygon Amoy)
TESTNET_TOKENS=true

# Monitoring
LOG_LEVEL=debug
`;
  
  console.log('Creating .env file for Polygon Amoy testnet...');
  fs.writeFileSync('.env', envContent);
  console.log('✅ .env file created for Polygon Amoy testnet!');
  
  // Step 4: Verify setup
  console.log('\n=== Step 4: Verify Testnet Setup ===');
  
  try {
    const provider = new ethers.JsonRpcProvider(testnetConfig.rpcUrl);
    const wallet = new ethers.Wallet(privateKey, provider);
    
    const balance = await provider.getBalance(walletAddress);
    const balanceMATIC = ethers.formatEther(balance);
    
    console.log(`Wallet address: ${walletAddress}`);
    console.log(`Testnet MATIC balance: ${balanceMATIC} MATIC`);
    
    if (parseFloat(balanceMATIC) < 0.01) {
      console.log('⚠️  Warning: Low testnet MATIC balance!');
      console.log('   Please wait a few minutes for the faucet to send MATIC.');
      console.log('   Or request more from the faucet.');
    } else {
      console.log('✅ Sufficient testnet MATIC for testing!');
    }
    
    // Check network
    const network = await provider.getNetwork();
    console.log(`Connected to: ${network.name} (Chain ID: ${network.chainId})`);
    
  } catch (error) {
    console.log('❌ Error connecting to testnet:', error.message);
  }
  
  // Step 5: Testnet-specific information
  console.log('\n=== Step 5: Polygon Amoy Testnet Information ===');
  console.log('🔗 Testnet Resources:');
  console.log(`   RPC URL: ${testnetConfig.rpcUrl}`);
  console.log(`   Explorer: ${testnetConfig.explorer}`);
  console.log(`   Faucet: ${testnetConfig.faucet}`);
  console.log(`   Chain ID: ${testnetConfig.chainId}`);
  
  console.log('\n🏦 Testnet DEXs:');
  console.log('   QuickSwap Testnet: https://testnet.quickswap.exchange/');
  console.log('   SushiSwap Testnet: https://testnet.sushi.com/');
  
  console.log('\n💰 Testnet Tokens:');
  console.log('   WMATIC: 0x9c3C9283D3e44854697Cd22D3Faa240Cfb032889');
  console.log('   USDC: 0xe6b8a5CF854791412c1f6EFC7CAf629f5Df1c747');
  console.log('   USDT: 0xA02f6adc7926efeBBd59Fd43A84f4E0c0c91e832');
  console.log('   DAI: 0x001B3B4d0F3714Ca98ba10F6042DaEbF0B1B7b6F');
  
  // Step 6: Next steps
  console.log('\n=== Step 6: Next Steps ===');
  console.log('1. Test the setup:');
  console.log('   node test-polygon-amoy.js');
  console.log('');
  console.log('2. Deploy testnet contract:');
  console.log('   npx hardhat run scripts/deployFlashLoan.js --network polygon-amoy');
  console.log('');
  console.log('3. Run testnet monitoring:');
  console.log('   node src/index.js');
  console.log('');
  console.log('4. Check testnet transactions:');
  console.log(`   ${testnetConfig.explorer}/address/${walletAddress}`);
  console.log('');
  console.log('🎉 Polygon Amoy testnet setup complete! You can now safely test flash loan arbitrage!');
  
  rl.close();
}

function askQuestion(question) {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer.trim());
    });
  });
}

// Run the setup
if (require.main === module) {
  setupPolygonAmoy()
    .then(() => {
      console.log('\n✅ Polygon Amoy testnet setup completed successfully!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n❌ Polygon Amoy testnet setup failed:', error);
      process.exit(1);
    });
}

module.exports = { setupPolygonAmoy };
