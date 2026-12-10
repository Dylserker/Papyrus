import type { NextFunction, Response } from 'express'
import * as logService from '../services/logService.js'
import type { AuthRequest } from '../types/index.js'
import { AppError } from '../utils/AppError.js'

export async function list(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.user) throw new AppError('Non authentifié.', 401)
    const logs = await logService.listLogsForUser(
      req.user.userId,
      req.user.role,
    )
    res.json({ logs })
  } catch (err) {
    next(err)
  }
}
