import { Router } from 'express';
import * as rechargeController from '../controllers/rechargeController';

const router = Router();

router.get('/rules', rechargeController.getRechargeRules);
router.post('/rules', rechargeController.createRechargeRule);
router.put('/rules/:id', rechargeController.updateRechargeRule);
router.delete('/rules/:id', rechargeController.deleteRechargeRule);

router.get('/calculate-bonus', rechargeController.calculateBonus);
router.post('/member/:id', rechargeController.rechargeMember);
router.get('/logs', rechargeController.getRechargeLogs);

export default router;
