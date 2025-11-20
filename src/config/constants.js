// Contract addresses (will be set after deployment)
export const AFFILIATE_CONTRACT_ADDRESS = import.meta.env.VITE_AFFILIATE_CONTRACT_ADDRESS || '0x0000000000000000000000000000000000000000';
export const NFT_CONTRACT_ADDRESS = import.meta.env.VITE_NFT_CONTRACT_ADDRESS || '0x0000000000000000000000000000000000000000';

// API configuration
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

// Affiliate tiers
export const AFFILIATE_TIERS = {
  BRONZE: {
    id: 1,
    name: 'Bronze',
    threshold: 10,
    commission: 10,
    color: '#CD7F32'
  },
  SILVER: {
    id: 2,
    name: 'Silver',
    threshold: 50,
    commission: 15,
    color: '#C0C0C0'
  },
  GOLD: {
    id: 3,
    name: 'Gold',
    threshold: 200,
    commission: 20,
    color: '#FFD700'
  },
  DIAMOND: {
    id: 4,
    name: 'Diamond',
    threshold: 1000,
    commission: 25,
    color: '#B9F2FF'
  }
};

// NFT Badge IDs
export const NFT_BADGE_IDS = {
  BRONZE: 0,
  SILVER: 1,
  GOLD: 2,
  DIAMOND: 3,
  LEGENDARY: 4
};

// NFT Points
export const NFT_POINTS = {
  0: 50,   // Bronze
  1: 100,  // Silver
  2: 200,  // Gold
  3: 500,  // Diamond
  4: 1000  // Legendary
};

// Banner sizes
export const BANNER_SIZES = {
  LEADERBOARD: { width: 728, height: 90, name: 'Leaderboard' },
  MEDIUM: { width: 300, height: 250, name: 'Medium Rectangle' },
  SKYSCRAPER: { width: 160, height: 600, name: 'Skyscraper' },
  RECTANGLE: { width: 300, height: 250, name: 'Rectangle' },
  SQUARE: { width: 250, height: 250, name: 'Square' }
};

// Social media platforms
export const SOCIAL_PLATFORMS = {
  TWITTER: 'twitter',
  DISCORD: 'discord',
  TWITCH: 'twitch',
  YOUTUBE: 'youtube'
};

// WebSocket endpoints
export const WS_ENDPOINTS = {
  AFFILIATE_STREAM: 'wss://api.example.com/affiliate-stream',
  STREAM_OVERLAY: 'wss://stream.example.com/overlay'
};

// Default commission rates
export const DEFAULT_COMMISSION_RATES = {
  BASE: 10,
  VERIFIED_INFLUENCER: 30
};


