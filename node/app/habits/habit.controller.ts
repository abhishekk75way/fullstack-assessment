import { Request, Response } from "express";
import {
  createHabit,
  getUserHabits,
  checkInHabit,
  updateHabit,
  deleteHabit,
  getHabit,
} from "./habit.service";

export const createHabitController = async (req: Request, res: Response) => {
  try {
    const habit = await createHabit(req.user!.userId, req.body);
    res.status(201).json({ success: true, data: habit });
  } catch (error: unknown) {
    console.error(error);
    res.status(500).json({ success: false, error: error instanceof Error ? error.message : "Internal Server Error" });
  }
};

export const getHabitsController = async (req: Request, res: Response) => {
  try {
    const habits = await getUserHabits(req.user!.userId);
    res.status(200).json({ success: true, data: habits });
  } catch (error: unknown) {
    console.error(error);
    res.status(500).json({ success: false, error: error instanceof Error ? error.message : "Internal Server Error" });
  }
};

export const checkInController = async (req: Request, res: Response) => {
  try {
    const result = await checkInHabit(
      Number(req.params.habitId),
      req.body.journal,
      req.body.date
    );
    res.status(200).json({ success: true, data: result });
  } catch (error: unknown) {
    console.error(error);
    res.status(400).json({ success: false, error: error instanceof Error ? error.message : "Bad Request" });
  }
};

export const updateHabitController = async (req: Request, res: Response) => {
  try {
    const habit = await updateHabit(Number(req.params.habitId), req.body);
    res.status(200).json({ success: true, data: habit });
  } catch (error: unknown) {
    console.error(error);
    res.status(500).json({ success: false, error: error instanceof Error ? error.message : "Internal Server Error" });
  }
};

export const deleteHabitController = async (req: Request, res: Response) => {
  try {
    const habit = await deleteHabit(Number(req.params.habitId));
    res.status(200).json({ success: true, data: habit });
  } catch (error: unknown) {
    console.error(error);
    res.status(500).json({ success: false, error: error instanceof Error ? error.message : "Internal Server Error" });
  }
};

export const getHabitController = async (req: Request, res: Response) => {
  try {
    const habitId = Number(req.params.id);
    const meta = await getHabit(habitId);
    res.status(200).json({ success: true, data: meta });
  } catch (error: unknown) {
    console.error(error);
    res.status(400).json({ success: false, error: error instanceof Error ? error.message : "Bad Request" });
  }
};
