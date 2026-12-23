import { NextFunction, Request, Response } from 'express';
import type { ZodSchema } from 'zod';
import { AppError } from '../utils/errors';

export function validateBody(schema: ZodSchema) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return next(
        AppError.validation(
          result.error.issues[0]?.message ?? 'Invalid request body',
          result.error.flatten()
        )
      );
    }
    req.body = result.data;
    next();
  };
}
