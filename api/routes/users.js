import express from 'express';

const router = express.Router();

/**
 * GET /api/users/:userId
 * Get user data
 */
router.get('/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    
    // Fetch from database
    // const user = await db.collection('users').findOne({ userId });
    
    // Mock data
    const user = {
      userId,
      email: 'user@example.com',
      name: 'User Name',
      phone: '+1234567890',
      email_opt_in: true,
      sms_opt_in: true,
      push_opt_in: true,
      last_bet_date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
      walletAddress: '0x0000000000000000000000000000000000000000'
    };
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json(user);
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

/**
 * GET /api/users/:userId/fcm-token
 * Get user's FCM token for push notifications
 */
router.get('/:userId/fcm-token', async (req, res) => {
  try {
    const { userId } = req.params;
    
    // Fetch from database
    // const user = await db.collection('users').findOne({ userId });
    // const token = user?.fcmToken;
    
    const token = null; // Mock
    
    res.json({ token });
  } catch (error) {
    console.error('Error fetching FCM token:', error);
    res.status(500).json({ error: 'Failed to fetch FCM token' });
  }
});

/**
 * GET /api/users/by-twitter
 * Get user by Twitter ID
 */
router.get('/by-twitter', async (req, res) => {
  try {
    const { twitterId } = req.query;
    
    if (!twitterId) {
      return res.status(400).json({ error: 'Twitter ID required' });
    }
    
    // Fetch from database
    // const user = await db.collection('users').findOne({ twitterId });
    
    const user = null; // Mock
    
    res.json(user);
  } catch (error) {
    console.error('Error fetching user by Twitter:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

/**
 * GET /api/users/inactive
 * Get inactive users for win-back campaigns
 */
router.get('/inactive', async (req, res) => {
  try {
    const daysInactive = parseInt(req.query.days || '7');
    const cutoffDate = new Date(Date.now() - daysInactive * 24 * 60 * 60 * 1000);
    
    // Fetch from database
    // const users = await db.collection('users')
    //   .find({
    //     last_bet_date: { $lt: cutoffDate },
    //     email_opt_in: true
    //   })
    //   .toArray();
    
    const users = []; // Mock
    
    res.json(users);
  } catch (error) {
    console.error('Error fetching inactive users:', error);
    res.status(500).json({ error: 'Failed to fetch inactive users' });
  }
});

export default router;


