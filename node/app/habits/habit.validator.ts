import { body, param } from "express-validator";

export const createHabitValidator = [
  body("title").isString().notEmpty().withMessage("Title is required"),
  body("category").isString().notEmpty().withMessage("Category is required"),
  body("frequency")
    .isInt({ min: 1 })
    .withMessage("Frequency must be a number >= 1"),
  body("startDate")
    .isISO8601()
    .toDate()
    .withMessage("Start date must be valid")
    .custom((value) => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (value < today) {
        throw new Error("Start date cannot be in the past");
      }
      return true;
    }),
  body("targetDate")
    .optional()
    .isISO8601()
    .toDate()
    .withMessage("Target date must be valid"),
];

export const checkInHabitValidator = [
  param("habitId").isInt().withMessage("Habit ID must be an integer"),
  body("journal").optional().isString(),
  body("date").optional().isISO8601().toDate(),
];

export const habitIdValidator = param("habitId")
  .isInt()
  .withMessage("Habit ID must be an integer");

export const updateHabitValidator = [
  param("habitId").isInt().withMessage("Habit ID must be an integer"),
  body("title").optional().isString().withMessage("Title must be a string"),
  body("category")
    .optional()
    .isString()
    .withMessage("Category must be a string"),
  body("frequency")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Frequency must be a number >= 1"),
  body("startDate")
    .optional()
    .isISO8601()
    .toDate()
    .withMessage("Start date must be a valid date"),
  body("targetDate")
    .optional()
    .isISO8601()
    .toDate()
    .withMessage("Target date must be a valid date"),
];

export const deleteHabitValidator = [
  param("habitId").isInt().withMessage("Habit ID must be an integer"),
];

export const getHabitValidator = [
  param("id").isInt().withMessage("Habit ID must be an integer"),
];