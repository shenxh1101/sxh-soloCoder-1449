import type { Request, Response } from 'express';
import * as serviceRecordService from '../services/serviceRecordService';

export async function getServiceRecords(req: Request, res: Response) {
  try {
    const { memberId, startDate, endDate } = req.query;
    const records = serviceRecordService.getServiceRecords(
      memberId ? Number(memberId) : undefined,
      startDate as string | undefined,
      endDate as string | undefined
    );
    res.json(records);
  } catch (error) {
    res.status(500).json({ error: '获取服务记录失败' });
  }
}

export async function getServiceRecordById(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const record = serviceRecordService.getServiceRecordById(Number(id));
    if (!record) {
      return res.status(404).json({ error: '服务记录不存在' });
    }
    res.json(record);
  } catch (error) {
    res.status(500).json({ error: '获取服务记录失败' });
  }
}

export async function completeService(req: Request, res: Response) {
  try {
    const { appointment_id, shampoo_used, pet_behavior, remark } = req.body;
    
    if (!appointment_id) {
      return res.status(400).json({ error: '预约ID不能为空' });
    }
    
    const result = serviceRecordService.completeService({
      appointment_id: Number(appointment_id),
      shampoo_used: shampoo_used || null,
      pet_behavior: pet_behavior || null,
      remark: remark || null
    });
    
    if (!result.success) {
      return res.status(400).json({ error: result.error });
    }
    
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: '完成服务失败' });
  }
}

export async function createServiceRecord(req: Request, res: Response) {
  try {
    const { member_id, service_item_id, shampoo_used, pet_behavior, remark } = req.body;
    
    if (!member_id || !service_item_id) {
      return res.status(400).json({ error: '会员ID和服务项目ID不能为空' });
    }
    
    const result = serviceRecordService.createServiceRecordWithoutAppointment({
      member_id: Number(member_id),
      service_item_id: Number(service_item_id),
      shampoo_used: shampoo_used || null,
      pet_behavior: pet_behavior || null,
      remark: remark || null
    });
    
    if (!result.success) {
      return res.status(400).json({ error: result.error });
    }
    
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: '创建服务记录失败' });
  }
}
