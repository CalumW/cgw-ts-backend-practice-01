import { NextFunction, Request, Response } from 'express';
import { config } from '../config';
import { AppError } from './errorHandler';

export function requireApiKey(req: Request, _res: Response, next: NextFunction) {
  if (req.header('x-api-key') !== config.apiKey) {
    next(new AppError(401, 'Missing or invalid API key'));
    return;
  }
  next();
}
