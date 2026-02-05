export interface Habit {
  id: number;
  userId: number;
  title: string;
  category: string;
  frequency: number;
  startDate: string;
  targetDate?: string;
  streak: number;
  bestStreak: number;
}

export interface HabitCompletion {
  id: number;
  habitId: number;
  date: string;
  journal?: string;
}

export interface CreateHabitInput {
  title: string;
  category: string;
  frequency: number;
  startDate: string;
  targetDate?: string;
}
