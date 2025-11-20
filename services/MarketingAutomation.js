import nodemailer from 'nodemailer';
import twilio from 'twilio';
import { CronJob } from 'cron';
import handlebars from 'handlebars';
import { promises as fs } from 'fs';
import admin from 'firebase-admin';

class MarketingAutomation {
  constructor() {
    this.emailTransporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
    
    this.twilioClient = twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN
    );
    
    // Initialize Firebase Admin if credentials available
    if (process.env.FIREBASE_PROJECT_ID) {
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId: process.env.FIREBASE_PROJECT_ID,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n')
        })
      });
    }
    
    this.eventListeners = new Map();
    this.setupCampaigns();
    this.setupTriggers();
  }
  
  setupCampaigns() {
    // Welcome series
    this.welcomeSeries = [
      { delay: 0, template: 'welcome', subject: 'Welcome! Here\'s your $50 bonus' },
      { delay: 24 * 60 * 60 * 1000, template: 'tips', subject: '5 Pro betting tips' },
      { delay: 3 * 24 * 60 * 60 * 1000, template: 'vip', subject: 'Unlock VIP status' }
    ];
    
    // Win-back campaign - runs daily at midnight
    new CronJob('0 0 * * *', () => this.runWinBackCampaign(), null, true);
    
    // Weekly newsletter - runs Monday at 10 AM
    new CronJob('0 10 * * 1', () => this.sendWeeklyNewsletter(), null, true);
  }
  
  setupTriggers() {
    // Event listeners would be set up here
    // This is a simplified version - in production you'd use an event emitter
  }
  
  on(event, handler) {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, []);
    }
    this.eventListeners.get(event).push(handler);
  }
  
  async emit(event, data) {
    const handlers = this.eventListeners.get(event) || [];
    await Promise.all(handlers.map(handler => handler(data)));
  }
  
  async sendEmail(to, subject, template, data) {
    try {
      const source = await fs.readFile(`templates/${template}.hbs`, 'utf8');
      const compiledTemplate = handlebars.compile(source);
      const html = compiledTemplate(data);
      
      await this.emailTransporter.sendMail({
        from: '"BettingPlatform" <noreply@example.com>',
        to,
        subject,
        html,
        attachments: [
          {
            filename: 'logo.png',
            path: './assets/logo.png',
            cid: 'logo'
          }
        ]
      });
      
      console.log(`Email sent to ${to}`);
    } catch (error) {
      console.error('Error sending email:', error);
      throw error;
    }
  }
  
  async sendSMS(to, message) {
    try {
      await this.twilioClient.messages.create({
        body: message,
        from: process.env.TWILIO_PHONE_NUMBER,
        to
      });
      
      console.log(`SMS sent to ${to}`);
    } catch (error) {
      console.error('Error sending SMS:', error);
      throw error;
    }
  }
  
  async sendPushNotification(userId, title, body, data) {
    try {
      // Send via Firebase Cloud Messaging
      const token = await this.getUserFCMToken(userId);
      if (!token) {
        console.log(`No FCM token for user ${userId}`);
        return;
      }
      
      const message = {
        notification: { title, body },
        data,
        token
      };
      
      await admin.messaging().send(message);
      console.log(`Push notification sent to ${userId}`);
    } catch (error) {
      console.error('Error sending push notification:', error);
      throw error;
    }
  }
  
  async getUserFCMToken(userId) {
    // This would query your database for the user's FCM token
    // Placeholder implementation
    const response = await fetch(`http://localhost:3000/api/users/${userId}/fcm-token`);
    if (response.ok) {
      const data = await response.json();
      return data.token;
    }
    return null;
  }
  
  async runWinBackCampaign() {
    try {
      const response = await fetch('http://localhost:3000/api/users/inactive');
      const inactiveUsers = await response.json();
      
      for (const user of inactiveUsers) {
        if (!user.email_opt_in) continue;
        
        const offer = this.generatePersonalizedOffer(user);
        
        await this.sendEmail(
          user.email,
          'We miss you! Here\'s a special offer',
          'winback',
          { user, offer }
        );
        
        if (user.phone && user.sms_opt_in) {
          await this.sendSMS(
            user.phone,
            `Hey ${user.name}! 🎰 Come back and get ${offer.bonus}% bonus on your next bet. Limited time! bet.example.com`
          );
        }
        
        // Rate limiting
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    } catch (error) {
      console.error('Error running win-back campaign:', error);
    }
  }
  
  generatePersonalizedOffer(user) {
    const daysSinceLastBet = Math.floor(
      (Date.now() - new Date(user.last_bet_date)) / (1000 * 60 * 60 * 24)
    );
    
    if (daysSinceLastBet > 30) {
      return { bonus: 100, freebet: 20 };
    } else if (daysSinceLastBet > 14) {
      return { bonus: 50, freebet: 10 };
    } else {
      return { bonus: 25, freebet: 5 };
    }
  }
  
  async sendWeeklyNewsletter() {
    try {
      const subscribers = await this.getNewsletterSubscribers();
      const stats = await this.getWeeklyStats();
      const tips = await this.generateBettingTips();
      
      for (const batch of this.chunk(subscribers, 100)) {
        await Promise.all(
          batch.map(subscriber => 
            this.sendEmail(
              subscriber.email,
              '🏆 Your Weekly Betting Digest',
              'newsletter',
              { stats, tips, user: subscriber }
            )
          )
        );
        
        // Rate limiting
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    } catch (error) {
      console.error('Error sending weekly newsletter:', error);
    }
  }
  
  async getNewsletterSubscribers() {
    const response = await fetch('http://localhost:3000/api/newsletter/subscribers');
    if (response.ok) {
      return await response.json();
    }
    return [];
  }
  
  async getWeeklyStats() {
    const response = await fetch('http://localhost:3000/api/stats/weekly');
    if (response.ok) {
      return await response.json();
    }
    return {};
  }
  
  async generateBettingTips() {
    const response = await fetch('http://localhost:3000/api/tips/generate');
    if (response.ok) {
      return await response.json();
    }
    return [];
  }
  
  chunk(array, size) {
    const chunks = [];
    for (let i = 0; i < array.length; i += size) {
      chunks.push(array.slice(i, i + size));
    }
    return chunks;
  }
  
  async sendBigWinNotification(data) {
    const { userId, amount, game } = data;
    
    // Get user preferences
    const user = await this.getUser(userId);
    
    if (user.email_opt_in) {
      await this.sendEmail(
        user.email,
        `🎉 Congratulations! You won $${amount}!`,
        'big-win',
        { user, amount, game }
      );
    }
    
    if (user.sms_opt_in && user.phone) {
      await this.sendSMS(
        user.phone,
        `🎉 Amazing win! You just won $${amount} on ${game}! Claim your winnings: bet.example.com`
      );
    }
    
    if (user.push_opt_in) {
      await this.sendPushNotification(
        userId,
        'Big Win! 🎉',
        `You won $${amount} on ${game}!`,
        { type: 'big_win', amount, game }
      );
    }
  }
  
  async sendAbandonedBetEmail(data) {
    const { userId, betAmount, game } = data;
    const user = await this.getUser(userId);
    
    if (user.email_opt_in) {
      await this.sendEmail(
        user.email,
        'Complete your bet and get a bonus!',
        'abandoned-bet',
        { user, betAmount, game }
      );
    }
  }
  
  async sendMilestoneReward(data) {
    const { userId, milestone, reward } = data;
    const user = await this.getUser(userId);
    
    if (user.email_opt_in) {
      await this.sendEmail(
        user.email,
        `🎁 Milestone Unlocked: ${milestone}!`,
        'milestone',
        { user, milestone, reward }
      );
    }
    
    if (user.push_opt_in) {
      await this.sendPushNotification(
        userId,
        'Milestone Unlocked! 🎁',
        `You've reached: ${milestone}. Reward: ${reward}`,
        { type: 'milestone', milestone, reward }
      );
    }
  }
  
  async getUser(userId) {
    const response = await fetch(`http://localhost:3000/api/users/${userId}`);
    if (response.ok) {
      return await response.json();
    }
    return null;
  }
  
  async startWelcomeSeries(userId) {
    const user = await this.getUser(userId);
    if (!user) return;
    
    for (const email of this.welcomeSeries) {
      setTimeout(async () => {
        if (user.email_opt_in) {
          await this.sendEmail(
            user.email,
            email.subject,
            email.template,
            { user }
          );
        }
      }, email.delay);
    }
  }
}

export default MarketingAutomation;

