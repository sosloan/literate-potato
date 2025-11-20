import express from 'express';
import { TwitterApi } from 'twitter-api-v2';

const router = express.Router();

// Twitter client
const twitterClient = new TwitterApi({
  appKey: process.env.TWITTER_API_KEY,
  appSecret: process.env.TWITTER_API_SECRET,
  accessToken: process.env.TWITTER_ACCESS_TOKEN,
  accessSecret: process.env.TWITTER_ACCESS_SECRET
});

/**
 * GET /api/social/twitter/stats
 * Get Twitter statistics for a handle
 */
router.get('/twitter/stats', async (req, res) => {
  try {
    const { handle } = req.query;
    
    if (!handle) {
      return res.status(400).json({ error: 'Twitter handle required' });
    }
    
    // Remove @ if present
    const username = handle.replace('@', '');
    
    // Fetch user data from Twitter API
    try {
      const user = await twitterClient.v2.userByUsername(username, {
        'user.fields': ['public_metrics', 'description']
      });
      
      const metrics = user.data.public_metrics || {};
      
      res.json({
        followers: metrics.followers_count || 0,
        following: metrics.following_count || 0,
        tweets: metrics.tweet_count || 0,
        engagement: 0, // Would calculate from recent tweets
        verified: user.data.verified || false
      });
    } catch (error) {
      // Fallback to mock data if API fails
      console.error('Twitter API error:', error);
      res.json({
        followers: 0,
        following: 0,
        tweets: 0,
        engagement: 0,
        verified: false
      });
    }
  } catch (error) {
    console.error('Error fetching Twitter stats:', error);
    res.status(500).json({ error: 'Failed to fetch Twitter stats' });
  }
});

/**
 * GET /api/social/discord/stats
 * Get Discord server statistics
 */
router.get('/discord/stats', async (req, res) => {
  try {
    const { server } = req.query;
    
    // Mock data - would fetch from Discord API or database
    res.json({
      members: 0,
      active: 0,
      online: 0,
      boostLevel: 0
    });
  } catch (error) {
    console.error('Error fetching Discord stats:', error);
    res.status(500).json({ error: 'Failed to fetch Discord stats' });
  }
});

/**
 * GET /api/social/twitch/stats
 * Get Twitch channel statistics
 */
router.get('/twitch/stats', async (req, res) => {
  try {
    const { channel } = req.query;
    
    if (!channel) {
      return res.status(400).json({ error: 'Twitch channel required' });
    }
    
    // Mock data - would fetch from Twitch API
    res.json({
      viewers: 0,
      subscribers: 0,
      followers: 0,
      totalViews: 0,
      isLive: false
    });
  } catch (error) {
    console.error('Error fetching Twitch stats:', error);
    res.status(500).json({ error: 'Failed to fetch Twitch stats' });
  }
});

/**
 * GET /api/social/youtube/stats
 * Get YouTube channel statistics
 */
router.get('/youtube/stats', async (req, res) => {
  try {
    const { channel } = req.query;
    
    if (!channel) {
      return res.status(400).json({ error: 'YouTube channel required' });
    }
    
    // Mock data - would fetch from YouTube API
    res.json({
      subscribers: 0,
      views: 0,
      videos: 0,
      engagement: 0
    });
  } catch (error) {
    console.error('Error fetching YouTube stats:', error);
    res.status(500).json({ error: 'Failed to fetch YouTube stats' });
  }
});

export default router;


