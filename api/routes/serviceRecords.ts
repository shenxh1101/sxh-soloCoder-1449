import { Router } from 'express';
import * as serviceRecordController from '../controllers/serviceRecordController';

const router = Router();

router.get('/', serviceRecordController.getServiceRecords);
router.get('/:id', serviceRecordController.getServiceRecordById);
router.post('/', serviceRecordController.createServiceRecord);
router.post('/complete', serviceRecordController.completeService);

export default router;
