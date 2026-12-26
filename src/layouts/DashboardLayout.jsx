import { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  BarChart3,
  Car,
  CheckCircle2,
  CheckSquare,
  ClipboardList,
  Clock,
  FileCheck2,
  FilePlus2,
  FileText,
  History,
  LayoutDashboard,
  Link2,
  Mail,
  MessageSquare,
  Settings,
  Shield,
  Sliders,
  Tag,
  UserCheck,
  Users,
  Wrench,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import SidebarContent from '../components/layout/SidebarContent';
import TopHeader from '../components/layout/TopHeader';

const NAV_BY_ROLE = {
  POLICYHOLDER: [
    { to: '/dashboard', label: 'My Dashboard', icon: LayoutDashboard },
    { to: '/claims/new', label: 'Report Accident', icon: FilePlus2 },
  ],
  ASSESSOR: [
    { to: '/assessor/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/assessor/pending', label: 'Pending Inspections', icon: Clock },
    { to: '/assessor/completed', label: 'Completed Reports', icon: CheckCircle2 },
    { to: '/assessor/cases', label: 'All Assigned Cases', icon: ClipboardList },
    { to: '/assessor/profile', label: 'My Profile', icon: UserCheck },
  ],
  GARAGE: [
    { to: '/garage/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/garage/pending', label: 'Pending Quotes', icon: Clock },
    { to: '/garage/awarded', label: 'Awarded Jobs', icon: CheckCircle2 },
    { to: '/garage/requests', label: 'All Requests', icon: Wrench },
  ],
  CLAIMS_OFFICER: [
    { to: '/system-dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/officer/queue', label: 'Claims Queue', icon: ClipboardList },
    { to: '/manager/approvals', label: 'My Approvals', icon: CheckSquare },
    { to: '/admin/policies', label: 'Policies', icon: Car },
    { to: '/admin/policyholders', label: 'Policyholders', icon: UserCheck },
    { to: '/admin/garages', label: 'Approved Garages', icon: Wrench },
    { to: '/manager/analytics', label: 'Analytics & Reports', icon: BarChart3 },
    { to: '/admin/notification-logs', label: 'Notification Logs', icon: Mail },
  ],
  CLAIMS_MANAGER: [
    { to: '/system-dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/manager/approvals', label: 'Approval Queue', icon: CheckSquare },
    { to: '/manager/suspicious', label: 'Suspicious Claims', icon: AlertTriangle },
    { to: '/officer/queue', label: 'All Claims', icon: ClipboardList },
    { to: '/admin/policies', label: 'Policies', icon: Car },
    { to: '/admin/policyholders', label: 'Policyholders', icon: UserCheck },
    { to: '/admin/garages', label: 'Approved Garages', icon: Wrench },
    { to: '/manager/analytics', label: 'Analytics & Reports', icon: BarChart3 },
    { to: '/admin/notification-logs', label: 'Notification Logs', icon: Mail },
    { to: '/admin/audit-logs', label: 'Audit Logs', icon: History },
  ],
  ADMIN: [
    { to: '/system-dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/policies', label: 'Policies', icon: Car },
    { to: '/admin/policyholders', label: 'Policyholders', icon: UserCheck },
    { to: '/officer/queue', label: 'All Claims', icon: FileCheck2 },
    { to: '/manager/approvals', label: 'Pending Approvals', icon: CheckSquare },
    { to: '/admin/garages', label: 'Approved Garages', icon: Wrench },
    { to: '/manager/analytics', label: 'Analytics & Reports', icon: BarChart3 },
    { to: '/admin/users', label: 'Staff Management', icon: Users },
    {
      label: 'System Types',
      icon: Tag,
      children: [
        { to: '/admin/vehicle-types', label: 'Vehicle Types' },
        { to: '/admin/cover-types', label: 'Cover Types' },
        { to: '/admin/approval-rules', label: 'Approval Rules' },
      ],
    },
    {
      label: 'Document Layouts',
      icon: FileText,
      children: [
        { to: '/admin/document-layouts/policy-certificate', label: 'Policy Certificate' },
        { to: '/admin/document-layouts/claim-acknowledgement', label: 'Claim Acknowledgement' },
        { to: '/admin/document-layouts/assessor-report', label: 'Field Officer Report' },
        { to: '/admin/document-layouts/garage-work-order', label: 'Garage Work Order' },
        { to: '/admin/document-layouts/claim-rejection-letter', label: 'Rejection Letter' },
        { to: '/admin/document-layouts/settlement-voucher', label: 'Settlement Voucher' },
        { to: '/admin/document-layouts/payment-advice', label: 'Payment Advice' },
        { to: '/admin/document-layouts/audit-dossier', label: 'Audit Dossier' },
      ],
    },
    {
      label: 'Notifications',
      icon: MessageSquare,
      children: [
        { to: '/admin/notifications/sms-templates', label: 'SMS Templates' },
        { to: '/admin/notifications/email-templates', label: 'Email Templates' },
        { to: '/admin/notification-logs', label: 'Notification Logs' },
      ],
    },
    {
      label: 'System Settings',
      icon: Settings,
      children: [
        { to: '/admin/settings/general', label: 'General & Branding' },
        { to: '/admin/settings/claims-rules', label: 'Claims & Fraud Rules' },
        { to: '/admin/settings/smsgo', label: 'SMSGo Gateway' },
        { to: '/admin/settings/email', label: 'Email (SMTP)' },
        { to: '/admin/settings/ai', label: 'AI (PDPA-Safe)' },
        { to: '/admin/audit-logs', label: 'Audit Logs' },
      ],
    },
  ],
};

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(
    () => localStorage.getItem('ce_sidebar_collapsed') === 'true'
  );

  const navItems = NAV_BY_ROLE[user?.role] || [];

  const toggleCollapse = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem('ce_sidebar_collapsed', String(next));
      return next;
    });
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-slate-50 via-blue-50/40 to-indigo-50/40 text-slate-900">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden lg:flex flex-col fixed inset-y-0 left-0 z-30 transition-all duration-300 ${
          sidebarCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        <SidebarContent
          user={user}
          navItems={navItems}
          collapsed={sidebarCollapsed}
          onToggleCollapse={toggleCollapse}
        />
      </aside>

      {/* Mobile Slide-Over Drawer */}
      <aside
        className={`lg:hidden fixed top-0 left-0 bottom-0 w-64 flex flex-col z-50 transition-transform duration-300 shadow-2xl ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <SidebarContent
          user={user}
          navItems={navItems}
          onNavigate={() => setSidebarOpen(false)}
          onCloseMobile={() => setSidebarOpen(false)}
        />
      </aside>

      {/* Main Column */}
      <div
        className={`flex-1 flex flex-col min-h-screen min-w-0 transition-all duration-300 ${
          sidebarCollapsed ? 'lg:ml-20' : 'lg:ml-64'
        }`}
      >
        <TopHeader
          user={user}
          onOpenMobileMenu={() => setSidebarOpen(true)}
          onToggleCollapse={toggleCollapse}
          onLogout={handleLogout}
        />

        <main className="flex-1 p-3 sm:p-5 lg:p-6 overflow-x-hidden max-w-full">
          <div className="max-w-[1600px] mx-auto w-full">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
