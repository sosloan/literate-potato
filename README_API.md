# API Documentation

## Base URL
```
http://localhost:3000/api
```

## Endpoints

### Affiliate Endpoints

#### `POST /api/affiliate/register`
Register a new affiliate account.

**Request Body:**
```json
{
  "userId": "user123",
  "socialHandles": {
    "twitter": "@username",
    "discord": "username#1234",
    "twitch": "username"
  },
  "walletAddress": "0x..."
}
```

**Response:**
```json
{
  "success": true,
  "code": "AFF123ABC",
  "tokenId": null,
  "affiliateData": {
    "userId": "user123",
    "code": "AFF123ABC",
    "tier": 1,
    "totalReferred": 0,
    "totalVolume": 0,
    "earnings": 0
  }
}
```

#### `GET /api/affiliate/:userId`
Get affiliate data for a user.

**Response:**
```json
{
  "code": "AFF123",
  "tier": 1,
  "totalReferred": 5,
  "totalVolume": 1250.50,
  "earnings": 125.05,
  "weeklyStats": {
    "wins": 12,
    "losses": 8,
    "volume": 500.00
  },
  "nftTokenId": 1
}
```

#### `POST /api/affiliate/withdraw`
Withdraw affiliate earnings.

**Request Body:**
```json
{
  "userId": "user123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Withdrawal initiated",
  "amount": "1000000000000000000"
}
```

#### `GET /api/affiliate/stats/leaderboard`
Get affiliate leaderboard.

**Response:**
```json
{
  "leaderboard": [
    {
      "code": "AFF001",
      "totalReferred": 1250,
      "totalVolume": 50000,
      "tier": 4
    }
  ]
}
```

### Banner Endpoints

#### `GET /api/banner/generate`
Generate affiliate banner image.

**Query Parameters:**
- `size`: Banner size (leaderboard, medium, skyscraper, rectangle, square)
- `ref`: Referral code

**Example:**
```
GET /api/banner/generate?size=medium&ref=AFF123
```

**Response:** PNG image

### Social Media Endpoints

#### `GET /api/social/twitter/stats`
Get Twitter statistics.

**Query Parameters:**
- `handle`: Twitter handle (with or without @)

**Response:**
```json
{
  "followers": 5000,
  "following": 200,
  "tweets": 1250,
  "engagement": 3.5,
  "verified": false
}
```

#### `GET /api/social/discord/stats`
Get Discord server statistics.

**Query Parameters:**
- `server`: Server ID

**Response:**
```json
{
  "members": 1000,
  "active": 500,
  "online": 200,
  "boostLevel": 2
}
```

#### `GET /api/social/twitch/stats`
Get Twitch channel statistics.

**Query Parameters:**
- `channel`: Channel name

**Response:**
```json
{
  "viewers": 500,
  "subscribers": 200,
  "followers": 5000,
  "totalViews": 50000,
  "isLive": true
}
```

### Referral Endpoints

#### `POST /api/referrals/discord`
Track Discord referral.

**Request Body:**
```json
{
  "inviterId": "discord_user_id",
  "newMemberId": "new_discord_user_id"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Referral tracked"
}
```

#### `GET /api/referrals/count`
Get referral count for a user.

**Query Parameters:**
- `userId`: User ID

**Response:**
```json
{
  "count": 25
}
```

#### `GET /api/referrals/:userId`
Get all referrals for a user.

**Response:**
```json
{
  "referrals": [
    {
      "platform": "discord",
      "newMemberId": "user456",
      "createdAt": "2024-01-15T10:00:00Z"
    }
  ]
}
```

### User Endpoints

#### `GET /api/users/:userId`
Get user data.

**Response:**
```json
{
  "userId": "user123",
  "email": "user@example.com",
  "name": "User Name",
  "phone": "+1234567890",
  "email_opt_in": true,
  "sms_opt_in": true,
  "push_opt_in": true,
  "last_bet_date": "2024-01-10T10:00:00Z",
  "walletAddress": "0x..."
}
```

#### `GET /api/users/:userId/fcm-token`
Get user's Firebase Cloud Messaging token.

**Response:**
```json
{
  "token": "fcm_token_string"
}
```

#### `GET /api/users/by-twitter`
Get user by Twitter ID.

**Query Parameters:**
- `twitterId`: Twitter user ID

**Response:**
```json
{
  "userId": "user123",
  "discordId": "discord_user_id",
  "twitterId": "twitter_user_id"
}
```

#### `GET /api/users/inactive`
Get inactive users for win-back campaigns.

**Query Parameters:**
- `days`: Number of days inactive (default: 7)

**Response:**
```json
[
  {
    "userId": "user123",
    "email": "user@example.com",
    "name": "User Name",
    "last_bet_date": "2024-01-01T10:00:00Z",
    "email_opt_in": true
  }
]
```

### Bonus Endpoints

#### `POST /api/bonus/claim`
Claim a bonus.

**Request Body:**
```json
{
  "userId": "user123",
  "bonusType": "welcome"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Bonus claimed successfully",
  "amount": 50
}
```

### Credits Endpoints

#### `POST /api/credits/add`
Add betting credits to user account.

**Request Body:**
```json
{
  "userId": "user123",
  "amount": 100
}
```

**Response:**
```json
{
  "success": true,
  "message": "Credits added successfully",
  "amount": 100
}
```

### Invite Endpoints

#### `POST /api/invites/store`
Store invite code mapping.

**Request Body:**
```json
{
  "code": "invite_code_123",
  "userId": "user123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Invite stored"
}
```

#### `GET /api/invites/:code`
Get invite data by code.

**Response:**
```json
{
  "code": "invite_code_123",
  "userId": "user123",
  "createdAt": "2024-01-15T10:00:00Z",
  "uses": 5
}
```

### Newsletter Endpoints

#### `GET /api/newsletter/subscribers`
Get newsletter subscribers.

**Response:**
```json
[
  {
    "userId": "user123",
    "email": "user@example.com",
    "name": "User Name"
  }
]
```

### Stats Endpoints

#### `GET /api/stats/weekly`
Get weekly statistics.

**Response:**
```json
{
  "totalBets": 10000,
  "totalVolume": 500000,
  "topGames": [
    {
      "name": "Football",
      "bets": 5000
    }
  ],
  "bigWins": [
    {
      "user": "user123",
      "amount": 5000,
      "game": "Football"
    }
  ]
}
```

### Tips Endpoints

#### `GET /api/tips/generate`
Generate betting tips.

**Response:**
```json
[
  {
    "title": "Tip 1",
    "description": "Always set a budget before betting..."
  },
  {
    "title": "Tip 2",
    "description": "Research teams and players..."
  }
]
```

## Error Responses

All endpoints return standard error responses:

```json
{
  "error": "Error message here"
}
```

Status codes:
- `400`: Bad Request
- `404`: Not Found
- `500`: Internal Server Error

## Authentication

Note: In production, these endpoints should require authentication. Currently, they're designed to work with mock data for development purposes.


