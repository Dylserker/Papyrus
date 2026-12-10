import type { NextFunction, Request, Response } from 'express'
import * as categoryService from '../services/categoryService.js'
import type { AuthRequest } from '../types/index.js'
import { AppError } from '../utils/AppError.js'

export async function list(_req: Request, res: Response, next: NextFunction) {
  try {
    const categories = await categoryService.listCategories()
    res.json({ categories })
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
    const { name } = req.body as { name?: string }
    if (!name || !req.user) {
      throw new AppError('Nom de catégorie requis.')
    }
    const category = await categoryService.createCategory(
      name,
      req.user.userId,
    )
    res.status(201).json({ category })
  } catch (err) {
    next(err)
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const { name } = req.body as { name?: string }
    if (!name) throw new AppError('Nom de catégorie requis.')
    const category = await categoryService.updateCategory(
      Number(req.params.id),
      name,
    )
    res.json({ category })
  } catch (err) {
    next(err)
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    await categoryService.deleteCategory(Number(req.params.id))
    res.status(204).send()
  } catch (err) {
    next(err)
  }
}
