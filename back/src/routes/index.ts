import { Router } from 'express'
import authRoutes from './authRoutes.js'
import categoryRoutes from './categoryRoutes.js'
import databaseConnectionRoutes from './databaseConnectionRoutes.js'
import logRoutes from './logRoutes.js'
import permissionRoutes from './permissionRoutes.js'
import queryRoutes from './queryRoutes.js'
import reportRoutes from './reportRoutes.js'
import userRoutes from './userRoutes.js'

const router = Router()

router.use('/auth', authRoutes)
router.use('/users', userRoutes)
router.use('/connections', databaseConnectionRoutes)
router.use('/categories', categoryRoutes)
router.use('/queries', queryRoutes)
router.use('/permissions', permissionRoutes)
router.use('/reports', reportRoutes)
router.use('/logs', logRoutes)

export default router
