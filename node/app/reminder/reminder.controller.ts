import { Request, Response } from "express";
import asyncHandler from "@/common/middleware/async-handler";
import { createReminder, getHabitReminders, deleteReminder } from "./reminder.service";

export const createReminderController = asyncHandler(async (req: Request, res: Response) => {
  const habitId = Number(req.params.habitId);
  const { time } = req.body;
  const reminder = await createReminder(habitId, time);
  res.status(201).json({ success: true, data: reminder });
});

export const getRemindersController = asyncHandler(async (req: Request, res: Response) => {
  const habitId = Number(req.params.habitId);
  const reminders = await getHabitReminders(habitId);
  res.status(200).json({ success: true, data: reminders });
});

export const deleteReminderController = asyncHandler(async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const reminder = await deleteReminder(id);
  res.status(200).json({ success: true, data: reminder });
});
