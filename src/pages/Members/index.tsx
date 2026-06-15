import { useState, useCallback, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Plus, User, Phone, PawPrint, Wallet, Calendar, Eye, CreditCard, Users } from 'lucide-react';
import { memberApi } from '@/api';
import { useAppStore } from '@/store';
import { useAppData } from '@/hooks/useAppData';
import type { Member } from '@/types';
import { formatCurrency, formatDate } from '@/utils';

export default function Members() {
  const [search, setSearch] = useState('');
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [showRechargeModal, setShowRechargeModal] = useState<Member | null>(null);
  const [rechargeAmount, setRechargeAmount] = useState('');
  
  const { addToast } = useAppStore();
  const { refreshMembers } = useAppData();

  const loadMembers = useCallback(async () => {
    setLoading(true);
    try {
      const data = await memberApi.getAll(search || undefined);
      setMembers(data);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadMembers();
    }, 300);
    return () => clearTimeout(timer);
  }, [search, loadMembers]);

  const handleRecharge = async () => {
    if (!showRechargeModal) return;
    const amount = parseFloat(rechargeAmount);
    if (isNaN(amount) || amount <= 0) {
      addToast('error', '请输入有效的充值金额');
      return;
    }
    try {
      const result = await memberApi.recharge(showRechargeModal.id, amount);
      if (result.success) {
        addToast('success', `充值成功！赠送 ${formatCurrency(result.bonus)}，当前余额 ${formatCurrency(result.newBalance)}`);
        setShowRechargeModal(null);
        setRechargeAmount('');
        refreshMembers();
        loadMembers();
      } else {
        addToast('error', result.error || '充值失败');
      }
    } catch (error) {
      addToast('error', '充值失败');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold font-display text-zinc-900">会员管理</h2>
          <p className="text-zinc-500 mt-1">管理会员信息和充值记录</p>
        </div>
        <Link to="/members/new" className="btn-primary flex items-center gap-2">
          <Plus className="w-5 h-5" />
          新增会员
        </Link>
      </div>

      <div className="card p-6">
        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
          <input
            type="text"
            placeholder="搜索会员姓名、电话、宠物名..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full" />
          </div>
        ) : members.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-zinc-200">
                  <th className="text-left py-3 px-4 text-sm font-medium text-zinc-500">会员信息</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-zinc-500">宠物信息</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-zinc-500">余额</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-zinc-500">上次到店</th>
                  <th className="text-right py-3 px-4 text-sm font-medium text-zinc-500">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {members.map((member) => (
                  <tr key={member.id} className="hover:bg-zinc-50 transition-colors">
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                          <User className="w-5 h-5 text-primary-600" />
                        </div>
                        <div>
                          <p className="font-medium text-zinc-900">{member.name}</p>
                          <p className="text-sm text-zinc-500 flex items-center gap-1">
                            <Phone className="w-3 h-3" />
                            {member.phone}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <PawPrint className="w-4 h-4 text-zinc-400" />
                        <div>
                          <p className="text-sm font-medium text-zinc-900">{member.pet_name || '-'}</p>
                          <p className="text-xs text-zinc-500">{member.pet_breed || '-'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <Wallet className={`w-4 h-4 ${member.balance > 0 ? 'text-green-500' : 'text-red-500'}`} />
                        <span className={`font-semibold ${member.balance > 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {formatCurrency(member.balance)}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2 text-sm text-zinc-600">
                        <Calendar className="w-4 h-4 text-zinc-400" />
                        {member.last_visit_date ? formatDate(member.last_visit_date) : '暂无记录'}
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setShowRechargeModal(member)}
                          className="p-2 hover:bg-green-50 rounded-lg transition-colors"
                          title="快捷充值"
                        >
                          <CreditCard className="w-4 h-4 text-green-600" />
                        </button>
                        <Link
                          to={`/members/${member.id}`}
                          className="p-2 hover:bg-primary-50 rounded-lg transition-colors"
                          title="查看详情"
                        >
                          <Eye className="w-4 h-4 text-primary-600" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-16">
            <Users className="w-16 h-16 text-zinc-200 mx-auto mb-4" />
            <p className="text-zinc-500">暂无会员数据</p>
            <Link
              to="/members/new"
              className="inline-block mt-4 text-primary-500 hover:text-primary-600 font-medium"
            >
              + 添加第一个会员
            </Link>
          </div>
        )}
      </div>

      {showRechargeModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowRechargeModal(null)}>
          <div className="bg-white rounded-2xl p-6 w-full max-w-md" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-xl font-bold text-zinc-900 mb-4">快捷充值</h3>
            <p className="text-zinc-600 mb-4">为 <span className="font-medium text-primary-600">{showRechargeModal.name}</span> 充值</p>
            <p className="text-sm text-zinc-500 mb-4">当前余额：{formatCurrency(showRechargeModal.balance)}</p>
            <input
              type="number"
              placeholder="请输入充值金额"
              value={rechargeAmount}
              onChange={(e) => setRechargeAmount(e.target.value)}
              className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent mb-4"
            />
            <div className="flex gap-3">
              <button
                onClick={() => setShowRechargeModal(null)}
                className="flex-1 btn-secondary"
              >
                取消
              </button>
              <button
                onClick={handleRecharge}
                className="flex-1 btn-primary"
              >
                确认充值
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
