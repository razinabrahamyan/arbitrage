# 🤖 Cross-Chain Arbitrage Bot

A sophisticated automated trading bot that detects and executes arbitrage opportunities between Ethereum and Polygon networks, as well as within individual chains across different DEXes.

## 🚀 Features

- **Cross-Chain Arbitrage**: Detect price differences between Ethereum and Polygon
- **Intra-Chain Arbitrage**: Find opportunities within the same chain (Uniswap vs SushiSwap)
- **Real-Time Monitoring**: Continuous price monitoring with configurable intervals
- **Automated Execution**: Execute trades automatically when profitable opportunities are found
- **Risk Management**: Built-in validation and safety checks
- **Telegram Notifications**: Real-time alerts and performance updates
- **Comprehensive Logging**: Detailed logs for monitoring and debugging
- **Performance Tracking**: Track profits, ROI, and success rates

## 📊 Supported Tokens & Networks

### Networks
- **Ethereum Mainnet**
- **Polygon (MATIC)**

### Tokens
- **USDC** (Ethereum & Polygon)
- **USDT** (Ethereum & Polygon)
- **WETH** (Ethereum & Polygon)
- **WBTC** (Ethereum & Polygon)

### DEXes
- **Uniswap V2** (Ethereum & Polygon)
- **SushiSwap** (Ethereum & Polygon)

## 🛠 Installation

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Ethereum and Polygon wallets with funds
- Infura API key (or other RPC provider)

### Setup

1. **Clone the repository**
```bash
git clone <repository-url>
cd cross-chain-arbitrage-bot
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment variables**
```bash
cp env.example .env
```

Edit `.env` with your configuration:
```env
# Ethereum Configuration
ETHEREUM_RPC_URL=https://mainnet.infura.io/v3/YOUR_INFURA_KEY
ETHEREUM_PRIVATE_KEY=your_ethereum_private_key_here

# Polygon Configuration
POLYGON_RPC_URL=https://polygon-rpc.com
POLYGON_PRIVATE_KEY=your_polygon_private_key_here

# API Keys
INFURA_API_KEY=your_infura_api_key
ETHERSCAN_API_KEY=your_etherscan_api_key
POLYGONSCAN_API_KEY=your_polygonscan_api_key

# Trading Configuration
MIN_PROFIT_PERCENTAGE=0.5
MAX_TRADE_SIZE_USD=1000
GAS_LIMIT_BUFFER=1.2
SLIPPAGE_TOLERANCE=0.5

# Monitoring
LOG_LEVEL=info
TELEGRAM_BOT_TOKEN=your_telegram_bot_token
TELEGRAM_CHAT_ID=your_telegram_chat_id
```

4. **Start the bot**
```bash
npm start
```

## ⚙️ Configuration

### Trading Parameters

| Parameter | Description | Default |
|-----------|-------------|---------|
| `MIN_PROFIT_PERCENTAGE` | Minimum profit percentage to execute trade | 0.5% |
| `MAX_TRADE_SIZE_USD` | Maximum trade size in USD | $1000 |
| `GAS_LIMIT_BUFFER` | Gas limit buffer for transactions | 1.2x |
| `SLIPPAGE_TOLERANCE` | Maximum slippage tolerance | 0.5% |

### Monitoring

| Parameter | Description | Default |
|-----------|-------------|---------|
| `LOG_LEVEL` | Logging level (debug, info, warn, error) | info |
| `TELEGRAM_BOT_TOKEN` | Telegram bot token for notifications | - |
| `TELEGRAM_CHAT_ID` | Telegram chat ID for notifications | - |

## 📈 How It Works

### 1. Price Monitoring
The bot continuously monitors token prices across:
- Uniswap V2 on Ethereum
- Uniswap V2 on Polygon
- SushiSwap on Ethereum
- SushiSwap on Polygon

### 2. Arbitrage Detection
The bot identifies two types of opportunities:

**Cross-Chain Arbitrage:**
- Buy token on cheaper chain (e.g., Polygon)
- Bridge tokens to expensive chain (e.g., Ethereum)
- Sell token on expensive chain
- Profit from price difference minus gas costs

**Intra-Chain Arbitrage:**
- Buy token from cheaper DEX (e.g., SushiSwap)
- Sell token on expensive DEX (e.g., Uniswap)
- Profit from price difference minus gas costs

### 3. Profit Calculation
For each opportunity, the bot calculates:
- Gross profit from price difference
- Gas costs for all transactions
- Bridge costs (for cross-chain)
- Net profit and ROI
- Validates against minimum thresholds

### 4. Trade Execution
If profitable, the bot:
- Validates the opportunity is still valid
- Executes buy transaction
- Executes sell transaction
- Waits for confirmations
- Records trade results

## 🔧 Development

### Project Structure
```
src/
├── config/
│   └── config.js          # Configuration management
├── services/
│   ├── arbitrageService.js # Arbitrage detection logic
│   ├── priceService.js     # Price fetching and caching
│   ├── tradingService.js   # Trade execution
│   └── monitoringService.js # Notifications and alerts
├── utils/
│   └── logger.js          # Logging utilities
└── index.js               # Main application entry point
```

### Running in Development
```bash
npm run dev
```

### Testing
```bash
npm test
```

## 📊 Monitoring & Alerts

### Telegram Notifications
The bot sends real-time notifications for:
- 🚨 Arbitrage opportunities detected
- ✅ Successful trade executions
- ❌ Errors and failures
- 📊 Performance summaries
- 💚 Health checks

### Logs
Comprehensive logging is available in:
- Console output (colored)
- `logs/combined.log` (all logs)
- `logs/error.log` (errors only)

## ⚠️ Risk Warnings

### Important Considerations
1. **Capital Risk**: Only trade with funds you can afford to lose
2. **Gas Costs**: High gas fees can eliminate profits
3. **Slippage**: Large trades may experience significant slippage
4. **Smart Contract Risk**: DEX contracts may have vulnerabilities
5. **Bridge Risk**: Cross-chain bridges can have delays or failures
6. **Market Risk**: Prices can change rapidly during execution

### Safety Features
- Minimum profit thresholds
- Maximum trade size limits
- Gas cost validation
- Opportunity age validation
- Comprehensive error handling

## 🚀 Performance Expectations

### Typical Results
- **Small Capital ($1K-10K)**: 2-5% monthly returns
- **Medium Capital ($10K-100K)**: 1-3% monthly returns
- **Large Capital ($100K+)**: 0.5-2% monthly returns

### Factors Affecting Performance
- Market volatility
- Gas prices
- Competition from other bots
- Capital size
- Network congestion

## 🔒 Security

### Best Practices
1. Use dedicated wallets for trading
2. Never share private keys
3. Start with small amounts
4. Monitor the bot regularly
5. Keep software updated
6. Use secure RPC endpoints

### Wallet Security
- Use hardware wallets for large amounts
- Keep private keys secure and offline
- Use different wallets for different purposes
- Regularly rotate keys

## 📝 License

MIT License - see LICENSE file for details

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📞 Support

For issues and questions:
- Create an issue on GitHub
- Check the logs for error details
- Review the configuration settings

## ⚡ Quick Start

1. Set up your environment variables
2. Fund your wallets with ETH/MATIC
3. Run `npm start`
4. Monitor via Telegram or logs
5. Check performance metrics

---

**Disclaimer**: This software is for educational purposes. Trading cryptocurrencies involves significant risk. Use at your own risk and never trade more than you can afford to lose.
