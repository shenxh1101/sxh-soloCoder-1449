import { useEffect, useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
} from 'recharts';
import { BarChart3, TrendingUp, DollarSign, Calendar, Award } from 'lucide-react';
import { reportApi } from '@/api';
import type { MonthlyReportItem, ServiceRankingItem } from '@/types';
import { formatCurrency, getMonthString } from '@/utils';

export default function Reports() {
  const [month, setMonth] = useState(getMonthString());
  const [monthlyReport, setMonthlyReport] = useState<MonthlyReportItem[]>([]);
  const [serviceRanking, setServiceRanking] = useState<ServiceRankingItem[]>([]);
  const [monthlyTrend, setMonthlyTrend] = useState<{ month: string; revenue: number; count: number }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [report, ranking, trend] = await Promise.all([
          reportApi.getMonthlyReport(month),
          reportApi.getServiceRanking(month),
          reportApi.getMonthlyTrend(6),
        ]);
        setMonthlyReport(report);
        setServiceRanking(ranking);
        setMonthlyTrend(trend);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [month]);

  const { totalRevenue, totalCount, avgPrice } = useMemo(() => {
    const revenue = monthlyReport.reduce((sum, item) => sum + item.revenue, 0);
    const count = monthlyReport.reduce((sum, item) => sum + item.count, 0);
    return {
      totalRevenue: revenue,
      totalCount: count,
      avgPrice: count > 0 ? revenue / count : 0,
    };
  }, [monthlyReport]);

  const barData = useMemo(() => {
    return monthlyReport.map(item => ({
      name: item.service_name,
      收入: item.revenue,
    }));
  }, [monthlyReport]);

  const lineData = useMemo(() => {
    return monthlyTrend.map(item => ({
      name: item.month.slice(5) + '月',
      收入: item.revenue,
      服务次数: item.count,
    }));
  }, [monthlyTrend]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold font-display text-zinc-900">报表统计</h2>
          <p className="text-zinc-500 mt-1">查看月度经营数据和服务项目分析</p>
        </div>
        <div className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-zinc-400" />
          <input
            type="month"
            value={month}
            onChange={e => setMonth(e.target.value)}
            className="input max-w-40"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-zinc-500">本月总收入</p>
              <p className="text-3xl font-bold font-display text-zinc-900 mt-2">
                {formatCurrency(totalRevenue)}
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center text-white">
              <DollarSign className="w-6 h-6" />
            </div>
          </div>
        </div>
        <div className="card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-zinc-500">服务次数</p>
              <p className="text-3xl font-bold font-display text-zinc-900 mt-2">
                {totalCount} 次
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white">
              <BarChart3 className="w-6 h-6" />
            </div>
          </div>
        </div>
        <div className="card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-zinc-500">平均客单价</p>
              <p className="text-3xl font-bold font-display text-zinc-900 mt-2">
                {formatCurrency(avgPrice)}
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-400 to-violet-600 flex items-center justify-center text-white">
              <TrendingUp className="w-6 h-6" />
            </div>
          </div>
        </div>
      </div>

      <div className="card p-6">
        <h3 className="text-lg font-semibold font-display text-zinc-900 mb-6">服务项目收入</h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="name" tick={{ fill: '#6b7280' }} />
              <YAxis tick={{ fill: '#6b7280' }} />
              <Tooltip
                formatter={(value: number) => formatCurrency(value)}
                contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
              />
              <Legend />
              <Bar dataKey="收入" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card p-6">
        <div className="flex items-center gap-2 mb-6">
          <Award className="w-5 h-5 text-amber-500" />
          <h3 className="text-lg font-semibold font-display text-zinc-900">服务项目收入排行榜</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-zinc-200">
                <th className="text-left py-3 px-4 text-sm font-medium text-zinc-500">排名</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-zinc-500">项目名称</th>
                <th className="text-right py-3 px-4 text-sm font-medium text-zinc-500">服务次数</th>
                <th className="text-right py-3 px-4 text-sm font-medium text-zinc-500">收入金额</th>
                <th className="text-right py-3 px-4 text-sm font-medium text-zinc-500">占比</th>
              </tr>
            </thead>
            <tbody>
              {serviceRanking.map((item, index) => (
                <tr key={item.service_item_id} className="border-b border-zinc-100 hover:bg-zinc-50">
                  <td className="py-3 px-4">
                    <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold ${
                      index === 0 ? 'bg-amber-100 text-amber-700' :
                      index === 1 ? 'bg-zinc-200 text-zinc-700' :
                      index === 2 ? 'bg-orange-100 text-orange-700' :
                      'bg-zinc-100 text-zinc-500'
                    }`}>
                      {index + 1}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-medium text-zinc-900">{item.service_name}</td>
                  <td className="py-3 px-4 text-right text-zinc-700">{item.count} 次</td>
                  <td className="py-3 px-4 text-right font-medium text-emerald-600">
                    {formatCurrency(item.revenue)}
                  </td>
                  <td className="py-3 px-4 text-right text-zinc-600">
                    {item.percentage.toFixed(1)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card p-6">
        <div className="flex items-center gap-2 mb-6">
          <TrendingUp className="w-5 h-5 text-primary-500" />
          <h3 className="text-lg font-semibold font-display text-zinc-900">近6个月收入趋势</h3>
        </div>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={lineData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="name" tick={{ fill: '#6b7280' }} />
              <YAxis yAxisId="left" tick={{ fill: '#6b7280' }} />
              <YAxis yAxisId="right" orientation="right" tick={{ fill: '#6b7280' }} />
              <Tooltip
                formatter={(value: number, name: string) =>
                  name === '收入' ? formatCurrency(value) : `${value} 次`
                }
                contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
              />
              <Legend />
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="收入"
                stroke="#0ea5e9"
                strokeWidth={2}
                dot={{ fill: '#0ea5e9', strokeWidth: 2 }}
                activeDot={{ r: 6 }}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="服务次数"
                stroke="#10b981"
                strokeWidth={2}
                dot={{ fill: '#10b981', strokeWidth: 2 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
