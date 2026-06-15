import type { Request, Response } from 'express';
import * as rechargeService from '../services/rechargeService';

export async function getRechargeRules(req: Request, res: Response) {
  try {
    const { activeOnly } = req.query;
    const rules = rechargeService.getRechargeRules(activeOnly !== 'false');
    res.json(rules);
  } catch (error) {
    res.status(500).json({ error: '获取充值规则失败' });
  }
}

export async function createRechargeRule(req: Request, res: Response) {
  try {
    const { recharge_amount, bonus_amount, is_active } = req.body;
    
    if (!recharge_amount || !bonus_amount) {
      return res.status(400).json({ error: '充值金额和赠送金额不能为空' });
    }
    
    const id = rechargeService.createRechargeRule({
      recharge_amount: Number(recharge_amount),
      bonus_amount: Number(bonus_amount),
      is_active: is_active ?? 1
    });
    
    res.json({ success: true, id });
  } catch (error) {
    res.status(500).json({ error: '创建充值规则失败' });
  }
}

export async function updateRechargeRule(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const success = rechargeService.updateRechargeRule(Number(id), req.body);
    
    if (!success) {
      return res.status(404).json({ error: '充值规则不存在或更新失败' });
    }
    
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: '更新充值规则失败' });
  }
}

export async function deleteRechargeRule(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const success = rechargeService.deleteRechargeRule(Number(id));
    
    if (!success) {
      return res.status(404).json({ error: '充值规则不存在' });
    }
    
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: '删除充值规则失败' });
  }
}

export async function rechargeMember(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const { amount } = req.body;
    
    if (!amount || amount <= 0) {
      return res.status(400).json({ error: '请输入有效的充值金额' });
    }
    
    const result = rechargeService.rechargeMember(Number(id), Number(amount));
    
    if (!result.success) {
      return res.status(400).json({ error: result.error });
    }
    
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: '充值失败' });
  }
}

export async function calculateBonus(req: Request, res: Response) {
  try {
    const { amount } = req.query;
    
    if (!amount) {
      return res.status(400).json({ error: '请输入金额' });
    }
    
    const result = rechargeService.calculateBonus(Number(amount));
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: '计算赠送金额失败' });
  }
}

export async function getRechargeLogs(req: Request, res: Response) {
  try {
    const { memberId } = req.query;
    const logs = rechargeService.getRechargeLogs(
      memberId ? Number(memberId) : undefined
    );
    res.json(logs);
  } catch (error) {
    res.status(500).json({ error: '获取充值记录失败' });
  }
}
