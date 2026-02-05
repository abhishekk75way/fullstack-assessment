import { Router } from "express";
import { authenticate } from "@/common/middleware/auth";
import {
  createHabitController,
  getHabitsController,
  checkInController,
  deleteHabitController,
  updateHabitController,
  getHabitController,
} from "./habit.controller";
import {
  createHabitValidator,
  habitIdValidator,
  checkInHabitValidator,
  deleteHabitValidator,
  updateHabitValidator,
  getHabitValidator,
} from "./habit.validator";
import { validateRequest } from "@/common/middleware/validate-request";

const router = Router();

router.use(authenticate);

router.post("/", createHabitValidator, validateRequest, createHabitController);
router.get("/", getHabitsController);
router.post(
  "/:habitId/check-in",
  habitIdValidator,
  checkInHabitValidator,
  validateRequest,
  checkInController,
);

router.get("/:id/goal", getHabitValidator, validateRequest, getHabitController);

router.put(
  "/:habitId",
  habitIdValidator,
  updateHabitValidator,
  validateRequest,
  updateHabitController,
);

router.delete(
  "/:habitId",
  habitIdValidator,
  deleteHabitValidator,
  validateRequest,
  deleteHabitController,
);

export default router;
