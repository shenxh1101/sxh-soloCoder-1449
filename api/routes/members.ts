import { Router } from 'express';
import * as memberController from '../controllers/memberController';

const router = Router();

router.get('/', memberController.getAllMembers);
router.get('/:id', memberController.getMemberById);
router.post('/', memberController.createMember);
router.put('/:id', memberController.updateMember);

export default router;
