import { Router } from 'express';
import * as serviceItemController from '../controllers/serviceItemController';

const router = Router();

router.get('/', serviceItemController.getServiceItems);
router.get('/:id', serviceItemController.getServiceItemById);
router.post('/', serviceItemController.createServiceItem);
router.put('/:id', serviceItemController.updateServiceItem);
router.delete('/:id', serviceItemController.deleteServiceItem);

export default router;
