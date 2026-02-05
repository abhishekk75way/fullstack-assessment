import { Router } from "express";
import {
  createReminderController,
  getRemindersController,
  deleteReminderController,
} from "./reminder.controller";
import { authenticate } from "@/common/middleware/auth";

const router = Router();

router.use(authenticate);

router.post("/:habitId", createReminderController);
router.get("/:habitId", getRemindersController);
router.delete("/:id", deleteReminderController);

export default router;
