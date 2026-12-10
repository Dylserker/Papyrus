import type { NextFunction, Request, Response } from 'express'
import * as logService from '../services/logService.js'
import * as reportService from '../services/reportService.js'
import type { AuthRequest } from '../types/index.js'
import { AppError } from '../utils/AppError.js'

export async function list(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.user) throw new AppError('Non authentifié.', 401)
    const reports = await reportService.listReportsForUser(
      req.user.userId,
      req.user.role,
    )
    res.json({ reports })
  } catch (err) {
    next(err)
  }
}

export async function listRunning(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.user) throw new AppError('Non authentifié.', 401)
    const reports = await reportService.listRunningReportsForUser(
      req.user.userId,
      req.user.role,
    )
    res.json({ reports })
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
    if (!req.user) throw new AppError('Non authentifié.', 401)
    const body = req.body as {
      queryId?: number | null
      name?: string
      destination?: string
      periodicity?: string
      intervalValue?: number
      weekdays?: string[]
      monthlyMode?: string | null
      monthDay?: number | null
      monthOrdinal?: string | null
      monthWeekday?: string | null
      yearDay?: number | null
      yearMonth?: number | null
      executionTime?: string
      startDate?: string | null
      endMode?: string
      occurrences?: number | null
      endDate?: string | null
      format?: string
      skipEmptyAttachment?: boolean
      emailTo?: string | null
      emailSubject?: string | null
      emailBody?: string | null
      directoryPath?: string | null
      recipientIds?: number[]
    }

    if (!body.name) throw new AppError('Nom du rapport requis.')

    const report = await reportService.createReport({
      ...body,
      name: body.name,
      destination: body.destination ?? 'email',
      periodicity: body.periodicity ?? 'weekly',
      format: body.format ?? 'Excel',
      ownerId: req.user.userId,
    })

    await logService.recordLog({
      userId: req.user.userId,
      reportId: report.id,
      action: 'création rapport',
    })

    res.status(201).json({ report })
  } catch (err) {
    next(err)
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const body = req.body as {
      name?: string
      destination?: string
      periodicity?: string
      format?: string
    }
    await reportService.updateReport(Number(req.params.id), body)
    res.json({ updated: true })
  } catch (err) {
    next(err)
  }
}

export async function stop(req: Request, res: Response, next: NextFunction) {
  try {
    await reportService.stopReport(Number(req.params.id))
    res.json({ stopped: true })
  } catch (err) {
    next(err)
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    await reportService.deleteReport(Number(req.params.id))
    res.status(204).send()
  } catch (err) {
    next(err)
  }
}
