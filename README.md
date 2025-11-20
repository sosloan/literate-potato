# OrchardTraders Marketing & Affiliate System

A comprehensive influencer marketing and affiliate system for betting platforms, featuring on-chain tracking, Discord integration, streaming overlays, and automated marketing campaigns.

## Features

### 1. Influencer Marketing & Affiliate System
- **On-chain affiliate tracking** via Solidity smart contracts
- **NFT-based affiliate badges** for tiered rewards
- **Influencer dashboard** with real-time analytics
- **Tiered commission system** (Bronze, Silver, Gold, Diamond)
- **Automated tier upgrades** based on performance

### 2. Discord Marketing Bot
- **Welcome system** with referral tracking
- **Automated giveaways** with weighted entries
- **Server boost rewards** for VIP members
- **Twitter integration** for cross-platform engagement
- **Viral invite system** with unique tracking codes

### 3. Streaming Marketing Overlays
- **Real-time betting ticker** for live streams
- **Promotional banners** with rotating campaigns
- **Big win animations** for engagement
- **QR code integration** for mobile users
- **Interactive betting widgets** for streamers

### 4. NFT Marketing Campaigns
- **Campaign-based NFT rewards** for user engagement
- **Points system** tied to NFT badges
- **Limited edition collections** with supply caps
- **Metadata integration** for NFT marketplace compatibility

### 5. Email & SMS Marketing Automation
- **Welcome email series** with automated follow-ups
- **Win-back campaigns** for inactive users
- **Weekly newsletters** with betting tips
- **Multi-channel notifications** (Email, SMS, Push)
- **Personalized offers** based on user behavior

## Project Structure

```
OrchardTraders/
├── contracts/              # Solidity smart contracts
│   ├── AffiliateMarketing.sol
│   └── NFTCampaign.sol
├── src/
│   └── components/         # Svelte components
│       ├── InfluencerDashboard.svelte
│       └── StreamOverlay.svelte
├── bot/
│   └── discord-marketing-bot.js
├── services/
│   └── MarketingAutomation.js
└── package.json
```

## Setup

### Prerequisites

- Node.js 18+
- npm or yarn
- Hardhat (for smart contract deployment)
- Discord Bot Token
- SMTP credentials (for email)
- Twilio account (for SMS)
- Twitter API credentials (optional)
- Firebase Admin SDK (for push notifications)

### Installation

```bash
npm install
```

### Environment Variables

Create a `.env` file with the following variables:

```env
# Discord Bot
DISCORD_BOT_TOKEN=your_discord_bot_token
GUILD_ID=your_discord_server_id
WELCOME_CHANNEL=welcome_channel_id
ANNOUNCEMENTS_CHANNEL=announcements_channel_id
GIVEAWAY_CHANNEL=giveaway_channel_id
SOCIAL_CHANNEL=social_channel_id

# Email Configuration
SMTP_HOST=smtp.example.com
SMTP_USER=your_smtp_user
SMTP_PASS=your_smtp_password

# SMS Configuration (Twilio)
TWILIO_ACCOUNT_SID=your_twilio_sid
TWILIO_AUTH_TOKEN=your_twilio_token
TWILIO_PHONE_NUMBER=+1234567890

# Twitter API (Optional)
TWITTER_API_KEY=your_twitter_api_key
TWITTER_API_SECRET=your_twitter_api_secret
TWITTER_ACCESS_TOKEN=your_access_token
TWITTER_ACCESS_SECRET=your_access_secret
PLATFORM_NAME=OrchardTraders

# Firebase (Optional)
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_CLIENT_EMAIL=your_client_email
FIREBASE_PRIVATE_KEY=your_private_key

# Smart Contracts
AFFILIATE_CONTRACT_ADDRESS=0x...
NFT_CONTRACT_ADDRESS=0x...
```

## Usage

### Starting the Discord Bot

```bash
npm run bot:start
```

### Running the Frontend

```bash
npm run dev
```

### Compiling Smart Contracts

```bash
npm run compile:contracts
```

### Deploying Smart Contracts

```bash
npm run deploy:contracts -- mainnet
```

## Smart Contracts

### AffiliateMarketing.sol

Manages affiliate registration, referral tracking, and commission payments.

**Key Functions:**
- `registerAffiliate()` - Register a new affiliate and mint NFT badge
- `trackReferral()` - Track a referral and calculate commission
- `withdrawCommission()` - Withdraw earned commissions
- `verifyInfluencer()` - Verify and upgrade influencer (owner only)

### NFTCampaign.sol

Manages NFT-based marketing campaigns with points and rewards.

**Key Functions:**
- `createCampaign()` - Create a new NFT campaign (owner only)
- `claimNFT()` - Claim NFT based on campaign requirements
- Points are automatically awarded based on NFT tier

## Discord Bot Features

The Discord bot automatically:
- Welcomes new members with referral tracking
- Rewards server boosters with VIP perks
- Runs daily giveaways with weighted entries
- Monitors Twitter for hashtag engagement
- Tracks invite usage for viral growth

## Marketing Automation

The automation system includes:
- **Welcome Series**: 3-email sequence over 3 days
- **Win-Back Campaigns**: Daily emails to inactive users
- **Weekly Newsletters**: Monday morning digest
- **Event Triggers**: Big wins, abandoned bets, milestones

All campaigns support email, SMS, and push notifications with user preference management.

## License

MIT

