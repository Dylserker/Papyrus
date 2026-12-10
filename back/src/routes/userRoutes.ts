import { Router } from 'express'
import * as userController from '../controllers/userController.js'
import { authenticate, authorize } from '../middlewares/authMiddleware.js'

const router = Router()

router.use(authenticate)

router.get('/', userController.list)
router.post('/', authorize('super_admin'), userController.create)
router.put('/:id', authorize('super_admin'), userController.update)
router.delete('/:id', authorize('super_admin'), userController.remove)

export default router
