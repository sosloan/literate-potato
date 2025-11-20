import { 
  Client, 
  GatewayIntentBits, 
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle
} from 'discord.js';
import { TwitterApi } from 'twitter-api-v2';
import TwitchApi from 'node-twitch-api';

class MarketingBot {
  constructor() {
    this.client = new Client({
      intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildInvites,
        GatewayIntentBits.GuildPresences
      ]
    });
    
    this.twitter = new TwitterApi({
      appKey: process.env.TWITTER_API_KEY,
      appSecret: process.env.TWITTER_API_SECRET,
      accessToken: process.env.TWITTER_ACCESS_TOKEN,
      accessSecret: process.env.TWITTER_ACCESS_SECRET
    });
    
    this.setupEventHandlers();
    this.setupGiveawaySystem();
    this.setupReferralTracking();
  }
  
  setupEventHandlers() {
    // Welcome new members with referral tracking
    this.client.on('guildMemberAdd', async (member) => {
      // Check if member joined via invite
      const invites = await member.guild.invites.fetch();
      const usedInvite = await this.findUsedInvite(member.guild, invites);
      
      if (usedInvite) {
        // Track referral
        await this.trackDiscordReferral(usedInvite.inviter.id, member.id);
        
        // Send personalized welcome
        const welcomeEmbed = new EmbedBuilder()
          .setColor(0x667eea)
          .setTitle(`Welcome ${member.user.username}!`)
          .setDescription(`You were invited by <@${usedInvite.inviter.id}>`)
          .addFields(
            { name: '🎁 Welcome Bonus', value: '$50 free bet credits', inline: true },
            { name: '🎰 Referrer Bonus', value: '$10 for your friend', inline: true }
          )
          .setImage('https://example.com/welcome-banner.gif')
          .setFooter({ text: 'Use code WELCOME50 to claim' });
        
        const claimButton = new ButtonBuilder()
          .setCustomId('claim_welcome_bonus')
          .setLabel('Claim Bonus')
          .setStyle(ButtonStyle.Success)
          .setEmoji('🎁');
        
        const row = new ActionRowBuilder().addComponents(claimButton);
        
        await member.guild.channels.cache
          .get(process.env.WELCOME_CHANNEL)
          .send({ 
            content: `<@${member.id}>`,
            embeds: [welcomeEmbed],
            components: [row]
          });
      }
    });
    
    // Boost rewards
    this.client.on('guildMemberUpdate', async (oldMember, newMember) => {
      if (!oldMember.premiumSince && newMember.premiumSince) {
        // User just boosted
        await this.rewardBooster(newMember);
      }
    });
    
    // Button interactions
    this.client.on('interactionCreate', async (interaction) => {
      if (!interaction.isButton()) return;
      
      if (interaction.customId === 'claim_welcome_bonus') {
        await this.handleBonusClaim(interaction);
      }
    });
  }
  
  async findUsedInvite(guild, currentInvites) {
    // This would compare with cached invites to find which was used
    // Placeholder implementation
    const cachedInvites = this.inviteCache?.get(guild.id) || new Map();
    const usedInvite = Array.from(currentInvites.values()).find(
      invite => cachedInvites.get(invite.code)?.uses < invite.uses
    );
    
    // Update cache
    const newCache = new Map();
    currentInvites.forEach(invite => {
      newCache.set(invite.code, { uses: invite.uses, inviter: invite.inviter });
    });
    if (!this.inviteCache) this.inviteCache = new Map();
    this.inviteCache.set(guild.id, newCache);
    
    return usedInvite;
  }
  
  async trackDiscordReferral(inviterId, newMemberId) {
    // Store referral in database
    await fetch('http://localhost:3000/api/referrals/discord', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ inviterId, newMemberId })
    });
  }
  
  async handleBonusClaim(interaction) {
    await interaction.reply({
      content: '✅ Bonus claimed! Check your account.',
      ephemeral: true
    });
    
    // Process bonus in backend
    await fetch('http://localhost:3000/api/bonus/claim', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: interaction.user.id })
    });
  }
  
  async rewardBooster(member) {
    // Grant special perks
    const boosterRole = member.guild.roles.cache.find(r => r.name === 'VIP Bettor');
    if (boosterRole) {
      await member.roles.add(boosterRole);
    }
    
    // Send reward notification
    const rewardEmbed = new EmbedBuilder()
      .setColor(0xf47fff)
      .setTitle('🚀 Thank you for boosting!')
      .setDescription(`${member.user.username} just boosted the server!`)
      .addFields(
        { name: 'Rewards', value: '• $100 betting credits\n• VIP role\n• 2x referral commissions\n• Exclusive betting channel access' }
      )
      .setThumbnail(member.user.displayAvatarURL());
    
    const announcementsChannel = member.guild.channels.cache.get(process.env.ANNOUNCEMENTS_CHANNEL);
    if (announcementsChannel) {
      await announcementsChannel.send({ embeds: [rewardEmbed] });
    }
    
    // Add betting credits
    await this.addBettingCredits(member.id, 100);
  }
  
  async addBettingCredits(userId, amount) {
    await fetch('http://localhost:3000/api/credits/add', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, amount })
    });
  }
  
  setupGiveawaySystem() {
    // Automated giveaways
    setInterval(() => this.runGiveaway(), 24 * 60 * 60 * 1000); // Daily
  }
  
  async runGiveaway() {
    const guild = this.client.guilds.cache.get(process.env.GUILD_ID);
    if (!guild) return;
    
    const channel = guild.channels.cache.get(process.env.GIVEAWAY_CHANNEL);
    if (!channel) return;
    
    const giveawayEmbed = new EmbedBuilder()
      .setColor(0x00ff00)
      .setTitle('🎉 DAILY GIVEAWAY - $500 in Betting Credits!')
      .setDescription('React with 🎰 to enter!')
      .addFields(
        { name: 'Extra Entries', value: '• Invite 1 friend: 2x entries\n• Invite 3 friends: 5x entries\n• Server booster: 10x entries' },
        { name: 'Ends In', value: '<t:' + Math.floor(Date.now() / 1000 + 86400) + ':R>' }
      )
      .setFooter({ text: 'Winner announced in 24 hours' });
    
    const message = await channel.send({ embeds: [giveawayEmbed] });
    await message.react('🎰');
    
    // Store giveaway info
    this.activeGiveaways = this.activeGiveaways || new Map();
    this.activeGiveaways.set(message.id, {
      endTime: Date.now() + 24 * 60 * 60 * 1000,
      channelId: channel.id
    });
    
    // Schedule winner selection
    setTimeout(() => this.selectGiveawayWinner(message), 24 * 60 * 60 * 1000);
  }
  
  async selectGiveawayWinner(message) {
    try {
      const reaction = message.reactions.cache.get('🎰');
      if (!reaction) return;
      
      const users = await reaction.users.fetch();
      
      // Weight entries based on referrals and boosts
      const entries = [];
      for (const [userId, user] of users) {
        if (user.bot) continue;
        
        const multiplier = await this.getEntryMultiplier(userId, message.guild);
        for (let i = 0; i < multiplier; i++) {
          entries.push(userId);
        }
      }
      
      if (entries.length === 0) {
        await message.channel.send('No valid entries for this giveaway.');
        return;
      }
      
      const winnerId = entries[Math.floor(Math.random() * entries.length)];
      const winner = await message.guild.members.fetch(winnerId);
      
      const winnerEmbed = new EmbedBuilder()
        .setColor(0xffd700)
        .setTitle('🏆 GIVEAWAY WINNER!')
        .setDescription(`Congratulations <@${winnerId}>!`)
        .addFields(
          { name: 'Prize', value: '$500 Betting Credits' },
          { name: 'Claim', value: 'Check your DMs for instructions' }
        )
        .setThumbnail(winner.user.displayAvatarURL());
      
      await message.channel.send({ embeds: [winnerEmbed] });
      
      // DM winner
      try {
        await winner.send('Congratulations! You won $500 in betting credits. Click here to claim: https://example.com/claim/' + winnerId);
      } catch (error) {
        console.error('Failed to DM winner:', error);
      }
      
      // Add credits
      await this.addBettingCredits(winnerId, 500);
    } catch (error) {
      console.error('Error selecting giveaway winner:', error);
    }
  }
  
  async getEntryMultiplier(userId, guild) {
    let multiplier = 1;
    
    // Check if user is a booster
    const member = await guild.members.fetch(userId);
    if (member.premiumSince) {
      multiplier += 9; // 10x total for boosters
    }
    
    // Check referrals
    const referralCount = await this.getReferralCount(userId);
    if (referralCount >= 3) {
      multiplier += 4; // 5x total for 3+ referrals
    } else if (referralCount >= 1) {
      multiplier += 1; // 2x total for 1+ referral
    }
    
    return multiplier;
  }
  
  async getReferralCount(userId) {
    const response = await fetch(`http://localhost:3000/api/referrals/count?userId=${userId}`);
    const data = await response.json();
    return data.count || 0;
  }
  
  // Twitter integration for cross-platform marketing
  async setupTwitterIntegration() {
    try {
      // Monitor Twitter for mentions
      const stream = await this.twitter.v2.searchStream({
        'tweet.fields': ['author_id', 'created_at']
      });
      
      stream.on('data', async (tweet) => {
        // Check if tweet contains our hashtag
        if (tweet.data.text.includes('#BetWith' + process.env.PLATFORM_NAME)) {
          await this.rewardTwitterEngagement(tweet.data.author_id);
        }
      });
      
      stream.on('error', (error) => {
        console.error('Twitter stream error:', error);
      });
    } catch (error) {
      console.error('Failed to setup Twitter integration:', error);
    }
  }
  
  async rewardTwitterEngagement(twitterId) {
    // Find Discord user linked to Twitter
    const user = await this.findUserByTwitter(twitterId);
    if (user) {
      await this.addBettingCredits(user.discordId, 5);
      
      // Notify in Discord
      const channel = this.client.channels.cache.get(process.env.SOCIAL_CHANNEL);
      if (channel) {
        await channel.send(`<@${user.discordId}> earned 5 credits for tweeting about us! 🐦`);
      }
    }
  }
  
  async findUserByTwitter(twitterId) {
    const response = await fetch(`http://localhost:3000/api/users/by-twitter?twitterId=${twitterId}`);
    if (response.ok) {
      return await response.json();
    }
    return null;
  }
  
  // Viral invite system
  async createViralInvite(userId) {
    const guild = this.client.guilds.cache.get(process.env.GUILD_ID);
    if (!guild) return null;
    
    const channel = guild.channels.cache.first();
    if (!channel) return null;
    
    const invite = await channel.createInvite({
      maxAge: 0,
      maxUses: 0,
      unique: true,
      reason: `Affiliate invite for user ${userId}`
    });
    
    // Store invite code with user
    await this.storeInviteMapping(invite.code, userId);
    
    return invite.url;
  }
  
  async storeInviteMapping(code, userId) {
    await fetch('http://localhost:3000/api/invites/store', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, userId })
    });
  }
  
  async login() {
    await this.client.login(process.env.DISCORD_BOT_TOKEN);
    console.log('Discord bot logged in');
    
    // Setup Twitter integration after login
    if (process.env.TWITTER_API_KEY) {
      await this.setupTwitterIntegration();
    }
  }
}

export default MarketingBot;

// If running directly
if (import.meta.url === `file://${process.argv[1]}`) {
  const bot = new MarketingBot();
  bot.login().catch(console.error);
}

