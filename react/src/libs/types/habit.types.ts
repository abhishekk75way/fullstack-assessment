export interface HabitCompletion {
  id: number;
  habitId: number;
  date: string;
  journal?: string;
  createdAt?: string;
}

export interface Reminder {
  id: number;
  habitId: number;
  time: string;
}

export interface Habit {
  id: number;
  title: string;
  category: string;
  frequency: number;
  startDate: string;
  targetDate?: string;
  streak: number;
  bestStreak: number;
  completions?: HabitCompletion[];
  reminders?: Reminder[];
}


export interface HabitCheckInPayload {
  journal?: string;
  date?: string;
}

export interface CheckInResponse {
  streak: number;
  bestStreak: number;
  milestone: number | null;
  goalReached: boolean;
  remainingDays: number | null;
}

export interface HabitStats {
  habitId: number;
  title: string;
  frequency: number;
  canCheckInToday: boolean;
  todayCompleted: boolean;
  streak: number;
  bestStreak: number;
  remainingDays: number;
  progressPercent: number;
  completedDates: string[];
  scheduledDates: string[];
  targetDate: string | null;
  today: string;
}