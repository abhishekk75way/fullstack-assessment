import { sendEmail } from "@/common";
import {
  calculateStreak,
  isHabitDay,
  remainingHabitDays,
} from "@/common/helpers/habit";
import prisma from "@/common/lib/prisma";
import { CreateHabitInput } from "@/common/types/habit.type";

export const createHabit = async (userId: string, data: CreateHabitInput) => {
  return prisma.habit.create({
    data: {
      userId,
      title: data.title,
      category: data.category,
      frequency: data.frequency,
      startDate: new Date(data.startDate),
      targetDate: data.targetDate ? new Date(data.targetDate) : null,
    },
  });
};

export const getUserHabits = async (userId: string) => {
  return prisma.habit.findMany({
    where: { userId },
    include: { completions: true },
    orderBy: { createdAt: "desc" },
  });
};

export const checkInHabit = async (
  habitId: number,
  journal?: string,
  date?: Date,
) => {
  const checkInDate = date ? new Date(date) : new Date();
  checkInDate.setUTCHours(0, 0, 0, 0);

  await prisma.habitCompletion.upsert({
    where: { habitId_date: { habitId, date: checkInDate } },
    update: { journal },
    create: { habitId, date: checkInDate, journal },
  });

  const habit = await prisma.habit.findUnique({ where: { id: habitId } });
  if (!habit) throw new Error("Habit not found");

  const completions = await prisma.habitCompletion.findMany({
    where: { habitId },
    orderBy: { date: "asc" },
  });

  const frequency = habit.frequency || 1;
  let streak = 0;
  let bestStreak = habit.bestStreak || 0;
  let lastDate: Date | null = null;

  for (const c of completions) {
    const d = new Date(c.date);
    if (!lastDate) {
      streak = 1;
      lastDate = d;
    } else {
      const diffDays = Math.round(
        (d.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24),
      );
      if (diffDays === frequency) streak += 1;
      else if (diffDays > frequency) streak = 1;
      lastDate = d;
    }
    if (streak > bestStreak) bestStreak = streak;
  }

  // Milestones and goal alert
  const milestones = [7, 14, 21, 30, 50, 100];
  let milestoneReached = milestones.find(
    (m) => m <= streak && (!habit.milestone || m > habit.milestone),
  );

  let goalReached = false;
  if (habit.targetDate) {
    const target = new Date(habit.targetDate);
    const totalDays = Math.ceil(
      (target.getTime() - new Date(habit.startDate).getTime()) /
        (1000 * 60 * 60 * 24),
    );
    if (streak >= totalDays) goalReached = true;
  }

  const remainingDays = habit.targetDate
    ? Math.max(
        0,
        Math.ceil(
          (new Date(habit.targetDate).getTime() - checkInDate.getTime()) /
            (1000 * 60 * 60 * 24),
        ),
      )
    : null;

  await prisma.habit.update({
    where: { id: habitId },
    data: {
      streak,
      bestStreak,
      milestone: milestoneReached || habit.milestone,
    },
  });

  // Send milestone email
  if (milestoneReached && habit.userId) {
    const user = await prisma.user.findUnique({ where: { id: habit.userId } });
    if (user?.email) {
      await sendEmail(
        user.email,
        `🎉 Milestone Achieved: ${milestoneReached}-Day Streak!`,
        `Congratulations ${user.fullName}! You've reached a ${milestoneReached}-day streak for "${habit.title}"! Keep up the amazing work!`,
      );
    }
  }

  return {
    streak,
    bestStreak,
    milestone: milestoneReached || null,
    goalReached,
    remainingDays,
  };
};

export const updateHabit = async (
  habitId: number,
  data: Partial<CreateHabitInput>,
) => {
  return prisma.habit.update({
    where: { id: habitId },
    data: {
      title: data.title,
      category: data.category,
      frequency: data.frequency,
      targetDate: data.targetDate ? new Date(data.targetDate) : null,
    },
  });
};

export const deleteHabit = async (habitId: number) => {
  return prisma.$transaction(async (tx) => {
    await tx.habitCompletion.deleteMany({
      where: { habitId },
    });
    return tx.habit.delete({
      where: { id: habitId },
    });
  });
};

export const getHabit = async (habitId: number) => {
  const habit = await prisma.habit.findUnique({
    where: { id: habitId },
    include: { completions: true },
  });
  if (!habit) throw new Error("Habit not found");

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  const completedDates = habit.completions.map((c) => {
    const d = new Date(c.date);
    d.setUTCHours(0, 0, 0, 0);
    return d.toISOString().split("T")[0];
  });

  const canCheckInToday = isHabitDay(
    habit.startDate.toISOString(),
    habit.frequency,
    today,
  );

  const todayCompleted = completedDates.includes(
    today.toISOString().split("T")[0],
  );

  const streak = calculateStreak(
    habit.completions.map((c) => c.date.toISOString()),
    habit.startDate.toISOString(),
    habit.frequency,
  );

  const scheduledDates: string[] = [];

  // 1. Backward lookup: Find last 10 scheduled days (including today if applicable)
  let cursor = new Date(today);
  cursor.setUTCHours(0, 0, 0, 0);
  let count = 0;
  let safety = 0;
  const start = new Date(habit.startDate);
  start.setUTCHours(0, 0, 0, 0);

  while (cursor >= start && count < 10 && safety < 100) {
    if (isHabitDay(habit.startDate.toISOString(), habit.frequency, cursor)) {
      scheduledDates.unshift(cursor.toISOString().split("T")[0]);
      count++;
    }
    cursor.setUTCDate(cursor.getUTCDate() - 1);
    safety++;
  }

  // Ensure today is included if it's a habit day and wasn't caught (e.g. if loop started differently)
  const todayStr = today.toISOString().split("T")[0];
  if (
    isHabitDay(habit.startDate.toISOString(), habit.frequency, today) &&
    !scheduledDates.includes(todayStr)
  ) {
    scheduledDates.push(todayStr);
  }

  // 2. Forward lookup: Find next 5 upcoming scheduled days
  let futureCursor = new Date(today);
  futureCursor.setUTCHours(0, 0, 0, 0);
  futureCursor.setUTCDate(futureCursor.getUTCDate() + 1);

  let futureCount = 0;
  let futureSafety = 0;
  const targetDate = habit.targetDate ? new Date(habit.targetDate) : null;
  if (targetDate) targetDate.setUTCHours(0, 0, 0, 0);

  while (futureCount < 5 && futureSafety < 100) {
    if (targetDate && futureCursor > targetDate) break;

    if (
      isHabitDay(habit.startDate.toISOString(), habit.frequency, futureCursor)
    ) {
      scheduledDates.push(futureCursor.toISOString().split("T")[0]);
      futureCount++;
    }
    futureCursor.setUTCDate(futureCursor.getUTCDate() + 1);
    futureSafety++;
  }

  scheduledDates.sort();

  let remainingDays = 0;
  let progressPercent = 0;
  if (habit.targetDate) {
    const target = new Date(habit.targetDate);
    target.setUTCHours(0, 0, 0, 0);

    remainingDays = remainingHabitDays(
      habit.startDate.toISOString(),
      target.toISOString(),
      habit.frequency,
      today,
    );

    const start = new Date(habit.startDate).getTime();
    const end = target.getTime();
    const now = today.getTime();
    progressPercent = Math.min(
      Math.max(((now - start) / (end - start)) * 100, 0),
      100,
    );
  }

  return {
    habitId: habit.id,
    title: habit.title,
    frequency: habit.frequency,
    canCheckInToday: canCheckInToday && !todayCompleted,
    todayCompleted,
    streak,
    bestStreak: Math.max(streak, habit.bestStreak || 0),
    remainingDays,
    progressPercent,
    completedDates,
    scheduledDates,
    targetDate: habit.targetDate,
    today: today.toISOString(),
  };
};
