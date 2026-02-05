export const calculateStreak = (
  completions: string[],
  startDate: string,
  frequency: number,
) => {
  if (completions.length === 0) return 0;

  const sortedDates = completions
    .map((d) => {
      const date = new Date(d);
      date.setUTCHours(0, 0, 0, 0);
      return date;
    })
    .sort((a, b) => b.getTime() - a.getTime());

  const start = new Date(startDate);
  start.setUTCHours(0, 0, 0, 0);

  let streak = 0;
  let cursor = new Date();
  cursor.setUTCHours(0, 0, 0, 0);

  let completionIndex = 0;

  while (cursor >= start && completionIndex < sortedDates.length) {
    if (isHabitDay(startDate, frequency, cursor)) {
      if (isSameDay(sortedDates[completionIndex], cursor)) {
        streak++;
        completionIndex++;
        cursor.setUTCDate(cursor.getUTCDate() - frequency);
      } else {
        const today = new Date();
        today.setUTCHours(0, 0, 0, 0);
        if (isSameDay(cursor, today)) {
          cursor.setUTCDate(cursor.getUTCDate() - frequency);
          continue;
        }
        break;
      }
    } else {
      cursor.setUTCDate(cursor.getUTCDate() - 1);
    }
  }

  return streak;
};

export const isSameDay = (d1: Date, d2: Date) =>
  d1.getUTCFullYear() === d2.getUTCFullYear() &&
  d1.getUTCMonth() === d2.getUTCMonth() &&
  d1.getUTCDate() === d2.getUTCDate();

export const isHabitDay = (
  startDate: string,
  frequency: number,
  date = new Date(),
) => {
  const start = new Date(startDate);
  start.setUTCHours(0, 0, 0, 0);

  const current = new Date(date);
  current.setUTCHours(0, 0, 0, 0);

  const diff = Math.floor((current.getTime() - start.getTime()) / 86400000);
  return diff >= 0 && diff % frequency === 0;
};

export const remainingHabitDays = (
  startDate: string,
  targetDate: string,
  frequency: number,
  today = new Date(),
) => {
  const start = new Date(startDate);
  start.setUTCHours(0, 0, 0, 0);
  
  const end = new Date(targetDate);
  end.setUTCHours(0, 0, 0, 0);
  
  let cursor = new Date(today);
  cursor.setUTCHours(0, 0, 0, 0);

  let count = 0;
  while (cursor <= end) {
    if (isHabitDay(startDate, frequency, cursor)) count++;
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return count;
};
