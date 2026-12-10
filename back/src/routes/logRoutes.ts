import { Router } from 'express'
import * as logController from '../controllers/logController.js'
import { authenticate } from '../middlewares/authMiddleware.js'

const router = Router()

router.use(authenticate)

router.get('/', logController.list)

export default router
