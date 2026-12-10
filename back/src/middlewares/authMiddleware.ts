import type { NextFunction, Response } from 'express'
import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'
import type { AuthRequest, JwtUserPayload, UserRole } from '../types/index.js'
import { AppError } from '../utils/AppError.js'

export function authenticate(
  req: AuthRequest,
  _res: Response,
  next: NextFunction,
) {
  const authHeader = req.headers.authorization
  if (!authHeader?.startsWith('Bearer ')) {
    next(new AppError('Token d’authentification manquant.', 401))
    return
  }

  const token = authHeader.slice(7)
  try {
    const decoded = jwt.verify(token, env.jwtSecret) as JwtUserPayload
    req.user = decoded
    next()
  } catch {
    next(new AppError('Token invalide ou expiré.', 401))
  }
}

export function authorize(...allowedRoles: UserRole[]) {
  return (req: AuthRequest, _res: Response, next: NextFunction) => {
    if (!req.user) {
      next(new AppError('Utilisateur non authentifié.', 401))
      return
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(new AppError('Accès refusé pour votre rôle.', 403))
      return
    }

    next()
  }
}
