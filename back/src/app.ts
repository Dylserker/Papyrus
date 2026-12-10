import cors from 'cors'
import express from 'express'
import type { Request, Response } from 'express'
import { env } from './config/env.js'
import { errorHandler, notFoundHandler } from './middlewares/errorMiddleware.js'
import apiRouter from './routes/index.js'

export function createApp() {
  const app = express()

  app.use(cors({ origin: env.corsOrigin, credentials: true }))
  app.use(express.json())

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', service: 'papyrus-api' })
  })

  app.use('/api', apiRouter)

  app.use(notFoundHandler)
  app.use(errorHandler)

  return app
}
