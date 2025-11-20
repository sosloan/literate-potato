import express from 'express';

const router = express.Router();

/**
 * POST /api/credits/add
 * Add betting credits to user account
 */
router.post('/add', async (req, res) => {
  try {
    const { userId, amount } = req.body;
    
    if (!userId || !amount) {
      return res.status(400).json({ error: 'UserId and amount required' });
    }
    
    // Add credits to user account
    // await db.collection('users').updateOne(
    //   { userId },
    //   { $inc: { credits: amount } }
    // );
    
    // Log transaction
    // await db.collection('credit_transactions').insertOne({
    //   userId,
    //   amount,
    //   type: 'reward',
    //   createdAt: new Date()
    // });
    
    res.json({
      success: true,
      message: 'Credits added successfully',
      amount
    });
  } catch (error) {
    console.error('Error adding credits:', error);
    res.status(500).json({ error: 'Failed to add credits' });
  }
});

export default router;


