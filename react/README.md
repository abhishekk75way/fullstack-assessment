# Habit Tracker - Frontend

A modern, high-performance React application for tracking habits, visualizing progress, and managing reminders.

## Features

### Habit Tracking

- **Interactive Habit Cards**: Quick check-ins with streak visualizations.
- **Visual Calendar**: Track your consistency over time with a heat-map style calendar.
- **Habit Templates**: Jumpstart your journey with pre-defined habit templates.
- **Dynamic Progress**: Real-time progress bars and streak updates.

### Analytics & Reports

- **Insights Dashboard**: Comprehensive analytics for all your habits.
- **Streak Tracking**: Automatic calculation of current and best streaks.
- **Milestone Celebrations**: Visual feedback and celebrations when hitting major milestones.

### Reminder Management

- **Custom Notifications**: Set daily reminders for specific times directly from the UI.
- **Real-time Feedback**: Instant toast notifications for habit completions and reminder settings.

### Security & UX

- **Protected Routes**: Secure dashboard and admin areas.
- **Google OAuth**: One-tap sign-in with Google.
- **Form Validation**: Type-safe forms with real-time feedback.
- **Responsive Design**: Polished, premium UI that works on all devices.

## Tech Stack

- **Framework**: React
- **Language**: TypeScript (Strict)
- **UI Library**: Material UI (MUI)
- **State Management**: Redux Toolkit
- **Routing**: React Router
- **Visualization**: Recharts
- **Build Tool**: Vite (Optimized)

## Installation & Setup

### 1. Prerequisites

- Node.js (v20+)

### 2. Setup Environment

Ensure your `.env` file in the `react/` directory is configured:

```env
cp .env.example .env
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Start Development Server

```bash
npm run dev
```

## Production Build

The project is optimized with code-splitting, manual chunking, and lazy loading.

```bash
npm run build
npm run preview
```
