import type { Request, Response } from 'express';
import * as memberService from '../services/memberService';

export async function getAllMembers(req: Request, res: Response) {
  try {
    const { search } = req.query;
    const members = memberService.getAllMembers(search as string | undefined);
    res.json(members);
  } catch (error) {
    res.status(500).json({ error: '获取会员列表失败' });
  }
}

export async function getMemberById(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const member = memberService.getMemberWithDetails(Number(id));
    if (!member) {
      return res.status(404).json({ error: '会员不存在' });
    }
    res.json(member);
  } catch (error) {
    res.status(500).json({ error: '获取会员详情失败' });
  }
}

export async function createMember(req: Request, res: Response) {
  try {
    const { name, phone, pet_name, pet_breed, pet_gender, balance, remark } = req.body;
    
    if (!name || !phone) {
      return res.status(400).json({ error: '姓名和电话不能为空' });
    }
    
    const id = memberService.createMember({
      name,
      phone,
      pet_name: pet_name || null,
      pet_breed: pet_breed || null,
      pet_gender: pet_gender || null,
      balance: balance || 0,
      remark: remark || null
    });
    
    res.json({ success: true, id });
  } catch (error: any) {
    if (error.message?.includes('UNIQUE constraint')) {
      return res.status(400).json({ error: '该手机号已存在' });
    }
    res.status(500).json({ error: '创建会员失败' });
  }
}

export async function updateMember(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const success = memberService.updateMember(Number(id), req.body);
    
    if (!success) {
      return res.status(404).json({ error: '会员不存在或更新失败' });
    }
    
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: '更新会员失败' });
  }
}
