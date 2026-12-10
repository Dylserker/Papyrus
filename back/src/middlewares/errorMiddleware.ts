import type { NextFunction, Request, Response } from 'express'
import { AppError } from '../utils/AppError.js'

export function notFoundHandler(req: Request, _res: Response, next: NextFunction) {
  next(new AppError(`Route introuvable : ${req.method} ${req.originalUrl}`, 404))
}

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
) {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: err.message })
    return
  }

  console.error(err)
  res.status(500).json({ error: 'Erreur interne du serveur.' })
}
