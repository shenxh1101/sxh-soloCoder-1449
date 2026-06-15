import type { Request, Response } from 'express';
import * as appointmentService from '../services/appointmentService';

export async function getAppointments(req: Request, res: Response) {
  try {
    const { date, startDate, endDate } = req.query;
    const appointments = appointmentService.getAppointments(
      date as string | undefined,
      startDate as string | undefined,
      endDate as string | undefined
    );
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ error: '获取预约列表失败' });
  }
}

export async function getAppointmentById(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const appointment = appointmentService.getAppointmentById(Number(id));
    if (!appointment) {
      return res.status(404).json({ error: '预约不存在' });
    }
    res.json(appointment);
  } catch (error) {
    res.status(500).json({ error: '获取预约详情失败' });
  }
}

export async function checkConflict(req: Request, res: Response) {
  try {
    const { date, startTime, endTime, excludeId } = req.query;
    
    if (!date || !startTime || !endTime) {
      return res.status(400).json({ error: '缺少必要参数' });
    }
    
    const result = appointmentService.checkConflict(
      date as string,
      startTime as string,
      endTime as string,
      excludeId ? Number(excludeId) : undefined
    );
    
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: '检查时间冲突失败' });
  }
}

export async function createAppointment(req: Request, res: Response) {
  try {
    const { member_id, service_item_id, appointment_date, start_time, end_time, status, remark } = req.body;
    
    if (!member_id || !service_item_id || !appointment_date || !start_time || !end_time) {
      return res.status(400).json({ error: '缺少必要参数' });
    }
    
    const result = appointmentService.createAppointment({
      member_id: Number(member_id),
      service_item_id: Number(service_item_id),
      appointment_date,
      start_time,
      end_time,
      status: status || 'confirmed',
      remark: remark || null
    });
    
    if (!result.success && result.conflict) {
      return res.status(400).json({ 
        error: '时间冲突',
        conflict: result.conflict 
      });
    }
    
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: '创建预约失败' });
  }
}

export async function updateAppointment(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const result = appointmentService.updateAppointment(Number(id), req.body);
    
    if (!result.success && result.conflict) {
      return res.status(400).json({ 
        error: '时间冲突',
        conflict: result.conflict 
      });
    }
    
    if (!result.success) {
      return res.status(404).json({ error: '预约不存在或更新失败' });
    }
    
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: '更新预约失败' });
  }
}

export async function deleteAppointment(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const success = appointmentService.deleteAppointment(Number(id));
    
    if (!success) {
      return res.status(404).json({ error: '预约不存在' });
    }
    
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: '删除预约失败' });
  }
}
