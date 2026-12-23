import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ROLE_HOME, ROLES } from '../utils/constants';
import ProtectedRoute from './ProtectedRoute';
import RoleRoute from './RoleRoute';
import DashboardLayout from '../layouts/DashboardLayout';

import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import UnauthorizedPage from '../pages/auth/UnauthorizedPage';

import PolicyholderDashboard from '../pages/policyholder/PolicyholderDashboard';
import LinkPolicyPage from '../pages/policyholder/LinkPolicyPage';
import ReportAccidentPage from '../pages/policyholder/ReportAccidentPage';
import ClaimTrackingPage from '../pages/policyholder/ClaimTrackingPage';

import AssessorCasesPage from '../pages/assessor/AssessorCasesPage';
import AssessorCaseDetailPage from '../pages/assessor/AssessorCaseDetailPage';

import GarageRequestsPage from '../pages/garage/GarageRequestsPage';
import SubmitEstimatePage from '../pages/garage/SubmitEstimatePage';
import SubmitFinalBillPage from '../pages/garage/SubmitFinalBillPage';

import OfficerQueuePage from '../pages/officer/OfficerQueuePage';
import OfficerClaimReviewPage from '../pages/officer/OfficerClaimReviewPage';

import ManagerApprovalsPage from '../pages/manager/ManagerApprovalsPage';
import SuspiciousClaimsPage from '../pages/manager/SuspiciousClaimsPage';
import ManagerAnalyticsPage from '../pages/manager/ManagerAnalyticsPage';
import SystemDashboardPage from '../pages/dashboard/SystemDashboardPage';

import ManageUsersPage from '../pages/admin/ManageUsersPage';
import ManagePoliciesPage from '../pages/admin/ManagePoliciesPage';
import ManageGaragesPage from '../pages/admin/ManageGaragesPage';
import ApprovalRulesPage from '../pages/admin/ApprovalRulesPage';
import AuditLogsPage from '../pages/admin/AuditLogsPage';

function HomeRedirect() {
  const { user, isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Navigate to={ROLE_HOME[user?.role] || '/dashboard'} replace />;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          {/* Policyholder */}
          <Route element={<RoleRoute allowedRoles={[ROLES.POLICYHOLDER]} />}>
            <Route path="/dashboard" element={<PolicyholderDashboard />} />
            <Route path="/policies/link" element={<LinkPolicyPage />} />
            <Route path="/claims/new" element={<ReportAccidentPage />} />
            <Route path="/claims/:id" element={<ClaimTrackingPage />} />
          </Route>

          {/* Assessor */}
          <Route element={<RoleRoute allowedRoles={[ROLES.ASSESSOR]} />}>
            <Route path="/assessor/cases" element={<AssessorCasesPage />} />
            <Route path="/assessor/cases/:id" element={<AssessorCaseDetailPage />} />
          </Route>

          {/* Garage */}
          <Route element={<RoleRoute allowedRoles={[ROLES.GARAGE]} />}>
            <Route path="/garage/requests" element={<GarageRequestsPage />} />
            <Route path="/garage/claims/:id/estimate" element={<SubmitEstimatePage />} />
            <Route path="/garage/claims/:id/final-bill" element={<SubmitFinalBillPage />} />
          </Route>

          {/* Claims Officer / Manager / Admin shared review */}
          <Route element={<RoleRoute allowedRoles={[ROLES.CLAIMS_OFFICER, ROLES.CLAIMS_MANAGER, ROLES.ADMIN]} />}>
            <Route path="/system-dashboard" element={<SystemDashboardPage />} />
            <Route path="/officer/queue" element={<OfficerQueuePage />} />
            <Route path="/officer/claims/:id" element={<OfficerClaimReviewPage />} />
            <Route path="/manager/approvals" element={<ManagerApprovalsPage />} />
          </Route>

          {/* Manager & Admin */}
          <Route element={<RoleRoute allowedRoles={[ROLES.CLAIMS_MANAGER, ROLES.ADMIN]} />}>
            <Route path="/manager/suspicious" element={<SuspiciousClaimsPage />} />
            <Route path="/manager/analytics" element={<ManagerAnalyticsPage />} />
            <Route path="/admin/audit-logs" element={<AuditLogsPage />} />
          </Route>

          {/* Admin only */}
          <Route element={<RoleRoute allowedRoles={[ROLES.ADMIN]} />}>
            <Route path="/admin/users" element={<ManageUsersPage />} />
            <Route path="/admin/policies" element={<ManagePoliciesPage />} />
            <Route path="/admin/garages" element={<ManageGaragesPage />} />
            <Route path="/admin/approval-rules" element={<ApprovalRulesPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
