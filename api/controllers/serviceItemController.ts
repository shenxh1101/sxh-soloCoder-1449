import type { Request, Response } from 'express';
import * as serviceItemService from '../services/serviceItemService';

export async function getServiceItems(req: Request, res: Response) {
  try {
    const items = serviceItemService.getServiceItems();
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: '获取服务项目失败' });
  }
}

export async function getServiceItemById(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const item = serviceItemService.getServiceItemById(Number(id));
    if (!item) {
      return res.status(404).json({ error: '服务项目不存在' });
    }
    res.json(item);
  } catch (error) {
    res.status(500).json({ error: '获取服务项目失败' });
  }
}

export async function createServiceItem(req: Request, res: Response) {
  try {
    const { name, price, duration, description } = req.body;
    
    if (!name || !price || !duration) {
      return res.status(400).json({ error: '名称、价格、时长不能为空' });
    }
    
    const id = serviceItemService.createServiceItem({
      name,
      price: Number(price),
      duration: Number(duration),
      description: description || null
    });
    
    res.json({ success: true, id });
  } catch (error) {
    res.status(500).json({ error: '创建服务项目失败' });
  }
}

export async function updateServiceItem(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const success = serviceItemService.updateServiceItem(Number(id), req.body);
    
    if (!success) {
      return res.status(404).json({ error: '服务项目不存在或更新失败' });
    }
    
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: '更新服务项目失败' });
  }
}

export async function deleteServiceItem(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const success = serviceItemService.deleteServiceItem(Number(id));
    
    if (!success) {
      return res.status(404).json({ error: '服务项目不存在' });
    }
    
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: '删除服务项目失败' });
  }
}
