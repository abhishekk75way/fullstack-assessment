import authRoutes from "@/auth/auth.routes";
import habitRoutes from "@/habits/habit.routes";
import reminderRoutes from "@/reminder/reminder.routes";

import { Router } from "express";

const router = Router();

router.use("/auth", authRoutes);
router.use("/habits", habitRoutes);
router.use("/reminders", reminderRoutes);

export default router;