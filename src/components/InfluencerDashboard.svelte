<script>
  import { onMount } from 'svelte';
  import { ethers } from 'ethers';
  import QRCode from 'qrcode';
  import { AFFILIATE_CONTRACT_ADDRESS } from '../config/constants.js';
  import AFFILIATE_ABI from '../../abis/AffiliateMarketing.json';
  
  let { userId } = $props();
  
  let affiliateData = $state({
    code: '',
    tier: 1,
    totalReferred: 0,
    totalVolume: 0,
    earnings: 0,
    weeklyStats: [],
    topReferrals: [],
    nftTokenId: null
  });
  
  let campaigns = $state([]);
  let socialMetrics = $state({
    twitter: { followers: 0, engagement: 0 },
    discord: { members: 0, active: 0 },
    twitch: { viewers: 0, subscribers: 0 },
    youtube: { subscribers: 0, views: 0 }
  });
  
  let referralLink = $derived(
    `https://bet.example.com?ref=${affiliateData.code}`
  );
  
  let embedCode = $derived(`
    <iframe 
      src="https://bet.example.com/widget?ref=${affiliateData.code}"
      width="300" 
      height="400"
    ></iframe>
  `);
  
  // Performance metrics
  let performance = $derived(() => {
    const conversionRate = affiliateData.totalReferred > 0 
      ? (affiliateData.totalVolume / affiliateData.totalReferred) 
      : 0;
    
    const tierProgress = calculateTierProgress();
    const projectedEarnings = calculateProjections();
    
    return {
      conversionRate,
      avgBetSize: affiliateData.totalVolume / affiliateData.totalReferred,
      tierProgress,
      projectedEarnings,
      rank: calculateRank()
    };
  });
  
  function calculateTierProgress() {
    const thresholds = [0, 10, 50, 200, 1000];
    const current = affiliateData.totalReferred;
    const currentTier = affiliateData.tier;
    const nextThreshold = thresholds[currentTier] || 1000;
    const prevThreshold = thresholds[currentTier - 1] || 0;
    return ((current - prevThreshold) / (nextThreshold - prevThreshold)) * 100;
  }
  
  function calculateProjections() {
    // Simple projection based on current performance
    return affiliateData.earnings * 1.2;
  }
  
  function calculateRank() {
    // Placeholder - would fetch from API
    return 42;
  }
  
  async function generateAffiliateCode() {
    const response = await fetch('/api/affiliate/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId,
        socialHandles: {
          twitter: '@username',
          discord: 'username#1234',
          twitch: 'username'
        }
      })
    });
    
    const data = await response.json();
    affiliateData.code = data.code;
    affiliateData.nftTokenId = data.tokenId;
    
    // Mint NFT badge on blockchain
    await mintAffiliateBadge(data.code);
  }
  
  async function mintAffiliateBadge(code) {
    const provider = new ethers.providers.Web3Provider(window.ethereum);
    const signer = provider.getSigner();
    const contract = new ethers.Contract(
      AFFILIATE_CONTRACT_ADDRESS,
      AFFILIATE_ABI,
      signer
    );
    
    const tx = await contract.registerAffiliate(code, '@socialhandle');
    const receipt = await tx.wait();
    
    console.log('NFT Badge minted:', receipt);
  }
  
  // Generate marketing materials
  async function generateMarketingKit() {
    const materials = {
      qrCode: await QRCode.toDataURL(referralLink),
      banners: generateBanners(),
      socialPosts: generateSocialContent(),
      emailTemplates: generateEmailTemplates()
    };
    
    return materials;
  }
  
  function generateBanners() {
    return [
      { size: '728x90', url: `/api/banner/generate?size=leaderboard&ref=${affiliateData.code}` },
      { size: '300x250', url: `/api/banner/generate?size=medium&ref=${affiliateData.code}` },
      { size: '160x600', url: `/api/banner/generate?size=skyscraper&ref=${affiliateData.code}` }
    ];
  }
  
  function generateSocialContent() {
    return {
      twitter: [
        `🎰 Get 50% bonus on your first bet! Use my code: ${affiliateData.code} 🚀`,
        `💰 Just won big on @BettingPlatform! Join with my link for exclusive odds: ${referralLink}`,
        `📊 My betting stats this week: ${affiliateData.weeklyStats.wins}W-${affiliateData.weeklyStats.losses}L. Join my group for tips!`
      ],
      discord: {
        embed: {
          title: '🎲 Exclusive Betting Group',
          description: 'Join for premium picks and exclusive bonuses!',
          color: 0x667eea,
          fields: [
            { name: 'Bonus', value: '50% First Deposit', inline: true },
            { name: 'Code', value: affiliateData.code, inline: true }
          ],
          url: referralLink
        }
      }
    };
  }
  
  function generateEmailTemplates() {
    return {
      subject: `Join me on ${affiliateData.code} for exclusive bonuses!`,
      body: `Hi! Check out this amazing betting platform...`
    };
  }
  
  // Track social media performance
  async function syncSocialMetrics() {
    // Twitter API
    const twitter = await fetch(`/api/social/twitter/stats?handle=${affiliateData.twitter}`);
    socialMetrics.twitter = await twitter.json();
    
    // Discord API
    const discord = await fetch(`/api/social/discord/stats?server=${affiliateData.discordServer}`);
    socialMetrics.discord = await discord.json();
    
    // Twitch API
    const twitch = await fetch(`/api/social/twitch/stats?channel=${affiliateData.twitch}`);
    socialMetrics.twitch = await twitch.json();
  }
  
  async function loadAffiliateData() {
    const response = await fetch(`/api/affiliate/${userId}`);
    const data = await response.json();
    affiliateData = { ...affiliateData, ...data };
  }
  
  async function withdrawEarnings() {
    const response = await fetch(`/api/affiliate/withdraw`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId })
    });
    
    const result = await response.json();
    if (result.success) {
      affiliateData.earnings = 0;
    }
  }
  
  async function shareOnTwitter() {
    const text = encodeURIComponent(`🎰 Get 50% bonus with my code: ${affiliateData.code} ${referralLink}`);
    window.open(`https://twitter.com/intent/tweet?text=${text}`, '_blank');
  }
  
  async function postToDiscord() {
    // Implementation for Discord posting
    console.log('Posting to Discord');
  }
  
  async function setupTwitchOverlay() {
    // Implementation for Twitch overlay
    console.log('Setting up Twitch overlay');
  }
  
  function downloadBanner(banner) {
    window.open(banner.url, '_blank');
  }
  
  onMount(() => {
    loadAffiliateData();
    syncSocialMetrics();
    
    // Real-time updates
    const ws = new WebSocket('wss://api.example.com/affiliate-stream');
    ws.onmessage = (event) => {
      const update = JSON.parse(event.data);
      if (update.type === 'new_referral') {
        affiliateData.totalReferred++;
        affiliateData.totalVolume += update.amount;
      }
    };
    
    return () => ws.close();
  });
</script>

<div class="influencer-dashboard">
  <div class="header">
    <h1>Influencer Dashboard</h1>
    <div class="tier-badge tier-{affiliateData.tier}">
      {['Bronze', 'Silver', 'Gold', 'Diamond'][affiliateData.tier - 1]} Tier
      {#if affiliateData.nftTokenId}
        <span class="nft-badge">NFT #{affiliateData.nftTokenId}</span>
      {/if}
    </div>
  </div>
  
  <div class="stats-grid">
    <div class="stat-card">
      <h3>Total Referred</h3>
      <div class="value">{affiliateData.totalReferred}</div>
      <div class="progress">
        <div 
          class="progress-bar" 
          style="width: {performance().tierProgress}%"
        ></div>
      </div>
      <span class="next-tier">
        {Math.max(0, 100 - performance().tierProgress).toFixed(0)}% to next tier
      </span>
    </div>
    
    <div class="stat-card">
      <h3>Total Volume</h3>
      <div class="value">${affiliateData.totalVolume.toLocaleString()}</div>
      <div class="change positive">+23% this week</div>
    </div>
    
    <div class="stat-card">
      <h3>Earnings</h3>
      <div class="value">${affiliateData.earnings.toFixed(2)}</div>
      <button class="withdraw-btn" onclick={withdrawEarnings}>
        Withdraw to Wallet
      </button>
    </div>
    
    <div class="stat-card">
      <h3>Conversion Rate</h3>
      <div class="value">{performance().conversionRate.toFixed(2)}%</div>
      <div class="rank">Rank #{performance().rank}</div>
    </div>
  </div>
  
  <div class="marketing-tools">
    <h2>Marketing Tools</h2>
    
    <div class="referral-section">
      <h3>Your Referral Link</h3>
      <div class="link-container">
        <input value={referralLink} readonly>
        <button onclick={() => navigator.clipboard.writeText(referralLink)}>
          Copy
        </button>
      </div>
      
      <div class="qr-code">
        <canvas id="qr-code"></canvas>
      </div>
    </div>
    
    <div class="social-integration">
      <h3>Social Media Integration</h3>
      <div class="social-cards">
        <div class="social-card twitter">
          <h4>Twitter</h4>
          <div>{socialMetrics.twitter.followers} followers</div>
          <button onclick={() => shareOnTwitter()}>Share Now</button>
        </div>
        
        <div class="social-card discord">
          <h4>Discord</h4>
          <div>{socialMetrics.discord.members} members</div>
          <button onclick={() => postToDiscord()}>Post Embed</button>
        </div>
        
        <div class="social-card twitch">
          <h4>Twitch</h4>
          <div>{socialMetrics.twitch.viewers} viewers</div>
          <button onclick={() => setupTwitchOverlay()}>Setup Overlay</button>
        </div>
      </div>
    </div>
    
    <div class="banner-gallery">
      <h3>Banner Ads</h3>
      <div class="banners">
        {#each generateBanners() as banner}
          <div class="banner-preview">
            <img src={banner.url} alt="{banner.size} banner">
            <button onclick={() => downloadBanner(banner)}>Download</button>
          </div>
        {/each}
      </div>
    </div>
  </div>
</div>

<style>
  .influencer-dashboard {
    padding: 2rem;
    max-width: 1200px;
    margin: 0 auto;
  }
  
  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 2rem;
  }
  
  .tier-badge {
    padding: 0.5rem 1rem;
    border-radius: 20px;
    font-weight: bold;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
  }
  
  .stats-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 1.5rem;
    margin-bottom: 2rem;
  }
  
  .stat-card {
    background: white;
    padding: 1.5rem;
    border-radius: 10px;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  }
  
  .stat-card h3 {
    margin: 0 0 1rem 0;
    color: #666;
    font-size: 0.9rem;
  }
  
  .stat-card .value {
    font-size: 2rem;
    font-weight: bold;
    color: #333;
    margin-bottom: 0.5rem;
  }
  
  .progress {
    height: 8px;
    background: #f0f0f0;
    border-radius: 4px;
    margin: 1rem 0;
  }
  
  .progress-bar {
    height: 100%;
    background: linear-gradient(90deg, #667eea, #764ba2);
    border-radius: 4px;
    transition: width 0.3s ease;
  }
  
  .withdraw-btn {
    margin-top: 1rem;
    padding: 0.5rem 1rem;
    background: #667eea;
    color: white;
    border: none;
    border-radius: 5px;
    cursor: pointer;
  }
  
  .marketing-tools {
    margin-top: 2rem;
  }
  
  .referral-section {
    background: white;
    padding: 1.5rem;
    border-radius: 10px;
    margin-bottom: 2rem;
  }
  
  .link-container {
    display: flex;
    gap: 0.5rem;
    margin: 1rem 0;
  }
  
  .link-container input {
    flex: 1;
    padding: 0.5rem;
    border: 1px solid #ddd;
    border-radius: 5px;
  }
  
  .social-cards {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 1rem;
  }
  
  .social-card {
    background: white;
    padding: 1.5rem;
    border-radius: 10px;
    text-align: center;
  }
  
  .banners {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 1rem;
  }
  
  .banner-preview img {
    width: 100%;
    border: 1px solid #ddd;
    border-radius: 5px;
  }
</style>

