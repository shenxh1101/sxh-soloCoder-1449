import { useState, useEffect } from 'react';
import { UserPlus, AlertCircle, Check } from 'lucide-react';
import { appointmentApi, memberApi, serviceItemApi } from '@/api';
import { useAppStore } from '@/store';
import { useMembers, useServiceItems, useAppData } from '@/hooks/useAppData';
import type { Appointment, Member, ServiceItem, CreateAppointmentData } from '@/types';
import { addMinutes, formatCurrency } from '@/utils';
import Modal from '@/components/Modal';

interface Props {
  editingAppointment: Appointment | null;
  selectedDate: string;
  onSuccess: () => void;
  onCancel: () => void;
}

export default function CreateAppointmentModal({
  editingAppointment,
  selectedDate,
  onSuccess,
  onCancel,
}: Props) {
  const [formData, setFormData] = useState({
    member_id: '',
    service_item_id: '',
    appointment_date: selectedDate,
    start_time: '10:00',
    end_time: '11:00',
    remark: '',
  });
  const [conflict, setConflict] = useState<any>(null);
  const [checkingConflict, setCheckingConflict] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showNewMemberModal, setShowNewMemberModal] = useState(false);
  const [newMember, setNewMember] = useState({
    name: '',
    phone: '',
    pet_name: '',
    pet_breed: '',
    pet_gender: '',
  });
  const [creatingMember, setCreatingMember] = useState(false);

  const { addToast } = useAppStore();
  const members = useMembers();
  const serviceItems = useServiceItems();
  const { refreshMembers, refreshServiceItems } = useAppData();

  useEffect(() => {
    if (editingAppointment) {
      setFormData({
        member_id: String(editingAppointment.member_id),
        service_item_id: String(editingAppointment.service_item_id),
        appointment_date: editingAppointment.appointment_date,
        start_time: editingAppointment.start_time,
        end_time: editingAppointment.end_time,
        remark: editingAppointment.remark || '',
      });
    } else {
      setFormData({
        member_id: '',
        service_item_id: '',
        appointment_date: selectedDate,
        start_time: '10:00',
        end_time: '11:00',
        remark: '',
      });
    }
    setConflict(null);
  }, [editingAppointment, selectedDate]);

  useEffect(() => {
    if (formData.service_item_id) {
      const service = serviceItems.find(s => s.id === Number(formData.service_item_id));
      if (service) {
        setFormData(prev => ({
          ...prev,
          end_time: addMinutes(prev.start_time, service.duration),
        }));
      }
    }
  }, [formData.service_item_id, formData.start_time, serviceItems]);

  useEffect(() => {
    const checkConflict = async () => {
      if (!formData.appointment_date || !formData.start_time || !formData.end_time) return;
      
      setCheckingConflict(true);
      try {
        const result = await appointmentApi.checkConflict({
          date: formData.appointment_date,
          startTime: formData.start_time,
          endTime: formData.end_time,
          excludeId: editingAppointment?.id,
        });
        setConflict(result.hasConflict ? result.conflictingAppointment : null);
      } finally {
        setCheckingConflict(false);
      }
    };

    const timer = setTimeout(checkConflict, 300);
    return () => clearTimeout(timer);
  }, [formData.appointment_date, formData.start_time, formData.end_time, editingAppointment?.id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.member_id || !formData.service_item_id) {
      addToast('error', '请选择会员和服务项目');
      return;
    }

    if (conflict) {
      addToast('error', '该时间段已有预约，请选择其他时间');
      return;
    }

    setSubmitting(true);
    try {
      const data: CreateAppointmentData = {
        member_id: Number(formData.member_id),
        service_item_id: Number(formData.service_item_id),
        appointment_date: formData.appointment_date,
        start_time: formData.start_time,
        end_time: formData.end_time,
        remark: formData.remark || undefined,
      };

      if (editingAppointment) {
        await appointmentApi.update(editingAppointment.id, data);
        addToast('success', '预约已更新');
      } else {
        await appointmentApi.create(data);
        addToast('success', '预约创建成功');
      }
      onSuccess();
    } catch (error: any) {
      addToast('error', error.response?.data?.error || '操作失败');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateMember = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newMember.name || !newMember.phone) {
      addToast('error', '请填写姓名和电话');
      return;
    }

    setCreatingMember(true);
    try {
      const result = await memberApi.create(newMember);
      setFormData(prev => ({ ...prev, member_id: String(result.id) }));
      await refreshMembers();
      addToast('success', '会员创建成功');
      setShowNewMemberModal(false);
      setNewMember({ name: '', phone: '', pet_name: '', pet_breed: '', pet_gender: '' });
    } catch (error: any) {
      addToast('error', error.response?.data?.error || '创建会员失败');
    } finally {
      setCreatingMember(false);
    }
  };

  const selectedMember = members.find(m => m.id === Number(formData.member_id));
  const selectedService = serviceItems.find(s => s.id === Number(formData.service_item_id));

  return (
    <div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">选择会员 *</label>
            <div className="flex gap-2">
              <select
                className="select flex-1"
                value={formData.member_id}
                onChange={(e) => setFormData(prev => ({ ...prev, member_id: e.target.value }))}
              >
                <option value="">请选择会员</option>
                {members.map(member => (
                  <option key={member.id} value={member.id}>
                    {member.name} {member.pet_name ? `(${member.pet_name})` : ''} - {member.phone}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setShowNewMemberModal(true)}
                className="btn-secondary flex items-center gap-1 px-3"
                title="新增会员"
              >
                <UserPlus className="w-4 h-4" />
              </button>
            </div>
            {selectedMember && (
              <div className="mt-2 p-3 bg-zinc-50 rounded-lg text-sm">
                <p className="font-medium">{selectedMember.name}</p>
                <p className="text-zinc-500">
                  {selectedMember.pet_breed || '未填写品种'} · 余额: {formatCurrency(selectedMember.balance)}
                </p>
                {selectedMember.remark && (
                  <p className="text-primary-600 mt-1">备注: {selectedMember.remark}</p>
                )}
              </div>
            )}
          </div>

          <div>
            <label className="label">选择服务项目 *</label>
            <select
              className="select"
              value={formData.service_item_id}
              onChange={(e) => setFormData(prev => ({ ...prev, service_item_id: e.target.value }))}
            >
              <option value="">请选择服务项目</option>
              {serviceItems.map(item => (
                <option key={item.id} value={item.id}>
                  {item.name} - {formatCurrency(item.price)} ({item.duration}分钟)
                </option>
              ))}
            </select>
            {selectedService && selectedService.description && (
              <p className="mt-2 text-sm text-zinc-500">{selectedService.description}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="label">预约日期 *</label>
            <input
              type="date"
              className="input"
              value={formData.appointment_date}
              onChange={(e) => setFormData(prev => ({ ...prev, appointment_date: e.target.value }))}
            />
          </div>
          <div>
            <label className="label">开始时间 *</label>
            <input
              type="time"
              className="input"
              value={formData.start_time}
              onChange={(e) => setFormData(prev => ({ ...prev, start_time: e.target.value }))}
            />
          </div>
          <div>
            <label className="label">结束时间 *</label>
            <input
              type="time"
              className="input"
              value={formData.end_time}
              onChange={(e) => setFormData(prev => ({ ...prev, end_time: e.target.value }))}
            />
          </div>
        </div>

        {checkingConflict && (
          <div className="flex items-center gap-2 text-sm text-zinc-500">
            <div className="animate-spin w-4 h-4 border-2 border-primary-500 border-t-transparent rounded-full" />
            正在检查时间冲突...
          </div>
        )}

        {conflict && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-red-800">该时间段已有预约</p>
              <p className="text-sm text-red-600 mt-1">
                {(conflict as any).member_name} - {(conflict as any).service_name}
                （{conflict.start_time} - {conflict.end_time}）
              </p>
            </div>
          </div>
        )}

        {!conflict && !checkingConflict && formData.start_time && formData.end_time && (
          <div className="p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-3">
            <Check className="w-5 h-5 text-green-500" />
            <p className="text-sm text-green-700">该时间段可用</p>
          </div>
        )}

        <div>
          <label className="label">备注</label>
          <textarea
            className="input"
            rows={3}
            placeholder="填写特殊要求或注意事项..."
            value={formData.remark}
            onChange={(e) => setFormData(prev => ({ ...prev, remark: e.target.value }))}
          />
        </div>

        <div className="flex gap-3 justify-end pt-4 border-t border-zinc-100">
          <button type="button" onClick={onCancel} className="btn-secondary">
            取消
          </button>
          <button
            type="submit"
            className="btn-primary"
            disabled={submitting || !!conflict}
          >
            {submitting ? '保存中...' : editingAppointment ? '更新预约' : '创建预约'}
          </button>
        </div>
      </form>

      <Modal
        isOpen={showNewMemberModal}
        onClose={() => setShowNewMemberModal(false)}
        title="新增会员"
        size="md"
      >
        <form onSubmit={handleCreateMember} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">客户姓名 *</label>
              <input
                type="text"
                className="input"
                placeholder="请输入姓名"
                value={newMember.name}
                onChange={(e) => setNewMember(prev => ({ ...prev, name: e.target.value }))}
              />
            </div>
            <div>
              <label className="label">联系电话 *</label>
              <input
                type="tel"
                className="input"
                placeholder="请输入手机号"
                value={newMember.phone}
                onChange={(e) => setNewMember(prev => ({ ...prev, phone: e.target.value }))}
              />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="label">宠物名称</label>
              <input
                type="text"
                className="input"
                placeholder="宠物名字"
                value={newMember.pet_name}
                onChange={(e) => setNewMember(prev => ({ ...prev, pet_name: e.target.value }))}
              />
            </div>
            <div>
              <label className="label">宠物品种</label>
              <input
                type="text"
                className="input"
                placeholder="如: 金毛、比熊"
                value={newMember.pet_breed}
                onChange={(e) => setNewMember(prev => ({ ...prev, pet_breed: e.target.value }))}
              />
            </div>
            <div>
              <label className="label">性别</label>
              <select
                className="select"
                value={newMember.pet_gender}
                onChange={(e) => setNewMember(prev => ({ ...prev, pet_gender: e.target.value }))}
              >
                <option value="">请选择</option>
                <option value="公">公</option>
                <option value="母">母</option>
              </select>
            </div>
          </div>
          <div className="flex gap-3 justify-end pt-4 border-t border-zinc-100">
            <button
              type="button"
              onClick={() => setShowNewMemberModal(false)}
              className="btn-secondary"
            >
              取消
            </button>
            <button type="submit" className="btn-primary" disabled={creatingMember}>
              {creatingMember ? '创建中...' : '创建会员'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
