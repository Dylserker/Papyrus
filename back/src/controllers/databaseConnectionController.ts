import type { NextFunction, Request, Response } from 'express'
import * as dbConnService from '../services/databaseConnectionService.js'
import type { AuthRequest } from '../types/index.js'
import { AppError } from '../utils/AppError.js'

export async function list(_req: Request, res: Response, next: NextFunction) {
  try {
    const connections = await dbConnService.listConnections()
    res.json({ connections })
  } catch (err) {
    next(err)
  }
}

export async function create(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) {
  try {
    const {
      name,
      dbType,
      host,
      port,
      databaseName,
      username,
      password,
      environment,
    } = req.body as {
      name?: string
      dbType?: string
      host?: string
      port?: number | string
      databaseName?: string
      username?: string
      password?: string
      environment?: string
    }

    if (!req.user || !name || !dbType || !host || !databaseName) {
      throw new AppError(
        'Nom, type de base, hôte et nom de la base sont requis.',
      )
    }

    const payload: Parameters<typeof dbConnService.createConnection>[0] = {
      name,
      dbType,
      host,
      port: Number(port ?? 1521),
      databaseName,
      userId: req.user.userId,
    }
    if (username !== undefined) payload.username = username
    if (password !== undefined) payload.password = password
    if (environment !== undefined) payload.environment = environment

    const connection = await dbConnService.createConnection(payload)
    res.status(201).json({ connection })
  } catch (err) {
    next(err)
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    await dbConnService.deleteConnection(Number(req.params.id))
    res.status(204).send()
  } catch (err) {
    next(err)
  }
}
