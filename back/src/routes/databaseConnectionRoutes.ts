import { Router } from 'express'
import * as dbConnController from '../controllers/databaseConnectionController.js'
import { authenticate, authorize } from '../middlewares/authMiddleware.js'

const router = Router()

router.use(authenticate)

router.get('/', dbConnController.list)
router.post('/', authorize('super_admin', 'admin'), dbConnController.create)
router.delete('/:id', authorize('super_admin', 'admin'), dbConnController.remove)

export default router
