import { Router } from 'express';
import * as appointmentController from '../controllers/appointmentController';

const router = Router();

router.get('/check-conflict', appointmentController.checkConflict);
router.get('/', appointmentController.getAppointments);
router.get('/:id', appointmentController.getAppointmentById);
router.post('/', appointmentController.createAppointment);
router.put('/:id', appointmentController.updateAppointment);
router.delete('/:id', appointmentController.deleteAppointment);

export default router;
