import prisma from "@/common/lib/prisma";

export const createReminder = async (habitId: number, time: string) => {
  return prisma.reminder.create({
    data: { habitId, time },
  });
};

export const getHabitReminders = async (habitId: number) => {
  return prisma.reminder.findMany({ where: { habitId } });
};

export const deleteReminder = async (id: number) => {
  return prisma.reminder.delete({ where: { id } });
};
