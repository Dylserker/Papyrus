import type { NextFunction, Request, Response } from 'express'
import * as permissionService from '../services/permissionService.js'
import { AppError } from '../utils/AppError.js'

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const permissions = await permissionService.listPermissionsForQuery(
      Number(req.params.queryId),
    )
    res.json({ permissions })
  } catch (err) {
    next(err)
  }
}

export async function save(req: Request, res: Response, next: NextFunction) {
  try {
    const { permissions } = req.body as {
      permissions?: { userId: number; canRead: boolean; canWrite: boolean }[]
    }
    if (!Array.isArray(permissions)) {
      throw new AppError('Liste de droits invalide.')
    }
    await permissionService.savePermissionsForQuery(
      Number(req.params.queryId),
      permissions,
    )
    res.json({ saved: true })
  } catch (err) {
    next(err)
  }
}
