import { Router } from 'express';
import * as reportController from '../controllers/reportController';

const router = Router();

router.get('/dashboard', reportController.getDashboardData);
router.get('/monthly', reportController.getMonthlyReport);
router.get('/service-ranking', reportController.getServiceRanking);
router.get('/monthly-trend', reportController.getMonthlyTrend);

export default router;
