import type { NextFunction, Request, Response } from 'express'
import * as logService from '../services/logService.js'
import * as queryService from '../services/queryService.js'
import type { AuthRequest } from '../types/index.js'
import { AppError } from '../utils/AppError.js'

export async function list(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.user) throw new AppError('Non authentifié.', 401)
    const queries = await queryService.listQueriesForUser(
      req.user.userId,
      req.user.role,
    )
    res.json({ queries })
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
    const {
      categoryId,
      connectionId,
      title,
      source,
      environment,
      rowLimit,
      sqlContent,
    } = req.body as {
      categoryId?: number | null
      connectionId?: number | null
      title?: string
      source?: string
      environment?: string
      rowLimit?: number
      sqlContent?: string
    }

    if (!title) throw new AppError('Titre de requête requis.')

    const payload: Parameters<typeof queryService.createQuery>[0] = {
      title,
      source: source ?? 'Oracle',
      environment: environment ?? 'Production',
      authorId: req.user.userId,
    }
    if (categoryId !== undefined) payload.categoryId = categoryId
    if (connectionId !== undefined) payload.connectionId = connectionId
    if (rowLimit !== undefined) payload.rowLimit = rowLimit
    if (sqlContent !== undefined) payload.sqlContent = sqlContent

    const query = await queryService.createQuery(payload)

    await logService.recordLog({
      userId: req.user.userId,
      queryId: query.id,
      action: 'création',
    })

    res.status(201).json({ query })
  } catch (err) {
    next(err)
  }
}

export async function update(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.user) throw new AppError('Non authentifié.', 401)
    const id = Number(req.params.id)
    const body = req.body as {
      categoryId?: number | null
      connectionId?: number | null
      title?: string
      source?: string
      environment?: string
      rowLimit?: number
    }
    const query = await queryService.updateQuery(id, body)
    await logService.recordLog({
      userId: req.user.userId,
      queryId: id,
      action: 'modification',
    })
    res.json({ query })
  } catch (err) {
    next(err)
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    await queryService.deleteQuery(Number(req.params.id))
    res.status(204).send()
  } catch (err) {
    next(err)
  }
}

export async function listVersions(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const versions = await queryService.listVersions(Number(req.params.id))
    res.json({ versions })
  } catch (err) {
    next(err)
  }
}

export async function createVersion(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.user) throw new AppError('Non authentifié.', 401)
    const queryId = Number(req.params.id)
    const { versionNumber, sqlContent, status } = req.body as {
      versionNumber?: string
      sqlContent?: string
      status?: string
    }
    if (!versionNumber || sqlContent === undefined) {
      throw new AppError('versionNumber et sqlContent requis.')
    }
    const payload: Parameters<typeof queryService.createVersion>[1] = {
      versionNumber,
      sqlContent,
    }
    if (status !== undefined) payload.status = status
    const version = await queryService.createVersion(
      queryId,
      payload,
      req.user.userId,
    )
    res.status(201).json({ version })
  } catch (err) {
    next(err)
  }
}

export async function execute(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.user) throw new AppError('Non authentifié.', 401)
    const { sql, source, rowLimit, queryId } = req.body as {
      sql?: string
      source?: string
      rowLimit?: number
      queryId?: number
    }
    if (!sql) throw new AppError('Requête SQL requise.')
    const result = await queryService.executeSqlPreview(
      sql,
      source ?? 'MariaDB',
      Number(rowLimit ?? 1000),
    )
    await logService.recordLog({
      userId: req.user.userId,
      queryId: queryId ?? null,
      action: 'exécution',
      details: source ?? 'MariaDB',
    })
    res.json(result)
  } catch (err) {
    next(err)
  }
}

export async function updateVersion(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const body = req.body as {
      versionNumber?: string
      sqlContent?: string
      status?: string
    }
    await queryService.updateVersion(Number(req.params.versionId), body)
    res.json({ updated: true })
  } catch (err) {
    next(err)
  }
}

export async function deleteVersion(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    await queryService.deleteVersion(Number(req.params.versionId))
    res.status(204).send()
  } catch (err) {
    next(err)
  }
}

export async function listParameters(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const parameters = await queryService.listParameters(Number(req.params.id))
    res.json({ parameters })
  } catch (err) {
    next(err)
  }
}

export async function createParameter(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { label, fieldType, defaultValue, useKeyCode, keyCode } =
      req.body as {
        label?: string
        fieldType?: string
        defaultValue?: string
        useKeyCode?: boolean
        keyCode?: string
      }
    if (!label) throw new AppError('Libellé du paramètre requis.')

    const payload: Parameters<typeof queryService.createParameter>[1] = {
      label,
      fieldType: fieldType ?? 'text',
    }
    if (defaultValue !== undefined) payload.defaultValue = defaultValue
    if (useKeyCode !== undefined) payload.useKeyCode = useKeyCode
    if (keyCode !== undefined) payload.keyCode = keyCode

    const parameter = await queryService.createParameter(
      Number(req.params.id),
      payload,
    )
    res.status(201).json({ parameter })
  } catch (err) {
    next(err)
  }
}

export async function updateParameter(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const body = req.body as {
      label?: string
      fieldType?: string
      defaultValue?: string
      useKeyCode?: boolean
      keyCode?: string
    }
    await queryService.updateParameter(Number(req.params.paramId), body)
    res.json({ updated: true })
  } catch (err) {
    next(err)
  }
}

export async function deleteParameter(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    await queryService.deleteParameter(Number(req.params.paramId))
    res.status(204).send()
  } catch (err) {
    next(err)
  }
}
