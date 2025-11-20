# Setup Guide

Complete setup instructions for the OrchardTraders Marketing & Affiliate System.

## Prerequisites

- Node.js 18+ and npm
- Git
- A code editor (VS Code recommended)
- Discord Bot Token (for Discord bot)
- Ethereum wallet with testnet ETH (for contract deployment)
- Email SMTP credentials (for email automation)
- Twilio account (for SMS)
- (Optional) Twitter API credentials
- (Optional) Firebase Admin SDK credentials

## Installation Steps

### 1. Clone and Install Dependencies

```bash
cd OrchardTraders
npm install
```

### 2. Environment Configuration

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Edit `.env` with your configuration:

```env
# Discord Bot
DISCORD_BOT_TOKEN=your_discord_bot_token
GUILD_ID=your_discord_server_id
WELCOME_CHANNEL=welcome_channel_id
ANNOUNCEMENTS_CHANNEL=announcements_channel_id
GIVEAWAY_CHANNEL=giveaway_channel_id
SOCIAL_CHANNEL=social_channel_id

# Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password

# SMS Configuration (Twilio)
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=+1234567890

# Smart Contracts
RPC_URL=https://sepolia.infura.io/v3/YOUR_PROJECT_ID
PRIVATE_KEY=your_wallet_private_key
AFFILIATE_CONTRACT_ADDRESS=
NFT_CONTRACT_ADDRESS=

# API
PORT=3000
API_BASE_URL=http://localhost:3000
```

### 3. Discord Bot Setup

1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Create a new application
3. Go to "Bot" section and create a bot
4. Copy the bot token to `.env`
5. Enable these intents:
   - Presence Intent
   - Server Members Intent
   - Message Content Intent
6. Invite bot to your server with these permissions:
   - Manage Roles
   - Send Messages
   - Embed Links
   - Read Message History
   - Add Reactions
   - Create Invites

### 4. Smart Contract Deployment

#### Install Hardhat (if not already installed)

```bash
npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox
```

#### Compile Contracts

```bash
npx hardhat compile
```

#### Deploy Contracts

```bash
# To local network
npx hardhat run scripts/deploy.js --network localhost

# To Sepolia testnet
npx hardhat run scripts/deploy.js --network sepolia

# To mainnet (use with caution)
npx hardhat run scripts/deploy.js --network mainnet
```

After deployment, copy the contract addresses to `.env`:

```env
AFFILIATE_CONTRACT_ADDRESS=0x...
NFT_CONTRACT_ADDRESS=0x...
```

#### Verify Contracts (Optional)

```bash
npx hardhat verify --network sepolia DEPLOYED_CONTRACT_ADDRESS
```

### 5. Database Setup

The API currently uses mock data. In production, you'll need to:

1. Set up a database (MongoDB, PostgreSQL, etc.)
2. Update API routes to use the database
3. Configure connection strings in `.env`

Example MongoDB setup:

```env
MONGODB_URI=mongodb://localhost:27017/orchardtraders
```

### 6. Frontend Setup

If using Svelte with Vite:

```bash
npm run dev
```

The frontend will be available at `http://localhost:5173`

### 7. Start API Server

```bash
# Development
node api/index.js

# Or with nodemon for auto-reload
npx nodemon api/index.js
```

The API will be available at `http://localhost:3000`

### 8. Start Discord Bot

```bash
node bot/discord-marketing-bot.js
```

Or use the npm script:

```bash
npm run bot:start
```

### 9. Start Marketing Automation

The marketing automation runs as part of the API server or can be run separately:

```javascript
import MarketingAutomation from './services/MarketingAutomation.js';
const automation = new MarketingAutomation();
```

## Testing

### Test Smart Contracts

```bash
npx hardhat test
```

### Test API Endpoints

```bash
# Health check
curl http://localhost:3000/health

# Register affiliate
curl -X POST http://localhost:3000/api/affiliate/register \
  -H "Content-Type: application/json" \
  -d '{"userId":"test123","walletAddress":"0x..."}'
```

## Production Deployment

### 1. Environment Variables

Ensure all production environment variables are set securely (use secrets management).

### 2. Database Migration

Run any necessary database migrations.

### 3. Build Frontend

```bash
npm run build
```

### 4. Deploy Smart Contracts

Deploy contracts to mainnet and verify.

### 5. Set Up Reverse Proxy

Use nginx or similar to proxy requests to your API server.

### 6. Process Management

Use PM2 or similar to manage Node.js processes:

```bash
npm install -g pm2
pm2 start api/index.js --name api
pm2 start bot/discord-marketing-bot.js --name discord-bot
pm2 save
pm2 startup
```

### 7. SSL/TLS

Set up SSL certificates (Let's Encrypt recommended).

### 8. Monitoring

Set up monitoring and logging:
- Application logs
- Error tracking (Sentry, etc.)
- Uptime monitoring
- Database backups

## Troubleshooting

### Discord Bot Not Responding

- Check bot token is correct
- Verify bot has necessary permissions
- Ensure intents are enabled in Discord Developer Portal
- Check bot is invited to server

### Smart Contract Deployment Fails

- Verify you have enough ETH for gas
- Check RPC URL is correct
- Ensure private key is correct
- Check contract compilation succeeded

### Email Not Sending

- Verify SMTP credentials
- Check firewall isn't blocking SMTP port
- For Gmail, use App Password, not regular password
- Check email provider's rate limits

### API Endpoints Not Working

- Verify database connection (if using)
- Check environment variables are set
- Ensure API server is running
- Check CORS settings if calling from frontend

## Next Steps

1. Integrate with your existing database
2. Set up authentication/authorization
3. Implement rate limiting
4. Add comprehensive logging
5. Set up monitoring and alerts
6. Configure CI/CD pipeline
7. Add unit and integration tests

## Support

For issues or questions, refer to:
- `README.md` - General documentation
- `README_CONTRACTS.md` - Smart contract documentation
- `README_API.md` - API documentation


