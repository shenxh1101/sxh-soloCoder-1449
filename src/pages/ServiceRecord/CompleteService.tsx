import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Check, Droplets, Cat, StickyNote, Wallet } from 'lucide-react';
import { appointmentApi, serviceRecordApi } from '@/api';
import { useAppStore } from '@/store';
import { useMembers, useServiceItems, useAppData } from '@/hooks/useAppData';
import type { Appointment } from '@/types';
import { formatCurrency, formatDate, formatTime } from '@/utils';
import Modal from '@/components/Modal';

const petBehaviorOptions = [
  { value: '乖巧', label: '乖巧' },
  { value: '有点闹', label: '有点闹' },
  { value: '很闹脾气', label: '很闹脾气' },
  { value: '其他', label: '其他' },
];

export default function CompleteService() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToast } = useAppStore();
  const members = useMembers();
  const serviceItems = useServiceItems();
  const { refreshMembers } = useAppData();

  const [appointment, setAppointment] = useState<Appointment | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [newBalance, setNewBalance] = useState<number | null>(null);
  const [form, setForm] = useState({
    shampoo_used: '',
    pet_behavior: '',
    remark: '',
  });

  useEffect(() => {
    if (!id) return;
    const loadAppointment = async () => {
      try {
        const data = await appointmentApi.getById(Number(id));
        setAppointment(data);
      } catch {
        addToast('error', '加载预约信息失败');
      } finally {
        setLoading(false);
      }
    };
    loadAppointment();
  }, [id, addToast]);

  const member = members.find((m) => m.id === appointment?.member_id);
  const serviceItem = serviceItems.find((s) => s.id === appointment?.service_item_id);
  const currentBalance = member?.balance || 0;
  const price = serviceItem?.price || 0;

  const handleSubmit = async () => {
    if (!appointment) return;
    setSubmitting(true);
    try {
      const result = await serviceRecordApi.complete({
        appointment_id: appointment.id,
        shampoo_used: form.shampoo_used || undefined,
        pet_behavior: form.pet_behavior || undefined,
        remark: form.remark || undefined,
      });
      if (result.success) {
        setNewBalance(result.newBalance ?? null);
        setShowConfirm(false);
        setShowSuccess(true);
        refreshMembers();
      } else {
        addToast('error', result.error || '提交失败');
      }
    } catch {
      addToast('error', '提交失败');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmComplete = () => {
    if (currentBalance < price) {
      addToast('error', '余额不足，请先充值');
      return;
    }
    setShowConfirm(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!appointment || !member || !serviceItem) {
    return (
      <div className="text-center py-20">
        <p className="text-zinc-500">预约信息不存在</p>
        <Link to="/appointments" className="mt-4 inline-block text-primary-500 hover:text-primary-600">
          返回预约列表
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="flex items-center gap-4">
        <Link to="/appointments" className="p-2 hover:bg-zinc-100 rounded-lg transition-colors">
          <ArrowLeft className="w-5 h-5 text-zinc-600" />
        </Link>
        <div>
          <h2 className="text-3xl font-bold font-display text-zinc-900">完成服务</h2>
          <p className="text-zinc-500 mt-1">确认服务完成并扣款</p>
        </div>
      </div>

      <div className="card p-6 space-y-6">
        <div className="bg-zinc-50 rounded-xl p-5 space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-zinc-600">会员</span>
            <span className="font-semibold text-zinc-900">{member.name}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-zinc-600">宠物</span>
            <span className="font-semibold text-zinc-900">{member.pet_name || '-'}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-zinc-600">服务项目</span>
            <span className="font-semibold text-zinc-900">{serviceItem.name}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-zinc-600">预约时间</span>
            <span className="font-semibold text-zinc-900">
              {formatDate(appointment.appointment_date)} {formatTime(appointment.start_time)}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-zinc-600">服务价格</span>
            <span className="font-semibold text-primary-600">{formatCurrency(price)}</span>
          </div>
          <div className="border-t border-zinc-200 pt-3 flex justify-between items-center">
            <div className="flex items-center gap-2 text-zinc-600">
              <Wallet className="w-4 h-4" />
              <span>当前余额</span>
            </div>
            <span className={`text-lg font-bold ${currentBalance >= price ? 'text-green-600' : 'text-red-500'}`}>
              {formatCurrency(currentBalance)}
              {currentBalance < price && <span className="text-sm ml-2">(余额不足)</span>}
            </span>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-zinc-700 mb-2">
              <Droplets className="w-4 h-4 text-zinc-400" />
              使用的沐浴露
            </label>
            <input
              type="text"
              value={form.shampoo_used}
              onChange={(e) => setForm({ ...form, shampoo_used: e.target.value })}
              placeholder="请输入使用的沐浴露品牌/类型"
              className="input"
            />
          </div>

          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-zinc-700 mb-2">
              <Cat className="w-4 h-4 text-zinc-400" />
              宠物状态
            </label>
            <select
              value={form.pet_behavior}
              onChange={(e) => setForm({ ...form, pet_behavior: e.target.value })}
              className="input"
            >
              <option value="">请选择宠物状态</option>
              {petBehaviorOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-zinc-700 mb-2">
              <StickyNote className="w-4 h-4 text-zinc-400" />
              备注
            </label>
            <textarea
              value={form.remark}
              onChange={(e) => setForm({ ...form, remark: e.target.value })}
              placeholder="请输入备注信息（选填）"
              rows={3}
              className="input resize-none"
            />
          </div>
        </div>

        <button
          onClick={handleConfirmComplete}
          disabled={currentBalance < price || submitting}
          className="btn-success w-full disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Check className="w-5 h-5 mr-2" />
          确认扣款
        </button>
      </div>

      <Modal isOpen={showConfirm} onClose={() => setShowConfirm(false)} title="确认扣款" size="sm">
        <div className="space-y-3 mb-6">
          <p className="text-zinc-600">
            确定要完成服务并从 <span className="font-semibold">{member.name}</span> 的账户中扣除{' '}
            <span className="font-semibold text-red-500">{formatCurrency(price)}</span> 吗？
          </p>
          <div className="bg-amber-50 rounded-lg p-3">
            <p className="text-sm text-amber-700">
              当前余额：<span className="font-semibold">{formatCurrency(currentBalance)}</span>
            </p>
            <p className="text-sm text-amber-700">
              扣款后余额：<span className="font-semibold">{formatCurrency(currentBalance - price)}</span>
            </p>
          </div>
        </div>
        <div className="flex gap-3 justify-end">
          <button onClick={() => setShowConfirm(false)} className="btn-secondary">取消</button>
          <button onClick={handleSubmit} disabled={submitting} className="btn-success">
            {submitting ? '提交中...' : '确认完成'}
          </button>
        </div>
      </Modal>

      <Modal isOpen={showSuccess} onClose={() => setShowSuccess(false)} title="服务完成" size="sm">
        <div className="text-center py-4">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Check className="w-8 h-8 text-green-600" />
          </div>
          <h3 className="text-xl font-semibold text-zinc-900 mb-2">服务已完成</h3>
          <p className="text-zinc-600 mb-4">扣款成功</p>
          <div className="bg-green-50 rounded-lg p-4 mb-6">
            <p className="text-green-700">
              新余额：<span className="text-2xl font-bold">{formatCurrency(newBalance ?? 0)}</span>
            </p>
          </div>
          <button
            onClick={() => navigate('/service-records')}
            className="btn-primary w-full"
          >
            查看服务记录
          </button>
        </div>
      </Modal>
    </div>
  );
}
