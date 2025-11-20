# Smart Contracts Documentation

## AffiliateMarketing.sol

On-chain affiliate tracking and commission management contract.

### Features

- **NFT-Based Affiliate Badges**: Each affiliate receives a unique NFT badge
- **Tiered Commission System**: 
  - Bronze (Tier 1): 10% commission, 10+ referrals
  - Silver (Tier 2): 15% commission, 50+ referrals
  - Gold (Tier 3): 20% commission, 200+ referrals
  - Diamond (Tier 4): 25% commission, 1000+ referrals
  - Verified Influencers: 30% commission
- **Automatic Tier Upgrades**: Based on referral count
- **Commission Withdrawal**: Secure withdrawal mechanism

### Functions

#### `registerAffiliate(string memory code, string memory socialHandle)`
Registers a new affiliate and mints an NFT badge.

- **Parameters**:
  - `code`: Unique affiliate code
  - `socialHandle`: Social media handle
- **Returns**: `uint256` - NFT token ID
- **Emits**: `AffiliateRegistered`, `NFTMinted`

#### `trackReferral(string memory code, address user, uint256 betAmount)`
Tracks a referral and calculates commission.

- **Parameters**:
  - `code`: Affiliate code
  - `user`: Referred user address
  - `betAmount`: Bet amount in wei
- **Emits**: `ReferralTracked`

#### `withdrawCommission()`
Withdraws pending commissions to affiliate wallet.

- **Emits**: `CommissionPaid`

#### `verifyInfluencer(string memory code)` (Owner Only)
Verifies an influencer and upgrades commission to 30%.

### Events

- `AffiliateRegistered(address indexed wallet, string code)`
- `ReferralTracked(string indexed code, address user, uint256 amount)`
- `CommissionPaid(string indexed code, uint256 amount)`
- `TierUpgraded(string indexed code, uint256 newTier)`
- `NFTMinted(address indexed affiliate, uint256 tokenId)`

---

## BettingNFTCampaign.sol

NFT-based marketing campaign contract with points and rewards.

### Features

- **Campaign-Based NFT Rewards**: Users can claim NFTs by meeting campaign requirements
- **Points System**: NFTs award points based on tier
- **Limited Supply**: Campaigns can have maximum supply limits
- **Time-Limited Campaigns**: Campaigns have start and end times

### NFT Badges

- **Bronze Badge**: 50 points
- **Silver Badge**: 100 points
- **Gold Badge**: 200 points
- **Diamond Badge**: 500 points
- **Legendary Badge**: 1000 points

### Functions

#### `createCampaign(...)` (Owner Only)
Creates a new NFT marketing campaign.

- **Parameters**:
  - `name`: Campaign name
  - `duration`: Campaign duration in seconds
  - `requiredBets`: Minimum number of bets required
  - `requiredVolume`: Minimum betting volume required
  - `rewardTokenId`: NFT token ID to award (0-4)
  - `maxSupply`: Maximum NFTs that can be minted
- **Emits**: `CampaignCreated`

#### `claimNFT(uint256 campaignId, uint256 bets, uint256 volume)`
Claims an NFT if campaign requirements are met.

- **Parameters**:
  - `campaignId`: Campaign ID
  - `bets`: User's total bets
  - `volume`: User's total betting volume
- **Emits**: `NFTClaimed`, `PointsEarned`

### Events

- `CampaignCreated(uint256 indexed campaignId, string name)`
- `NFTClaimed(address indexed user, uint256 indexed campaignId, uint256 tokenId)`
- `PointsEarned(address indexed user, uint256 points)`

---

## Deployment

### Prerequisites

1. Install dependencies:
```bash
npm install
```

2. Configure Hardhat (see `hardhat.config.js`)

3. Set up environment variables:
```env
PRIVATE_KEY=your_private_key
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_PROJECT_ID
MAINNET_RPC_URL=https://mainnet.infura.io/v3/YOUR_PROJECT_ID
```

### Compile Contracts

```bash
npx hardhat compile
```

### Deploy Contracts

```bash
npx hardhat run scripts/deploy.js --network sepolia
```

### Verify Contracts (Optional)

```bash
npx hardhat verify --network sepolia DEPLOYED_CONTRACT_ADDRESS
```

---

## Security Considerations

1. **Access Control**: Owner-only functions are protected
2. **Reentrancy**: Commission withdrawals use checks-effects-interactions pattern
3. **Overflow Protection**: Uses Solidity 0.8.0+ built-in overflow checks
4. **Input Validation**: All inputs are validated before processing

---

## Integration

### Frontend Integration

```javascript
import { ethers } from 'ethers';

const provider = new ethers.providers.Web3Provider(window.ethereum);
const signer = provider.getSigner();

const affiliateContract = new ethers.Contract(
  AFFILIATE_CONTRACT_ADDRESS,
  AFFILIATE_ABI,
  signer
);

// Register affiliate
const tx = await affiliateContract.registerAffiliate('CODE123', '@twitter');
await tx.wait();

// Track referral
const tx2 = await affiliateContract.trackReferral('CODE123', userAddress, betAmount);
await tx2.wait();
```

### Backend Integration

Use ethers.js or web3.js to interact with contracts from your backend API.

---

## License

MIT

