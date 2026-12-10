import { Router } from 'express'
import * as queryController from '../controllers/queryController.js'
import { authenticate } from '../middlewares/authMiddleware.js'

const router = Router()

router.use(authenticate)

router.get('/', queryController.list)
router.post('/', queryController.create)
router.post('/execute', queryController.execute)
router.put('/:id', queryController.update)
router.delete('/:id', queryController.remove)

router.get('/:id/versions', queryController.listVersions)
router.post('/:id/versions', queryController.createVersion)
router.put('/versions/:versionId', queryController.updateVersion)
router.delete('/versions/:versionId', queryController.deleteVersion)

router.get('/:id/parameters', queryController.listParameters)
router.post('/:id/parameters', queryController.createParameter)
router.put('/parameters/:paramId', queryController.updateParameter)
router.delete('/parameters/:paramId', queryController.deleteParameter)

export default router
