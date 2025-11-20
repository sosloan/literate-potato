import express from 'express';
import sharp from 'sharp';
import { createCanvas, loadImage } from 'canvas';

const router = express.Router();

const BANNER_SIZES = {
  leaderboard: { width: 728, height: 90 },
  medium: { width: 300, height: 250 },
  skyscraper: { width: 160, height: 600 },
  rectangle: { width: 300, height: 250 },
  square: { width: 250, height: 250 }
};

/**
 * GET /api/banner/generate
 * Generate affiliate banner with referral code
 */
router.get('/generate', async (req, res) => {
  try {
    const { size = 'medium', ref } = req.query;
    
    if (!ref) {
      return res.status(400).json({ error: 'Referral code required' });
    }
    
    const dimensions = BANNER_SIZES[size];
    if (!dimensions) {
      return res.status(400).json({ error: 'Invalid banner size' });
    }
    
    // Create banner with affiliate code
    const banner = await generateBannerImage(dimensions.width, dimensions.height, ref);
    
    res.set('Content-Type', 'image/png');
    res.send(banner);
  } catch (error) {
    console.error('Error generating banner:', error);
    res.status(500).json({ error: 'Failed to generate banner' });
  }
});

async function generateBannerImage(width, height, referralCode) {
  // Create canvas
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');
  
  // Background gradient
  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, '#667eea');
  gradient.addColorStop(1, '#764ba2');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
  
  // Add logo (if available)
  try {
    const logo = await loadImage('./assets/logo.png');
    const logoSize = Math.min(width, height) * 0.3;
    ctx.drawImage(logo, 20, 20, logoSize, logoSize);
  } catch (error) {
    console.log('Logo not found, skipping');
  }
  
  // Text
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold ${Math.floor(height * 0.15)}px Arial`;
  ctx.textAlign = 'center';
  ctx.fillText('Join Now!', width / 2, height / 2 - 20);
  
  ctx.font = `${Math.floor(height * 0.12)}px Arial`;
  ctx.fillText(`Code: ${referralCode}`, width / 2, height / 2 + 20);
  
  // Add bonus text
  ctx.font = `${Math.floor(height * 0.1)}px Arial`;
  ctx.fillText('50% Bonus on First Deposit', width / 2, height - 20);
  
  // Convert to buffer
  return canvas.toBuffer('image/png');
}

export default router;


