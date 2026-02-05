# Habit Tracker & Authentication API

A robust, production-ready backend for a habit tracking application, featuring secure authentication, automated reminders, and milestone celebrations.

## Features

### Authentication & Security

- **JWT Authentication**: Secure login with Access and Refresh tokens.
- **Google OAuth**: Integrated Google social login support.
- **Password Security**: Argon2/Bcrypt hashing with strict validation rules.
- **Security Headers**: Integrated `helmet` for protection against common web vulnerabilities.
- **Rate Limiting**: Built-in protection against brute-force and DoS attacks on API endpoints.
- **Safe Payloads**: Strict body-size limits (10KB) to prevent memory exhaustion.

### Habit Management

- **Habit CRUD**: Create, read, update, and delete habits with custom frequencies.
- **Streak Tracking**: Automated calculation of current and best streaks.
- **Check-Ins**: Daily habit completion logging with optional journal entries.
- **Analytics API**: Endpoint for detailed habit statistics and progress tracking.

### Notifications & Reminders

- **Cron Job Reminders**: Automated background worker (`node-cron`) that sends email reminders based on user-set times.
- **Milestone Celebrations**: Automatic email notifications when users hit 7, 14, 21, 30, 50, or 100-day streaks.
- **Gmail Integration**: Reliable email delivery using Nodemailer with Gmail SMTP.

### Tech Stack

- **Runtime**: Node.js
- **Language**: TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Security**: Helmet, Express-Rate-Limit, JWT
- **Performance**: Gzip Compression

## Installation & Setup

### 1. Prerequisites

- Node.js (v20+)
- PostgreSQL installed and running

### 2. Setup Environment

Ensure your `.env` file in the `node/` directory is configured:

```env
cp .env.example .env
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Database Migration

```bash
npx prisma generate
npx prisma migrate dev --name init
```

### 5. Start Development Server

```bash
npm run dev
```

## Production Build

The project is optimized for production with stripped comments, no source maps, and ESNext target.

```bash
npm run build
npm start
```
