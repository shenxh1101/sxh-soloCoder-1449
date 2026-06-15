import { useState, useEffect, useCallback } from 'react';
import { ClipboardList, Calendar as CalendarIcon, User, Cat } from 'lucide-react';
import { serviceRecordApi } from '@/api';
import { useAppStore } from '@/store';
import { useMembers, useServiceItems } from '@/hooks/useAppData';
import type { ServiceRecord } from '@/types';
import { formatCurrency, formatDate, getTodayDateString } from '@/utils';

export default function ServiceRecordList() {
  const [records, setRecords] = useState<ServiceRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [memberId, setMemberId] = useState<number | ''>('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const { addToast } = useAppStore();
  const members = useMembers();
  const serviceItems = useServiceItems();

  const loadRecords = useCallback(async () => {
    setLoading(true);
    try {
      const params: { memberId?: number; startDate?: string; endDate?: string } = {};
      if (memberId) params.memberId = memberId as number;
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;
      const data = await serviceRecordApi.getAll(params);
      setRecords(data.sort((a, b) => new Date(b.service_date).getTime() - new Date(a.service_date).getTime()));
    } catch {
      addToast('error', '加载服务记录失败');
    } finally {
      setLoading(false);
    }
  }, [memberId, startDate, endDate, addToast]);

  useEffect(() => { loadRecords(); }, [loadRecords]);

  const getMemberName = (id: number) => members.find((m) => m.id === id)?.name || '未知';
  const getPetName = (id: number) => members.find((m) => m.id === id)?.pet_name || '-';
  const getServiceName = (id: number) => serviceItems.find((s) => s.id === id)?.name || '未知';

  const handleReset = () => {
    setMemberId('');
    setStartDate('');
    setEndDate('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold font-display text-zinc-900">服务记录</h2>
        <p className="text-zinc-500 mt-1">查看历史服务记录</p>
      </div>

      <div className="card p-6">
        <div className="flex flex-wrap gap-4 items-end mb-6">
          <div className="flex-1 min-w-48">
            <label className="block text-sm font-medium text-zinc-700 mb-2">会员筛选</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
              <select
                value={memberId}
                onChange={(e) => setMemberId(e.target.value ? Number(e.target.value) : '')}
                className="input pl-10"
              >
                <option value="">全部会员</option>
                {members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
            </div>
          </div>
          <div className="flex-1 min-w-40">
            <label className="block text-sm font-medium text-zinc-700 mb-2">开始日期</label>
            <div className="relative">
              <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                max={endDate || getTodayDateString()}
                className="input pl-10"
              />
            </div>
          </div>
          <div className="flex-1 min-w-40">
            <label className="block text-sm font-medium text-zinc-700 mb-2">结束日期</label>
            <div className="relative">
              <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                min={startDate}
                max={getTodayDateString()}
                className="input pl-10"
              />
            </div>
          </div>
          <button onClick={handleReset} className="btn-secondary">重置</button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full" />
          </div>
        ) : records.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-zinc-200">
                  <th className="text-left py-3 px-4 text-sm font-medium text-zinc-600">日期</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-zinc-600">会员</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-zinc-600">宠物</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-zinc-600">服务项目</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-zinc-600">收费金额</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-zinc-600">沐浴露</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-zinc-600">宠物状态</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-zinc-600">备注</th>
                </tr>
              </thead>
              <tbody>
                {records.map((record) => (
                  <tr key={record.id} className="border-b border-zinc-100 hover:bg-zinc-50">
                    <td className="py-4 px-4 text-sm text-zinc-600">{formatDate(record.service_date)}</td>
                    <td className="py-4 px-4 font-medium text-zinc-900">{getMemberName(record.member_id)}</td>
                    <td className="py-4 px-4 text-zinc-600">
                      <div className="flex items-center gap-1.5">
                        <Cat className="w-4 h-4 text-zinc-400" />
                        {getPetName(record.member_id)}
                      </div>
                    </td>
                    <td className="py-4 px-4 text-zinc-700">{getServiceName(record.service_item_id)}</td>
                    <td className="py-4 px-4 font-semibold text-primary-600">{formatCurrency(record.amount_charged)}</td>
                    <td className="py-4 px-4 text-zinc-600">{record.shampoo_used || '-'}</td>
                    <td className="py-4 px-4 text-zinc-600">{record.pet_behavior || '-'}</td>
                    <td className="py-4 px-4 text-zinc-500 text-sm max-w-xs truncate">{record.remark || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-16">
            <ClipboardList className="w-16 h-16 text-zinc-200 mx-auto mb-4" />
            <p className="text-zinc-500">暂无服务记录</p>
          </div>
        )}
      </div>
    </div>
  );
}
