import { Router } from 'express'
import * as permissionController from '../controllers/permissionController.js'
import { authenticate } from '../middlewares/authMiddleware.js'

const router = Router()

router.use(authenticate)

router.get('/:queryId', permissionController.list)
router.put('/:queryId', permissionController.save)

export default router
