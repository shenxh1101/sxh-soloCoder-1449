import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar as CalendarIcon,
  Plus,
  ChevronLeft,
  ChevronRight,
  Scissors,
  Bath,
  Sparkles,
  Trash2,
  Edit,
} from 'lucide-react';
import { appointmentApi } from '@/api';
import { useAppStore } from '@/store';
import { useMembers, useServiceItems, useAppData } from '@/hooks/useAppData';
import type { Appointment } from '@/types';
import { formatDate, formatTime, getStatusBadge, getTodayDateString } from '@/utils';
import Modal from '@/components/Modal';
import CreateAppointmentModal from './CreateAppointmentModal';

const weekDays = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];

export default function Appointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [selectedDate, setSelectedDate] = useState(getTodayDateString());
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState<Appointment | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<number | null>(null);
  
  const { addToast } = useAppStore();
  const members = useMembers();
  const serviceItems = useServiceItems();
  const { refreshMembers } = useAppData();

  const loadAppointments = useCallback(async () => {
    setLoading(true);
    try {
      const data = await appointmentApi.getAll({ date: selectedDate });
      setAppointments(data);
    } finally {
      setLoading(false);
    }
  }, [selectedDate]);

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  const changeDate = (days: number) => {
    const date = new Date(selectedDate);
    date.setDate(date.getDate() + days);
    setSelectedDate(date.toISOString().split('T')[0]);
  };

  const getWeekDates = () => {
    const dates: Date[] = [];
    const current = new Date(selectedDate);
    const day = current.getDay();
    const diff = current.getDate() - day + (day === 0 ? -6 : 1);
    current.setDate(diff);
    
    for (let i = 0; i < 7; i++) {
      dates.push(new Date(current));
      current.setDate(current.getDate() + 1);
    }
    return dates;
  };

  const weekDates = getWeekDates();

  const getServiceIcon = (serviceName: string) => {
    if (serviceName.includes('洗澡')) return <Bath className="w-4 h-4" />;
    if (serviceName.includes('剪') || serviceName.includes('造型')) return <Scissors className="w-4 h-4" />;
    if (serviceName.includes('SPA')) return <Sparkles className="w-4 h-4" />;
    return <Bath className="w-4 h-4" />;
  };

  const handleDelete = async (id: number) => {
    try {
      await appointmentApi.delete(id);
      addToast('success', '预约已删除');
      loadAppointments();
    } catch (error) {
      addToast('error', '删除失败');
    } finally {
      setShowDeleteConfirm(null);
    }
  };

  const handleCreateSuccess = () => {
    setShowCreateModal(false);
    setEditingAppointment(null);
    loadAppointments();
    refreshMembers();
  };

  const getMemberName = (memberId: number) => {
    const member = members.find(m => m.id === memberId);
    return member ? member.name : '未知';
  };

  const getServiceName = (serviceId: number) => {
    const service = serviceItems.find(s => s.id === serviceId);
    return service ? service.name : '未知';
  };

  const today = getTodayDateString();
  const isToday = selectedDate === today;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold font-display text-zinc-900">预约管理</h2>
          <p className="text-zinc-500 mt-1">查看和管理客户预约</p>
        </div>
        <button
          onClick={() => {
            setEditingAppointment(null);
            setShowCreateModal(true);
          }}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          新建预约
        </button>
      </div>

      <div className="card p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() => changeDate(-7)}
              className="p-2 hover:bg-zinc-100 rounded-lg transition-colors"
            >
              <ChevronLeft className="w-5 h-5 text-zinc-600" />
            </button>
            
            <div className="flex items-center gap-2">
              <CalendarIcon className="w-5 h-5 text-primary-500" />
              <span className="text-lg font-semibold text-zinc-900">
                {formatDate(selectedDate)}
                {isToday && <span className="ml-2 text-sm text-primary-500 font-normal">(今天)</span>}
              </span>
            </div>
            
            <button
              onClick={() => changeDate(7)}
              className="p-2 hover:bg-zinc-100 rounded-lg transition-colors"
            >
              <ChevronRight className="w-5 h-5 text-zinc-600" />
            </button>

            <button
              onClick={() => setSelectedDate(today)}
              className="btn-secondary text-sm"
            >
              回到今天
            </button>
          </div>

          <div className="flex gap-2">
            {['<', '>'].map((dir, i) => (
              <button
                key={dir}
                onClick={() => changeDate(dir === '<' ? -1 : 1)}
                className="p-2 hover:bg-zinc-100 rounded-lg transition-colors"
              >
                {i === 0 ? <ChevronLeft className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-7 gap-2 mb-4">
          {weekDays.map((day, i) => {
            const date = weekDates[i];
            const dateStr = date.toISOString().split('T')[0];
            const isSelected = dateStr === selectedDate;
            const isTodayDate = dateStr === today;
            
            return (
              <button
                key={day}
                onClick={() => setSelectedDate(dateStr)}
                className={`p-3 rounded-xl text-center transition-all ${
                  isSelected
                    ? 'bg-primary-500 text-white shadow-md'
                    : isTodayDate
                    ? 'bg-primary-50 text-primary-600'
                    : 'hover:bg-zinc-50'
                }`}
              >
                <p className="text-xs font-medium opacity-75">{day}</p>
                <p className="text-lg font-bold mt-1">{date.getDate()}</p>
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full" />
          </div>
        ) : appointments.length > 0 ? (
          <div className="space-y-3">
            {appointments.map((apt) => {
              const status = getStatusBadge(apt.status);
              const memberName = (apt as any).member_name || getMemberName(apt.member_id);
              const serviceName = (apt as any).service_name || getServiceName(apt.service_item_id);
              const petName = (apt as any).pet_name;
              
              return (
                <div
                  key={apt.id}
                  className="flex items-center gap-4 p-4 bg-zinc-50 rounded-xl hover:bg-zinc-100 transition-colors group"
                >
                  <div className="w-16 h-16 bg-gradient-to-br from-primary-400 to-primary-600 rounded-xl flex flex-col items-center justify-center text-white">
                    <span className="text-lg font-bold">{formatTime(apt.start_time)}</span>
                    <span className="text-xs opacity-75">{formatTime(apt.end_time)}</span>
                  </div>
                  
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center text-primary-500 shadow-sm">
                      {getServiceIcon(serviceName)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-zinc-900 truncate">
                          {memberName}
                          {petName && <span className="text-zinc-500"> · {petName}</span>}
                        </p>
                        <span className={`badge ${status.className}`}>{status.label}</span>
                      </div>
                      <p className="text-sm text-zinc-500 mt-0.5">
                        {serviceName}
                      </p>
                      {apt.remark && (
                        <p className="text-xs text-zinc-400 mt-1">备注: {apt.remark}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    {apt.status !== 'completed' && apt.status !== 'cancelled' && (
                      <Link
                        to={`/service-records/complete/${apt.id}`}
                        className="btn-success text-sm py-1.5 px-3"
                      >
                        完成服务
                      </Link>
                    )}
                    <button
                      onClick={() => {
                        setEditingAppointment(apt);
                        setShowCreateModal(true);
                      }}
                      className="p-2 hover:bg-zinc-200 rounded-lg transition-colors"
                      title="编辑"
                    >
                      <Edit className="w-4 h-4 text-zinc-500" />
                    </button>
                    <button
                      onClick={() => setShowDeleteConfirm(apt.id)}
                      className="p-2 hover:bg-red-100 rounded-lg transition-colors"
                      title="删除"
                    >
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-16">
            <CalendarIcon className="w-16 h-16 text-zinc-200 mx-auto mb-4" />
            <p className="text-zinc-500">当天暂无预约</p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="mt-4 text-primary-500 hover:text-primary-600 font-medium"
            >
              + 添加预约
            </button>
          </div>
        )}
      </div>

      <Modal
        isOpen={showCreateModal}
        onClose={() => {
          setShowCreateModal(false);
          setEditingAppointment(null);
        }}
        title={editingAppointment ? '编辑预约' : '新建预约'}
        size="lg"
      >
        <CreateAppointmentModal
          editingAppointment={editingAppointment}
          selectedDate={selectedDate}
          onSuccess={handleCreateSuccess}
          onCancel={() => {
            setShowCreateModal(false);
            setEditingAppointment(null);
          }}
        />
      </Modal>

      <Modal
        isOpen={showDeleteConfirm !== null}
        onClose={() => setShowDeleteConfirm(null)}
        title="确认删除"
        size="sm"
      >
        <p className="text-zinc-600 mb-6">确定要删除这个预约吗？此操作无法撤销。</p>
        <div className="flex gap-3 justify-end">
          <button
            onClick={() => setShowDeleteConfirm(null)}
            className="btn-secondary"
          >
            取消
          </button>
          <button
            onClick={() => showDeleteConfirm !== null && handleDelete(showDeleteConfirm)}
            className="btn-danger"
          >
            确认删除
          </button>
        </div>
      </Modal>
    </div>
  );
}
