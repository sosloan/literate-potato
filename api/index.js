import express from 'express';
import cors from 'cors';
import affiliateRoutes from './routes/affiliate.js';
import bannerRoutes from './routes/banner.js';
import socialRoutes from './routes/social.js';
import referralRoutes from './routes/referrals.js';
import userRoutes from './routes/users.js';
import bonusRoutes from './routes/bonus.js';
import creditRoutes from './routes/credits.js';
import inviteRoutes from './routes/invites.js';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/affiliate', affiliateRoutes);
app.use('/api/banner', bannerRoutes);
app.use('/api/social', socialRoutes);
app.use('/api/referrals', referralRoutes);
app.use('/api/users', userRoutes);
app.use('/api/bonus', bonusRoutes);
app.use('/api/credits', creditRoutes);
app.use('/api/invites', inviteRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Newsletter endpoints (referenced in MarketingAutomation)
app.get('/api/newsletter/subscribers', async (req, res) => {
  // Fetch newsletter subscribers
  res.json([]);
});

app.get('/api/stats/weekly', async (req, res) => {
  // Fetch weekly stats
  res.json({
    totalBets: 0,
    totalVolume: 0,
    topGames: [],
    bigWins: []
  });
});

app.get('/api/tips/generate', async (req, res) => {
  // Generate betting tips
  res.json([
    { title: 'Tip 1', description: '...' },
    { title: 'Tip 2', description: '...' }
  ]);
});

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// Start server
app.listen(PORT, () => {
  console.log(`API server running on port ${PORT}`);
});

export default app;


