import type { Request, Response } from 'express';
import * as reportService from '../services/reportService';

export async function getDashboardData(req: Request, res: Response) {
  try {
    const data = reportService.getDashboardData();
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: '获取仪表盘数据失败' });
  }
}

export async function getMonthlyReport(req: Request, res: Response) {
  try {
    const { month } = req.query;
    const yearMonth = month as string || new Date().toISOString().slice(0, 7);
    const data = reportService.getMonthlyReport(yearMonth);
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: '获取月度报表失败' });
  }
}

export async function getServiceRanking(req: Request, res: Response) {
  try {
    const { month } = req.query;
    const data = reportService.getServiceRanking(month as string | undefined);
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: '获取服务排行失败' });
  }
}

export async function getMonthlyTrend(req: Request, res: Response) {
  try {
    const { months } = req.query;
    const data = reportService.getMonthlyTrend(months ? Number(months) : 6);
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: '获取月度趋势失败' });
  }
}
