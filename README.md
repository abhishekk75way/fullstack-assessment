# Habit Tracker Full-Stack Application

A comprehensive, production-ready habit tracking platform featuring a powerful Node.js backend and a high-performance React frontend. This application empowers users to build better habits, track streaks, and receive automated email reminders.

[![Video Preview](https://drive.google.com/file/d/1-w3Mv1oQsORZU41DZLqwioSPrcNLZ2I-/view?usp=sharing)](https://drive.google.com/file/d/1-w3Mv1oQsORZU41DZLqwioSPrcNLZ2I-/view?usp=sharing)

## Project Architecture

The project is structured as a two-tier architecture:

- **[Backend (Node.js)](./node/README.md)**: RESTful API built with Express, TypeScript, and Prisma ORM.
- **[Frontend (React)](./react/README.md)**: Modern UI built with React, Vite, and Material UI.

## Key Features

### Security & User Management

- **Multi-method Auth**: Support for standard JWT-based login/signup and **Google OAuth**.
- **Password Recovery**: Secure forgot/reset password flows with automated email delivery.
- **Profile Controls**: Full user profile management and secure role-based access.

### Advanced Habit Tracking

- **Smart Progress**: Real-time streak tracking and best-streak calculations.
- **Visual Analytics**: Interactive charts and heat-map calendars to visualize consistency.
- **Templates**: Quick-start library for habits like Fitness, Health, and Learning.
- **Daily Check-ins**: Log daily completions with optional journal entries.

### Intelligent Notifications

- **Scheduled Reminders**: Users can set custom email notification times for each habit.
- **Milestone Rewards**: Automatic celebratory emails sent when hitting 7, 30, 50, or 100-day streaks.
- **Background Workers**: Reliable `node-cron` jobs handling notification delivery.

## Tech Stack

| Feature | Backend (`node`) | Frontend (`react`) |
| --- | --- | --- |
| **Core** | Node.js + Express | React 19 + Vite |
| **Language** | Strict TypeScript | Strict TypeScript |
| **Data Layer** | PostgreSQL + Prisma | Redux Toolkit |
| **UI/UX** | - | Material UI + Recharts |
| **Auth** | JWT + Google OAuth | React Router v7 |
| **Performance** | Gzip Compression | Lazy Loading + Manual Chunking |

## Quick Start

### 1. Prerequisites

- Node.js (v20+)
- PostgreSQL installed and running

### 2. Implementation Steps

#### Backend

```bash
cd node
cp .env.example .env  # Configure your database and SMTP credentials
npm install
npx prisma migrate dev
npm run dev
```

#### Frontend

```bash
cd react
cp .env.example .env  # Configure VITE_API_URL
npm install
npm run dev
```

### 3. Docker

To launch the entire stack using Docker:

```bash
docker-compose up --build
```
