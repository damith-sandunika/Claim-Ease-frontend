import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  BarChart3,
  Car,
  CheckSquare,
  ClipboardList,
  FileCheck2,
  FilePlus2,
  History,
  LayoutDashboard,
  Link2,
  LogOut,
  Menu,
  ShieldCheck,
  Sliders,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import NotificationBell from '../components/notifications/NotificationBell';

const NAV_BY_ROLE = {
  POLICYHOLDER: [
    { to: '/dashboard', label: 'My Dashboard', icon: LayoutDashboard },
    { to: '/claims/new', label: 'Report Accident', icon: FilePlus2 },
    { to: '/policies/link', label: 'Link Policy', icon: Link2 },
  ],
  ASSESSOR: [
    { to: '/assessor/cases', label: 'Assigned Cases', icon: ClipboardList },
  ],
  GARAGE: [
    { to: '/garage/requests', label: 'Estimate Requests', icon: Wrench },
  ],
  CLAIMS_OFFICER: [
    { to: '/officer/queue', label: 'Claims Queue', icon: ClipboardList },
    { to: '/manager/approvals', label: 'My Approvals', icon: CheckSquare },
  ],
  CLAIMS_MANAGER: [
    { to: '/manager/approvals', label: 'Approval Queue', icon: CheckSquare },
    { to: '/manager/suspicious', label: 'Suspicious Claims', icon: AlertTriangle },
    { to: '/officer/queue', label: 'All Claims', icon: ClipboardList },
    { to: '/manager/analytics', label: 'Analytics & Reports', icon: BarChart3 },
    { to: '/admin/audit-logs', label: 'Audit Logs', icon: History },
  ],
  ADMIN: [
    { to: '/admin/users', label: 'Users & Staff', icon: Users },
    { to: '/admin/policies', label: 'Policies', icon: Car },
    { to: '/admin/garages', label: 'Approved Garages', icon: Wrench },
    { to: '/admin/approval-rules', label: 'Approval Rules', icon: Sliders },
    { to: '/officer/queue', label: 'All Claims', icon: FileCheck2 },
    { to: '/manager/approvals', label: 'Pending Approvals', icon: CheckSquare },
    { to: '/manager/analytics', label: 'Analytics & Reports', icon: BarChart3 },
    { to: '/admin/audit-logs', label: 'Audit Logs', icon: History },
  ],
};

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = NAV_BY_ROLE[user?.role] || [];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/50 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-slate-900 text-slate-100 flex flex-col transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex items-center justify-between px-5 py-5 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-500/20 text-indigo-400">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <span className="text-base font-bold tracking-tight block leading-none">ClaimEase</span>
              <span className="text-[10px] text-slate-400 uppercase tracking-wider">
                {user?.role?.replaceAll('_', ' ')}
              </span>
            </div>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-slate-400 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="mb-3 px-2">
            <p className="text-xs font-semibold text-white truncate">{user?.fullName}</p>
            <p className="text-[11px] text-slate-400 truncate">{user?.email}</p>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-slate-300 bg-slate-800 hover:bg-rose-600 hover:text-white transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 bg-white/90 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 h-16 flex items-center justify-between">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="hidden lg:block text-sm font-medium text-slate-500">
            Vehicle Insurance Claims Management Portal
          </div>
          <div className="flex items-center gap-3">
            <NotificationBell />
            <div className="hidden sm:flex items-center gap-2 pl-3 border-l border-slate-200">
              <div className="h-8 w-8 rounded-full bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center">
                {user?.fullName?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <div className="text-left">
                <p className="text-xs font-semibold text-slate-900 leading-tight">{user?.fullName}</p>
                <p className="text-[10px] text-slate-500">{user?.role?.replaceAll('_', ' ')}</p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
