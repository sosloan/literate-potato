import express from 'express';
import { ethers } from 'ethers';
import { v4 as uuidv4 } from 'uuid';

const router = express.Router();

// Contract configuration (would come from env in production)
const AFFILIATE_CONTRACT_ADDRESS = process.env.AFFILIATE_CONTRACT_ADDRESS;
import AFFILIATE_ABI from '../../abis/AffiliateMarketing.json' assert { type: 'json' };

/**
 * POST /api/affiliate/register
 * Register a new affiliate
 */
router.post('/register', async (req, res) => {
  try {
    const { userId, socialHandles } = req.body;
    
    // Generate unique affiliate code
    const code = generateAffiliateCode(userId);
    
    // Get user's wallet address (would come from authenticated session)
    const walletAddress = req.user?.walletAddress || req.body.walletAddress;
    
    if (!walletAddress) {
      return res.status(400).json({ error: 'Wallet address required' });
    }
    
    // Register on blockchain (if contract interaction needed from backend)
    // Otherwise, frontend handles it directly
    
    // Store in database
    const affiliateData = {
      userId,
      code,
      walletAddress,
      socialHandles,
      tier: 1,
      totalReferred: 0,
      totalVolume: 0,
      earnings: 0,
      createdAt: new Date(),
      nftTokenId: null // Will be set after minting
    };
    
    // await db.collection('affiliates').insertOne(affiliateData);
    
    res.json({
      success: true,
      code,
      tokenId: null, // Will be set after NFT minting
      affiliateData
    });
  } catch (error) {
    console.error('Error registering affiliate:', error);
    res.status(500).json({ error: 'Failed to register affiliate' });
  }
});

/**
 * GET /api/affiliate/:userId
 * Get affiliate data
 */
router.get('/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    
    // Fetch from database
    // const affiliate = await db.collection('affiliates').findOne({ userId });
    
    // Mock data for now
    const affiliate = {
      code: 'AFF123',
      tier: 1,
      totalReferred: 5,
      totalVolume: 1250.50,
      earnings: 125.05,
      weeklyStats: {
        wins: 12,
        losses: 8,
        volume: 500.00
      },
      topReferrals: [],
      nftTokenId: 1
    };
    
    if (!affiliate) {
      return res.status(404).json({ error: 'Affiliate not found' });
    }
    
    res.json(affiliate);
  } catch (error) {
    console.error('Error fetching affiliate data:', error);
    res.status(500).json({ error: 'Failed to fetch affiliate data' });
  }
});

/**
 * POST /api/affiliate/withdraw
 * Withdraw affiliate earnings
 */
router.post('/withdraw', async (req, res) => {
  try {
    const { userId } = req.body;
    
    // Get affiliate data
    // const affiliate = await db.collection('affiliates').findOne({ userId });
    
    // Call smart contract withdraw function
    const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
    const wallet = new ethers.Wallet(process.env.WALLET_PRIVATE_KEY, provider);
    const contract = new ethers.Contract(AFFILIATE_CONTRACT_ADDRESS, AFFILIATE_ABI, wallet);
    
    // Get pending withdrawal amount
    const pendingAmount = await contract.pendingWithdrawals(wallet.address);
    
    if (pendingAmount === 0n) {
      return res.status(400).json({ error: 'No pending withdrawals' });
    }
    
    // Execute withdrawal (would be called by user's wallet in production)
    // const tx = await contract.withdrawCommission();
    // await tx.wait();
    
    // Update database
    // await db.collection('affiliates').updateOne(
    //   { userId },
    //   { $set: { earnings: 0, lastWithdrawal: new Date() } }
    // );
    
    res.json({
      success: true,
      message: 'Withdrawal initiated',
      amount: pendingAmount.toString()
    });
  } catch (error) {
    console.error('Error processing withdrawal:', error);
    res.status(500).json({ error: 'Failed to process withdrawal' });
  }
});

/**
 * GET /api/affiliate/stats/leaderboard
 * Get affiliate leaderboard
 */
router.get('/stats/leaderboard', async (req, res) => {
  try {
    // Fetch top affiliates from database
    // const leaderboard = await db.collection('affiliates')
    //   .find()
    //   .sort({ totalVolume: -1 })
    //   .limit(100)
    //   .toArray();
    
    const leaderboard = [
      { code: 'AFF001', totalReferred: 1250, totalVolume: 50000, tier: 4 },
      { code: 'AFF002', totalReferred: 980, totalVolume: 45000, tier: 4 },
      // ... more entries
    ];
    
    res.json({ leaderboard });
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    res.status(500).json({ error: 'Failed to fetch leaderboard' });
  }
});

function generateAffiliateCode(userId) {
  // Generate a unique, readable affiliate code
  const prefix = 'AFF';
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `${prefix}${random}`;
}

export default router;

