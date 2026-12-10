import { Router } from 'express'
import * as reportController from '../controllers/reportController.js'
import { authenticate } from '../middlewares/authMiddleware.js'

const router = Router()

router.use(authenticate)

router.get('/', reportController.list)
router.get('/running', reportController.listRunning)
router.post('/', reportController.create)
router.put('/:id', reportController.update)
router.patch('/:id/stop', reportController.stop)
router.delete('/:id', reportController.remove)

export default router
