import type { NextFunction, Request, Response } from 'express'
import * as userService from '../services/userService.js'
import type { UserRole, UserStatus } from '../types/index.js'
import { AppError } from '../utils/AppError.js'

export async function list(_req: Request, res: Response, next: NextFunction) {
  try {
    const users = await userService.listUsers()
    res.json({ users })
  } catch (err) {
    next(err)
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const { fullName, email, password, role, status } = req.body as {
      fullName?: string
      email?: string
      password?: string
      role?: UserRole
      status?: UserStatus
    }
    if (!fullName || !email || !password) {
      throw new AppError('Nom complet, email et mot de passe requis.')
    }
    const user = await userService.createUser({
      fullName,
      email,
      password,
      role: role ?? 'user',
      status: status ?? 'active',
    })
    res.status(201).json({ user })
  } catch (err) {
    next(err)
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const id = Number(req.params.id)
    const body = req.body as {
      fullName?: string
      email?: string
      role?: UserRole
      status?: UserStatus
    }
    const user = await userService.updateUser(id, body)
    res.json({ user })
  } catch (err) {
    next(err)
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    await userService.deleteUser(Number(req.params.id))
    res.status(204).send()
  } catch (err) {
    next(err)
  }
}
