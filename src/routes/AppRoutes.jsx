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
import ReportAccidentPage from '../pages/policyholder/ReportAccidentPage';
import ClaimTrackingPage from '../pages/policyholder/ClaimTrackingPage';

import AssessorDashboardPage from '../pages/assessor/AssessorDashboardPage';
import AssessorCasesPage from '../pages/assessor/AssessorCasesPage';
import AssessorCaseDetailPage from '../pages/assessor/AssessorCaseDetailPage';
import AssessorProfilePage from '../pages/assessor/AssessorProfilePage';

import GarageDashboardPage from '../pages/garage/GarageDashboardPage';
import GarageRequestsPage from '../pages/garage/GarageRequestsPage';
import SubmitEstimatePage from '../pages/garage/SubmitEstimatePage';
import SubmitFinalBillPage from '../pages/garage/SubmitFinalBillPage';

import OfficerQueuePage from '../pages/officer/OfficerQueuePage';
import OfficerClaimReviewPage from '../pages/officer/OfficerClaimReviewPage';

import ManagerApprovalsPage from '../pages/manager/ManagerApprovalsPage';
import SuspiciousClaimsPage from '../pages/manager/SuspiciousClaimsPage';
import ManagerAnalyticsPage from '../pages/manager/ManagerAnalyticsPage';
import SystemDashboardPage from '../pages/dashboard/SystemDashboardPage';
import PrintableDocumentPage from '../pages/claims/PrintableDocumentPage';

import ManageUsersPage from '../pages/admin/ManageUsersPage';
import CreateStaffPage from '../pages/admin/CreateStaffPage';
import StaffDetailPage from '../pages/admin/StaffDetailPage';
import EditStaffPage from '../pages/admin/EditStaffPage';
import ManagePolicyholdersPage from '../pages/admin/ManagePolicyholdersPage';
import CreatePolicyholderPage from '../pages/admin/CreatePolicyholderPage';
import PolicyholderDetailPage from '../pages/admin/PolicyholderDetailPage';
import MasterTypesPage from '../pages/admin/MasterTypesPage';
import MasterTypeFormPage from '../pages/admin/MasterTypeFormPage';
import ManagePoliciesPage from '../pages/admin/ManagePoliciesPage';
import PolicyFormPage from '../pages/admin/PolicyFormPage';
import ManageGaragesPage from '../pages/admin/ManageGaragesPage';
import CreateGaragePage from '../pages/admin/CreateGaragePage';
import GarageDetailPage from '../pages/admin/GarageDetailPage';
import EditGaragePage from '../pages/admin/EditGaragePage';
import ApprovalRulesPage from '../pages/admin/ApprovalRulesPage';
import ApprovalRuleFormPage from '../pages/admin/ApprovalRuleFormPage';
import NotificationTemplatesPage from '../pages/admin/NotificationTemplatesPage';
import EditNotificationTemplatePage from '../pages/admin/EditNotificationTemplatePage';
import NotificationLogsPage from '../pages/admin/NotificationLogsPage';
import AuditLogsPage from '../pages/admin/AuditLogsPage';
import SystemSettingsPage from '../pages/admin/SystemSettingsPage';
import EditDocumentLayoutPage from '../pages/admin/EditDocumentLayoutPage';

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
        {/* Standalone New-Window Printable Documents (No Sidebar / No Dashboard Chrome) */}
        <Route path="/claims/:id/voucher" element={<PrintableDocumentPage entityType="claim" defaultLayoutCode="SETTLEMENT_VOUCHER" />} />
        <Route path="/print/claim/:id/:code" element={<PrintableDocumentPage entityType="claim" />} />
        <Route path="/print/policy/:id/:code" element={<PrintableDocumentPage entityType="policy" />} />

        <Route element={<DashboardLayout />}>
          {/* Policyholder */}
          <Route element={<RoleRoute allowedRoles={[ROLES.POLICYHOLDER]} />}>
            <Route path="/dashboard" element={<PolicyholderDashboard />} />
            <Route path="/claims/new" element={<ReportAccidentPage />} />
            <Route path="/claims/:id" element={<ClaimTrackingPage />} />
          </Route>

          {/* Assessor */}
          <Route element={<RoleRoute allowedRoles={[ROLES.ASSESSOR]} />}>
            <Route path="/assessor/dashboard" element={<AssessorDashboardPage />} />
            <Route path="/assessor/pending" element={<AssessorCasesPage mode="pending" />} />
            <Route path="/assessor/completed" element={<AssessorCasesPage mode="completed" />} />
            <Route path="/assessor/cases" element={<AssessorCasesPage mode="all" />} />
            <Route path="/assessor/cases/:id" element={<AssessorCaseDetailPage />} />
            <Route path="/assessor/profile" element={<AssessorProfilePage />} />
          </Route>

          {/* Garage */}
          <Route element={<RoleRoute allowedRoles={[ROLES.GARAGE]} />}>
            <Route path="/garage/dashboard" element={<GarageDashboardPage />} />
            <Route path="/garage/pending" element={<GarageRequestsPage mode="pending" />} />
            <Route path="/garage/awarded" element={<GarageRequestsPage mode="awarded" />} />
            <Route path="/garage/requests" element={<GarageRequestsPage mode="all" />} />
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
            <Route path="/admin/notification-logs" element={<NotificationLogsPage />} />
            <Route path="/admin/audit-logs" element={<AuditLogsPage />} />
          </Route>

          {/* Admin only (Dedicated Add/Edit Pages — No Popups) */}
          <Route element={<RoleRoute allowedRoles={[ROLES.ADMIN]} />}>
            <Route path="/admin/users" element={<ManageUsersPage />} />
            <Route path="/admin/users/new" element={<CreateStaffPage />} />
            <Route path="/admin/users/:id" element={<StaffDetailPage />} />
            <Route path="/admin/users/:id/edit" element={<EditStaffPage />} />
            <Route path="/admin/policyholders" element={<ManagePolicyholdersPage />} />
            <Route path="/admin/policyholders/new" element={<CreatePolicyholderPage />} />
            <Route path="/admin/policyholders/:id" element={<PolicyholderDetailPage />} />
            <Route path="/admin/vehicle-types" element={<MasterTypesPage kind="vehicle" />} />
            <Route path="/admin/vehicle-types/new" element={<MasterTypeFormPage kind="vehicle" />} />
            <Route path="/admin/vehicle-types/:id/edit" element={<MasterTypeFormPage kind="vehicle" />} />
            <Route path="/admin/cover-types" element={<MasterTypesPage kind="cover" />} />
            <Route path="/admin/cover-types/new" element={<MasterTypeFormPage kind="cover" />} />
            <Route path="/admin/cover-types/:id/edit" element={<MasterTypeFormPage kind="cover" />} />
            <Route path="/admin/policies" element={<ManagePoliciesPage />} />
            <Route path="/admin/policies/new" element={<PolicyFormPage />} />
            <Route path="/admin/policies/:id/edit" element={<PolicyFormPage />} />
            <Route path="/admin/garages" element={<ManageGaragesPage />} />
            <Route path="/admin/garages/new" element={<CreateGaragePage />} />
            <Route path="/admin/garages/:id" element={<GarageDetailPage />} />
            <Route path="/admin/garages/:id/edit" element={<EditGaragePage />} />
            <Route path="/admin/approval-rules" element={<ApprovalRulesPage />} />
            <Route path="/admin/approval-rules/new" element={<ApprovalRuleFormPage />} />
            <Route path="/admin/approval-rules/:id/edit" element={<ApprovalRuleFormPage />} />
            <Route path="/admin/document-layouts" element={<Navigate to="/admin/document-layouts/policy-certificate" replace />} />
            <Route path="/admin/document-layouts/policy-certificate" element={<EditDocumentLayoutPage layoutCode="POLICY_CERTIFICATE" />} />
            <Route path="/admin/document-layouts/claim-acknowledgement" element={<EditDocumentLayoutPage layoutCode="CLAIM_ACKNOWLEDGEMENT" />} />
            <Route path="/admin/document-layouts/assessor-report" element={<EditDocumentLayoutPage layoutCode="ASSESSOR_REPORT" />} />
            <Route path="/admin/document-layouts/garage-work-order" element={<EditDocumentLayoutPage layoutCode="GARAGE_WORK_ORDER" />} />
            <Route path="/admin/document-layouts/claim-rejection-letter" element={<EditDocumentLayoutPage layoutCode="CLAIM_REJECTION_LETTER" />} />
            <Route path="/admin/document-layouts/settlement-voucher" element={<EditDocumentLayoutPage layoutCode="SETTLEMENT_VOUCHER" />} />
            <Route path="/admin/document-layouts/payment-advice" element={<EditDocumentLayoutPage layoutCode="PAYMENT_ADVICE" />} />
            <Route path="/admin/document-layouts/audit-dossier" element={<EditDocumentLayoutPage layoutCode="AUDIT_DOSSIER" />} />
            <Route path="/admin/document-layouts/:code/edit" element={<EditDocumentLayoutPage />} />
            <Route path="/admin/notification-templates" element={<Navigate to="/admin/notifications/sms-templates" replace />} />
            <Route path="/admin/notifications/sms-templates" element={<NotificationTemplatesPage channel="sms" />} />
            <Route path="/admin/notifications/email-templates" element={<NotificationTemplatesPage channel="email" />} />
            <Route path="/admin/notification-templates/:id/edit" element={<EditNotificationTemplatePage />} />
            <Route path="/admin/settings" element={<Navigate to="/admin/settings/general" replace />} />
            <Route path="/admin/settings/general" element={<SystemSettingsPage category="GENERAL" />} />
            <Route path="/admin/settings/claims-rules" element={<SystemSettingsPage category="CLAIMS" />} />
            <Route path="/admin/settings/smsgo" element={<SystemSettingsPage category="SMSGO" />} />
            <Route path="/admin/settings/email" element={<SystemSettingsPage category="EMAIL" />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
