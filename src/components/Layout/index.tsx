import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Calendar,
  Users,
  CreditCard,
  FileText,
  BarChart3,
  PawPrint,
} from 'lucide-react';
import { cn } from '@/utils';

const navItems = [
  { path: '/', label: '仪表盘', icon: LayoutDashboard },
  { path: '/appointments', label: '预约管理', icon: Calendar },
  { path: '/members', label: '会员管理', icon: Users },
  { path: '/recharge', label: '充值管理', icon: CreditCard },
  { path: '/service-records', label: '服务记录', icon: FileText },
  { path: '/reports', label: '报表统计', icon: BarChart3 },
];

export default function Layout() {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-zinc-50 flex">
      <aside className="w-64 bg-white border-r border-zinc-200 fixed h-full">
        <div className="p-6 border-b border-zinc-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-primary-400 to-primary-600 rounded-xl flex items-center justify-center">
              <PawPrint className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold font-display text-zinc-900">宠物管家</h1>
              <p className="text-xs text-zinc-500">Pet Shop Manager</p>
            </div>
          </div>
        </div>
        
        <nav className="p-4">
          <ul className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path || 
                (item.path !== '/' && location.pathname.startsWith(item.path));
              
              return (
                <li key={item.path}>
                  <NavLink
                    to={item.path}
                    className={cn(
                      'flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group',
                      isActive
                        ? 'bg-primary-50 text-primary-600 font-medium'
                        : 'text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900'
                    )}
                  >
                    <Icon
                      className={cn(
                        'w-5 h-5 transition-colors',
                        isActive ? 'text-primary-500' : 'text-zinc-400 group-hover:text-zinc-600'
                      )}
                    />
                    <span>{item.label}</span>
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>
        
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-zinc-100">
          <div className="bg-gradient-to-br from-primary-50 to-orange-50 rounded-xl p-4">
            <p className="text-sm font-medium text-primary-700">🐕 欢迎使用</p>
            <p className="text-xs text-primary-600 mt-1">管理预约，服务每一位毛孩子</p>
          </div>
        </div>
      </aside>
      
      <main className="flex-1 ml-64">
        <div className="p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
