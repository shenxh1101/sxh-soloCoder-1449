import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, User, Phone, PawPrint, Edit2, CreditCard, Calendar, Clock, Sparkles, Droplets, Info } from 'lucide-react';
import { memberApi } from '@/api';
import { useAppStore } from '@/store';
import { useAppData } from '@/hooks/useAppData';
import type { Member, ServiceRecord, RechargeLog, Appointment } from '@/types';
import { formatCurrency, formatDate, formatTime, getStatusBadge } from '@/utils';

type TabType = 'records' | 'recharge' | 'appointments';

interface MemberDetailData {
  member: Member;
  rechargeLogs: RechargeLog[];
  serviceRecords: ServiceRecord[];
  appointments: Appointment[];
}

export default function MemberDetail() {
  const { id } = useParams();
  const { addToast } = useAppStore();
  const { refreshMembers } = useAppData();
  const [data, setData] = useState<MemberDetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabType>('records');
  const [showRechargeModal, setShowRechargeModal] = useState(false);
  const [rechargeAmount, setRechargeAmount] = useState('');

  useEffect(() => {
    if (!id) return;
    loadMemberData();
  }, [id]);

  const loadMemberData = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const result = await memberApi.getById(parseInt(id));
      setData(result);
    } catch (error) {
      addToast('error', '加载会员信息失败');
    } finally {
      setLoading(false);
    }
  };

  const handleRecharge = async () => {
    if (!data?.member) return;
    const amount = parseFloat(rechargeAmount);
    if (isNaN(amount) || amount <= 0) {
      addToast('error', '请输入有效的充值金额');
      return;
    }
    try {
      const result = await memberApi.recharge(data.member.id, amount);
      if (result.success) {
        addToast('success', `充值成功！赠送 ${formatCurrency(result.bonus)}，当前余额 ${formatCurrency(result.newBalance)}`);
        setShowRechargeModal(false);
        setRechargeAmount('');
        refreshMembers();
        loadMemberData();
      } else {
        addToast('error', result.error || '充值失败');
      }
    } catch (error) {
      addToast('error', '充值失败');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center py-20">
        <Info className="w-16 h-16 text-zinc-200 mx-auto mb-4" />
        <p className="text-zinc-500">会员不存在</p>
        <Link to="/members" className="inline-block mt-4 text-primary-500 hover:text-primary-600 font-medium">
          返回会员列表
        </Link>
      </div>
    );
  }

  const { member, serviceRecords, rechargeLogs, appointments } = data;

  const tabs = [
    { key: 'records' as TabType, label: '消费记录', count: serviceRecords.length },
    { key: 'recharge' as TabType, label: '充值记录', count: rechargeLogs.length },
    { key: 'appointments' as TabType, label: '预约历史', count: appointments.length },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to="/members" className="p-2 hover:bg-zinc-100 rounded-lg transition-colors">
            <ArrowLeft className="w-5 h-5 text-zinc-600" />
          </Link>
          <div>
            <h2 className="text-3xl font-bold font-display text-zinc-900">会员详情</h2>
            <p className="text-zinc-500 mt-1">查看和管理会员信息</p>
          </div>
        </div>
        <div className="flex gap-3">
          <button onClick={() => setShowRechargeModal(true)} className="btn-success flex items-center gap-2">
            <CreditCard className="w-4 h-4" />
            充值
          </button>
          <button className="btn-secondary flex items-center gap-2">
            <Edit2 className="w-4 h-4" />
            编辑
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card p-6">
          <div className="text-center mb-6">
            <div className="w-24 h-24 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <User className="w-12 h-12 text-white" />
            </div>
            <h3 className="text-xl font-bold text-zinc-900">{member.name}</h3>
            <p className="text-zinc-500 flex items-center justify-center gap-1 mt-1">
              <Phone className="w-4 h-4" />
              {member.phone}
            </p>
          </div>

          <div className="space-y-4">
            <div className="p-4 bg-zinc-50 rounded-xl">
              <p className="text-sm text-zinc-500 mb-1">账户余额</p>
              <p className={`text-2xl font-bold ${member.balance > 0 ? 'text-green-600' : 'text-red-600'}`}>
                {formatCurrency(member.balance)}
              </p>
            </div>

            <div className="p-4 bg-zinc-50 rounded-xl">
              <p className="text-sm text-zinc-500 mb-2 flex items-center gap-1">
                <PawPrint className="w-4 h-4" />
                宠物信息
              </p>
              <div className="space-y-1">
                <p className="text-zinc-900 font-medium">{member.pet_name || '未填写'}</p>
                <p className="text-sm text-zinc-500">
                  {member.pet_breed || '品种未填写'}
                  {member.pet_gender && ` · ${member.pet_gender}`}
                </p>
              </div>
            </div>

            {member.remark && (
              <div className="p-4 bg-zinc-50 rounded-xl">
                <p className="text-sm text-zinc-500 mb-1">备注</p>
                <p className="text-zinc-700">{member.remark}</p>
              </div>
            )}

            <div className="text-xs text-zinc-400">
              <p>注册时间：{formatDate(member.created_at)}</p>
              {member.last_visit_date && (
                <p className="mt-1">上次到店：{formatDate(member.last_visit_date)}</p>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 card p-6">
          <div className="flex border-b border-zinc-200 mb-6">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`px-6 py-3 font-medium transition-colors relative ${
                  activeTab === tab.key
                    ? 'text-primary-600'
                    : 'text-zinc-500 hover:text-zinc-700'
                }`}
              >
                {tab.label}
                <span className={`ml-2 px-2 py-0.5 text-xs rounded-full ${
                  activeTab === tab.key ? 'bg-primary-100 text-primary-600' : 'bg-zinc-100 text-zinc-500'
                }`}>
                  {tab.count}
                </span>
                {activeTab === tab.key && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-500" />
                )}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {activeTab === 'records' && serviceRecords.length > 0 && serviceRecords.map((record) => (
              <div key={record.id} className="p-4 bg-zinc-50 rounded-xl">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <Sparkles className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-zinc-900">
                        {(record as any).service_item_name || '服务项目'}
                      </p>
                      <p className="text-sm text-zinc-500 flex items-center gap-2">
                        <Calendar className="w-3 h-3" />
                        {formatDate(record.service_date)}
                      </p>
                    </div>
                  </div>
                  <p className="font-semibold text-zinc-900">-{formatCurrency(record.amount_charged)}</p>
                </div>
                {(record.shampoo_used || record.pet_behavior) && (
                  <div className="mt-3 pt-3 border-t border-zinc-200 text-sm text-zinc-500 space-y-1">
                    {record.shampoo_used && (
                      <p className="flex items-center gap-1">
                        <Droplets className="w-3 h-3" />
                        沐浴露：{record.shampoo_used}
                      </p>
                    )}
                    {record.pet_behavior && (
                      <p className="flex items-center gap-1">
                        <PawPrint className="w-3 h-3" />
                        宠物状态：{record.pet_behavior}
                      </p>
                    )}
                  </div>
                )}
              </div>
            ))}

            {activeTab === 'recharge' && rechargeLogs.length > 0 && rechargeLogs.map((log) => (
              <div key={log.id} className="p-4 bg-zinc-50 rounded-xl">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                      <CreditCard className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <p className="font-medium text-zinc-900">会员充值</p>
                      <p className="text-sm text-zinc-500 flex items-center gap-2">
                        <Calendar className="w-3 h-3" />
                        {formatDate(log.created_at)}
                        {log.bonus_amount > 0 && (
                          <span className="text-orange-500">+赠送 {formatCurrency(log.bonus_amount)}</span>
                        )}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-green-600">+{formatCurrency(log.recharge_amount)}</p>
                    <p className="text-sm text-zinc-500">余额：{formatCurrency(log.balance_after)}</p>
                  </div>
                </div>
              </div>
            ))}

            {activeTab === 'appointments' && appointments.length > 0 && appointments.map((apt) => {
              const status = getStatusBadge(apt.status);
              return (
                <div key={apt.id} className="p-4 bg-zinc-50 rounded-xl">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                        <Calendar className="w-5 h-5 text-orange-600" />
                      </div>
                      <div>
                        <p className="font-medium text-zinc-900">
                          {(apt as any).service_item_name || '预约服务'}
                        </p>
                        <p className="text-sm text-zinc-500 flex items-center gap-2">
                          <Clock className="w-3 h-3" />
                          {formatDate(apt.appointment_date)} {formatTime(apt.start_time)}
                        </p>
                      </div>
                    </div>
                    <span className={`badge ${status.className}`}>{status.label}</span>
                  </div>
                </div>
              );
            })}

            {((activeTab === 'records' && serviceRecords.length === 0) ||
              (activeTab === 'recharge' && rechargeLogs.length === 0) ||
              (activeTab === 'appointments' && appointments.length === 0)) && (
              <div className="text-center py-12">
                <Info className="w-12 h-12 text-zinc-200 mx-auto mb-3" />
                <p className="text-zinc-500">
                  {activeTab === 'records' && '暂无消费记录'}
                  {activeTab === 'recharge' && '暂无充值记录'}
                  {activeTab === 'appointments' && '暂无预约历史'}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {showRechargeModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowRechargeModal(false)}>
          <div className="bg-white rounded-2xl p-6 w-full max-w-md" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-xl font-bold text-zinc-900 mb-4">会员充值</h3>
            <p className="text-zinc-600 mb-4">为 <span className="font-medium text-primary-600">{member.name}</span> 充值</p>
            <p className="text-sm text-zinc-500 mb-4">当前余额：{formatCurrency(member.balance)}</p>
            <input
              type="number"
              placeholder="请输入充值金额"
              value={rechargeAmount}
              onChange={(e) => setRechargeAmount(e.target.value)}
              className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent mb-4"
            />
            <div className="flex gap-3">
              <button onClick={() => setShowRechargeModal(false)} className="flex-1 btn-secondary">
                取消
              </button>
              <button onClick={handleRecharge} className="flex-1 btn-primary">
                确认充值
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
