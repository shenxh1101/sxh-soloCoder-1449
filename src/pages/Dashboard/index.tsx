import { useEffect, useState } from 'react';
import { Calendar, Users, DollarSign, Clock, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { reportApi } from '@/api';
import type { DashboardData } from '@/types';
import { formatCurrency, formatTime, getStatusBadge } from '@/utils';

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const dashboardData = await reportApi.getDashboard();
        setData(dashboardData);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  const statCards = [
    {
      label: '今日预约',
      value: data?.todayAppointments || 0,
      icon: Calendar,
      gradient: 'from-orange-400 to-primary-500',
      link: '/appointments',
    },
    {
      label: '待完成服务',
      value: data?.pendingServices || 0,
      icon: Clock,
      gradient: 'from-blue-400 to-blue-600',
      link: '/appointments',
    },
    {
      label: '本月收入',
      value: formatCurrency(data?.monthlyRevenue || 0),
      icon: DollarSign,
      gradient: 'from-emerald-400 to-emerald-600',
      link: '/reports',
    },
    {
      label: '会员总数',
      value: data?.totalMembers || 0,
      icon: Users,
      gradient: 'from-violet-400 to-violet-600',
      link: '/members',
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold font-display text-zinc-900">仪表盘</h2>
        <p className="text-zinc-500 mt-1">查看今日工作概览和经营数据</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <Link
              key={index}
              to={card.link}
              className="group card p-6 hover:shadow-soft transition-all duration-300 hover:-translate-y-1"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-zinc-500">{card.label}</p>
                  <p className="text-3xl font-bold font-display text-zinc-900 mt-2">
                    {card.value}
                  </p>
                </div>
                <div
                  className={`w-12 h-12 rounded-xl bg-gradient-to-br ${card.gradient} flex items-center justify-center text-white`}
                >
                  <Icon className="w-6 h-6" />
                </div>
              </div>
              <div className="flex items-center gap-1 mt-4 text-primary-500 text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                查看详情 <ChevronRight className="w-4 h-4" />
              </div>
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold font-display text-zinc-900">今日预约</h3>
            <Link
              to="/appointments"
              className="text-sm text-primary-500 hover:text-primary-600 font-medium"
            >
              查看全部
            </Link>
          </div>

          {data?.todayList && data.todayList.length > 0 ? (
            <div className="space-y-3">
              {data.todayList.map((apt: any) => {
                const status = getStatusBadge(apt.status);
                return (
                  <div
                    key={apt.id}
                    className="flex items-center gap-4 p-4 bg-zinc-50 rounded-xl hover:bg-zinc-100 transition-colors"
                  >
                    <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
                      <span className="text-lg font-bold text-primary-600">
                        {formatTime(apt.start_time)}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-zinc-900 truncate">
                          {apt.member_name} · {apt.pet_name}
                        </p>
                        <span className={`badge ${status.className}`}>{status.label}</span>
                      </div>
                      <p className="text-sm text-zinc-500 mt-0.5">
                        {apt.service_name} · {apt.service_duration}分钟
                      </p>
                    </div>
                    {apt.status !== 'completed' && apt.status !== 'cancelled' && (
                      <Link
                        to={`/service-records/complete/${apt.id}`}
                        className="btn-primary text-sm py-1.5 px-3"
                      >
                        完成服务
                      </Link>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12">
              <Calendar className="w-12 h-12 text-zinc-300 mx-auto mb-3" />
              <p className="text-zinc-500">今日暂无预约</p>
              <Link
                to="/appointments"
                className="inline-block mt-4 text-primary-500 hover:text-primary-600 font-medium"
              >
                + 新建预约
              </Link>
            </div>
          )}
        </div>

        <div className="card p-6">
          <h3 className="text-lg font-semibold font-display text-zinc-900 mb-6">快捷操作</h3>
          <div className="space-y-3">
            <Link
              to="/appointments"
              className="flex items-center gap-3 p-4 bg-orange-50 rounded-xl hover:bg-orange-100 transition-colors group"
            >
              <div className="w-10 h-10 bg-primary-500 rounded-lg flex items-center justify-center text-white">
                <Calendar className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-zinc-900">新建预约</p>
                <p className="text-sm text-zinc-500">快速添加客户预约</p>
              </div>
              <ChevronRight className="w-5 h-5 text-zinc-400 group-hover:text-primary-500 transition-colors" />
            </Link>

            <Link
              to="/members/new"
              className="flex items-center gap-3 p-4 bg-blue-50 rounded-xl hover:bg-blue-100 transition-colors group"
            >
              <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center text-white">
                <Users className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-zinc-900">新增会员</p>
                <p className="text-sm text-zinc-500">注册新会员信息</p>
              </div>
              <ChevronRight className="w-5 h-5 text-zinc-400 group-hover:text-blue-500 transition-colors" />
            </Link>

            <Link
              to="/recharge"
              className="flex items-center gap-3 p-4 bg-emerald-50 rounded-xl hover:bg-emerald-100 transition-colors group"
            >
              <div className="w-10 h-10 bg-emerald-500 rounded-lg flex items-center justify-center text-white">
                <DollarSign className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-zinc-900">会员充值</p>
                <p className="text-sm text-zinc-500">为会员充值会员卡</p>
              </div>
              <ChevronRight className="w-5 h-5 text-zinc-400 group-hover:text-emerald-500 transition-colors" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
