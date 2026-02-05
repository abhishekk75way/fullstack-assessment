import { Request, Response, NextFunction } from 'express';
import { errorResponse, JsonValue } from '@/common/types/response.type';

export interface AppError extends Error {
  statusCode?: number;
  details?: JsonValue;
}

export const errorHandler = (
  error: AppError,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const statusCode = error.statusCode || 500;
  const message = error.message || 'Internal server error';

  console.error(`[Error] ${statusCode} - ${message}`);
  if (error.stack && process.env.NODE_ENV === 'development') {
    console.error(error.stack);
  }

  res.status(statusCode).json(errorResponse(message, error.details));
};
