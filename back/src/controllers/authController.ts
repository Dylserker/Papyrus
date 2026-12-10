import type { NextFunction, Request, Response } from 'express'
import * as authService from '../services/authService.js'
import type { AuthRequest } from '../types/index.js'
import { AppError } from '../utils/AppError.js'

export async function register(req: Request, res: Response, next: NextFunction) {
  try {
    const { fullName, email, password } = req.body as {
      fullName?: string
      email?: string
      password?: string
    }
    if (!fullName || !email || !password) {
      throw new AppError('Nom complet, email et mot de passe requis.')
    }
    const user = await authService.registerUser(fullName, email, password)
    res.status(201).json({ user })
  } catch (err) {
    next(err)
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, password } = req.body as {
      email?: string
      password?: string
    }
    if (!email || !password) {
      throw new AppError('Email et mot de passe requis.')
    }
    const data = await authService.loginUser(email, password)
    res.json(data)
  } catch (err) {
    next(err)
  }
}

export async function me(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new AppError('Non authentifié.', 401)
    const user = await authService.getProfile(req.user.userId)
    res.json({ user })
  } catch (err) {
    next(err)
  }
}
