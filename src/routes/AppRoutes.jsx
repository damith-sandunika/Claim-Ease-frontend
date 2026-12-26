import { lazy as reactLazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ROLE_HOME, ROLES } from '../utils/constants';
import { Spinner } from '../components/common/UI';
import ProtectedRoute from './ProtectedRoute';
import RoleRoute from './RoleRoute';
import DashboardLayout from '../layouts/DashboardLayout';

// Auto-reload once if a new Azure deployment invalidated a cached lazy chunk hash
const lazy = (importer) =>
  reactLazy(() =>
    importer().catch((err) => {
      const msg = String(err?.message || err || '');
      const isChunkError =
        msg.includes('Failed to fetch dynamically imported module') ||
        msg.includes('Importing a module script failed') ||
        msg.includes('Loading chunk');
      const lastReload = Number(sessionStorage.getItem('ce_chunk_reload_at') || '0');
      if (isChunkError && Date.now() - lastReload > 10000) {
        sessionStorage.setItem('ce_chunk_reload_at', String(Date.now()));
        window.location.reload();
        return new Promise(() => {});
      }
      throw err;
    })
  );

// Lazy-loaded pages for optimal route-based code splitting
const LoginPage = lazy(() => import('../pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('../pages/auth/RegisterPage'));
const UnauthorizedPage = lazy(() => import('../pages/auth/UnauthorizedPage'));

const PolicyholderDashboard = lazy(() => import('../pages/policyholder/PolicyholderDashboard'));
const ReportAccidentPage = lazy(() => import('../pages/policyholder/ReportAccidentPage'));
const ClaimTrackingPage = lazy(() => import('../pages/policyholder/ClaimTrackingPage'));

const AssessorDashboardPage = lazy(() => import('../pages/assessor/AssessorDashboardPage'));
const AssessorCasesPage = lazy(() => import('../pages/assessor/AssessorCasesPage'));
const AssessorCaseDetailPage = lazy(() => import('../pages/assessor/AssessorCaseDetailPage'));
const AssessorProfilePage = lazy(() => import('../pages/assessor/AssessorProfilePage'));

const GarageDashboardPage = lazy(() => import('../pages/garage/GarageDashboardPage'));
const GarageRequestsPage = lazy(() => import('../pages/garage/GarageRequestsPage'));
const SubmitEstimatePage = lazy(() => import('../pages/garage/SubmitEstimatePage'));
const SubmitFinalBillPage = lazy(() => import('../pages/garage/SubmitFinalBillPage'));

const OfficerQueuePage = lazy(() => import('../pages/officer/OfficerQueuePage'));
const OfficerClaimReviewPage = lazy(() => import('../pages/officer/OfficerClaimReviewPage'));

const ManagerApprovalsPage = lazy(() => import('../pages/manager/ManagerApprovalsPage'));
const SuspiciousClaimsPage = lazy(() => import('../pages/manager/SuspiciousClaimsPage'));
const ManagerAnalyticsPage = lazy(() => import('../pages/manager/ManagerAnalyticsPage'));
const SystemDashboardPage = lazy(() => import('../pages/dashboard/SystemDashboardPage'));
const PrintableDocumentPage = lazy(() => import('../pages/claims/PrintableDocumentPage'));

const ManageUsersPage = lazy(() => import('../pages/admin/ManageUsersPage'));
const CreateStaffPage = lazy(() => import('../pages/admin/CreateStaffPage'));
const StaffDetailPage = lazy(() => import('../pages/admin/StaffDetailPage'));
const EditStaffPage = lazy(() => import('../pages/admin/EditStaffPage'));
const ManagePolicyholdersPage = lazy(() => import('../pages/admin/ManagePolicyholdersPage'));
const CreatePolicyholderPage = lazy(() => import('../pages/admin/CreatePolicyholderPage'));
const PolicyholderDetailPage = lazy(() => import('../pages/admin/PolicyholderDetailPage'));
const MasterTypesPage = lazy(() => import('../pages/admin/MasterTypesPage'));
const MasterTypeFormPage = lazy(() => import('../pages/admin/MasterTypeFormPage'));
const ManagePoliciesPage = lazy(() => import('../pages/admin/ManagePoliciesPage'));
const PolicyFormPage = lazy(() => import('../pages/admin/PolicyFormPage'));
const ManageGaragesPage = lazy(() => import('../pages/admin/ManageGaragesPage'));
const CreateGaragePage = lazy(() => import('../pages/admin/CreateGaragePage'));
const GarageDetailPage = lazy(() => import('../pages/admin/GarageDetailPage'));
const EditGaragePage = lazy(() => import('../pages/admin/EditGaragePage'));
const ApprovalRulesPage = lazy(() => import('../pages/admin/ApprovalRulesPage'));
const ApprovalRuleFormPage = lazy(() => import('../pages/admin/ApprovalRuleFormPage'));
const NotificationTemplatesPage = lazy(() => import('../pages/admin/NotificationTemplatesPage'));
const EditNotificationTemplatePage = lazy(() => import('../pages/admin/EditNotificationTemplatePage'));
const NotificationLogsPage = lazy(() => import('../pages/admin/NotificationLogsPage'));
const AuditLogsPage = lazy(() => import('../pages/admin/AuditLogsPage'));
const SystemSettingsPage = lazy(() => import('../pages/admin/SystemSettingsPage'));
const EditDocumentLayoutPage = lazy(() => import('../pages/admin/EditDocumentLayoutPage'));

function HomeRedirect() {
  const { user, isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Navigate to={ROLE_HOME[user?.role] || '/dashboard'} replace />;
}

export default function AppRoutes() {
  return (
    <Suspense fallback={<Spinner text="Loading..." />}>
      <Routes>
        <Route path="/" element={<HomeRedirect />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/unauthorized" element={<UnauthorizedPage />} />

        <Route element={<ProtectedRoute />}>
          {/* Standalone New-Window Printable Documents */}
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

            {/* Claims Officer / Manager / Admin shared review & operational directories */}
            <Route element={<RoleRoute allowedRoles={[ROLES.CLAIMS_OFFICER, ROLES.CLAIMS_MANAGER, ROLES.ADMIN]} />}>
              <Route path="/system-dashboard" element={<SystemDashboardPage />} />
              <Route path="/officer/queue" element={<OfficerQueuePage />} />
              <Route path="/officer/claims/:id" element={<OfficerClaimReviewPage />} />
              <Route path="/manager/approvals" element={<ManagerApprovalsPage />} />
              <Route path="/manager/analytics" element={<ManagerAnalyticsPage />} />
              <Route path="/admin/policies" element={<ManagePoliciesPage />} />
              <Route path="/admin/policyholders" element={<ManagePolicyholdersPage />} />
              <Route path="/admin/policyholders/:id" element={<PolicyholderDetailPage />} />
              <Route path="/admin/garages" element={<ManageGaragesPage />} />
              <Route path="/admin/garages/:id" element={<GarageDetailPage />} />
              <Route path="/admin/notification-logs" element={<NotificationLogsPage />} />
            </Route>

            {/* Manager & Admin */}
            <Route element={<RoleRoute allowedRoles={[ROLES.CLAIMS_MANAGER, ROLES.ADMIN]} />}>
              <Route path="/manager/suspicious" element={<SuspiciousClaimsPage />} />
              <Route path="/admin/audit-logs" element={<AuditLogsPage />} />
            </Route>

            {/* Admin only */}
            <Route element={<RoleRoute allowedRoles={[ROLES.ADMIN]} />}>
              <Route path="/admin/users" element={<ManageUsersPage />} />
              <Route path="/admin/users/new" element={<CreateStaffPage />} />
              <Route path="/admin/users/:id" element={<StaffDetailPage />} />
              <Route path="/admin/users/:id/edit" element={<EditStaffPage />} />
              <Route path="/admin/policyholders/new" element={<CreatePolicyholderPage />} />
              <Route path="/admin/vehicle-types" element={<MasterTypesPage kind="vehicle" />} />
              <Route path="/admin/vehicle-types/new" element={<MasterTypeFormPage kind="vehicle" />} />
              <Route path="/admin/vehicle-types/:id/edit" element={<MasterTypeFormPage kind="vehicle" />} />
              <Route path="/admin/cover-types" element={<MasterTypesPage kind="cover" />} />
              <Route path="/admin/cover-types/new" element={<MasterTypeFormPage kind="cover" />} />
              <Route path="/admin/cover-types/:id/edit" element={<MasterTypeFormPage kind="cover" />} />
              <Route path="/admin/policies/new" element={<PolicyFormPage />} />
              <Route path="/admin/policies/:id/edit" element={<PolicyFormPage />} />
              <Route path="/admin/garages/new" element={<CreateGaragePage />} />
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
          <Route path="/admin/settings/ai" element={<SystemSettingsPage category="AI" />} />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
