import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  BarChart3,
  Car,
  CheckCircle2,
  CheckSquare,
  ClipboardList,
  Clock,
  Shield,
  Users,
  Wallet,
  Wrench,
} from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import toast from 'react-hot-toast';
import { adminApi, approvalApi, assessorApi, claimApi, garageApi, policyApi, reportApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { useAuth } from '../../context/AuthContext';
import { Button, Card, DataTable, Spinner, StatCard } from '../../components/common/UI';
import { ClaimStatusBadge, SuspiciousBadge } from '../../components/claims/ClaimBadges';
import PageTitleBanner from '../../components/layout/PageTitleBanner';
import { ROLES } from '../../utils/constants';
import { formatRs } from '../../utils/formatCurrency';
import { formatDate, formatDateTime } from '../../utils/formatDate';

export default function SystemDashboardPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [claims, setClaims] = useState([]);
  const [policiesCount, setPoliciesCount] = useState(0);
  const [garagesCount, setGaragesCount] = useState(0);
  const [assessorsCount, setAssessorsCount] = useState(0);
  const [pendingApprovalsCount, setPendingApprovalsCount] = useState(0);
  const [summary, setSummary] = useState(null);
  const [recentLogs, setRecentLogs] = useState([]);

  const isManagerOrAdmin = user?.role === ROLES.ADMIN || user?.role === ROLES.CLAIMS_MANAGER;

  useEffect(() => {
    const reqs = [
      claimApi.list(),
      policyApi.getAll(),
      garageApi.getAll(),
      assessorApi.getAll(),
      approvalApi.getPending(),
    ];
    if (isManagerOrAdmin) {
      reqs.push(reportApi.summary());
      reqs.push(adminApi.getAuditLogs());
    }

    Promise.all(reqs)
      .then(([cList, pList, gList, aList, pending, repSummary, logs]) => {
        setClaims(cList || []);
        setPoliciesCount((pList || []).length);
        setGaragesCount((gList || []).filter((g) => g.isApproved).length);
        setAssessorsCount((aList || []).length);
        setPendingApprovalsCount((pending || []).length);
        if (repSummary) setSummary(repSummary);
        if (logs) setRecentLogs(logs.slice(0, 6));
      })
      .catch((err) => toast.error(getErrorMessage(err, 'Failed to load dashboard overview')))
      .finally(() => setLoading(false));
  }, [isManagerOrAdmin]);

  if (loading) return <Spinner text="Loading system overview..." />;

  const totalClaims = summary?.totalClaims ?? claims.length;
  const openClaims = summary?.openClaims ?? claims.filter((c) => c.status !== 'PAID' && c.status !== 'REJECTED').length;
  const paidClaims = summary?.paidClaims ?? claims.filter((c) => c.status === 'PAID').length;
  const flaggedCount = summary?.flaggedSuspicious ?? claims.filter((c) => c.suspiciousStatus === 'FLAGGED').length;
  const totalPaid = summary?.totalAmountPaid ?? claims.filter((c) => c.status === 'PAID').reduce((s, c) => s + Number(c.approvedAmount || 0), 0);
  const avgDays = summary?.averageSettlementDays ?? 0;

  // Fallback area breakdown for Claims Officer
  const areaData = summary?.byArea || Object.entries(
    claims.reduce((acc, c) => {
      acc[c.district] = (acc[c.district] || 0) + 1;
      return acc;
    }, {})
  ).map(([label, count]) => ({ label, count }));

  return (
    <div className="space-y-5">
      <PageTitleBanner
        title="System Dashboard"
        subtitle={`Welcome back, ${user?.fullName} — live overview of ClaimEase operations`}
        hideBack
        actions={
          <div className="flex flex-wrap gap-2">
            <Link to="/officer/queue">
              <Button variant="secondary" size="sm">
                <ClipboardList className="w-4 h-4" /> Claims Queue
              </Button>
            </Link>
            {isManagerOrAdmin && (
              <Link to="/manager/analytics">
                <Button size="sm">
                  <BarChart3 className="w-4 h-4" /> Full Analytics
                </Button>
              </Link>
            )}
          </div>
        }
      />

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard label="Total Claims" value={totalClaims} subtext={`${openClaims} active • ${paidClaims} paid`} icon={ClipboardList} accent="blue" />
        <StatCard label="Total Paid" value={formatRs(totalPaid)} subtext={`Avg settle: ${avgDays} days`} icon={Wallet} accent="emerald" />
        <StatCard label="Pending Approvals" value={pendingApprovalsCount} subtext="Waiting in your tier" icon={CheckSquare} accent="amber" />
        <StatCard label="Suspicious Flags" value={flaggedCount} subtext="Held for review" icon={AlertTriangle} accent="rose" />
      </div>

      {/* Network Overview Strip */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard label="Active Policies" value={policiesCount} icon={Car} accent="indigo" />
        <StatCard label="Approved Garages" value={garagesCount} icon={Wrench} accent="sky" />
        <StatCard label="Field Assessors" value={assessorsCount} icon={Users} accent="blue" />
        <StatCard label="Settled Claims" value={paidClaims} icon={CheckCircle2} accent="emerald" />
      </div>

      {/* Charts + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card title="Claims by Sri Lankan District" subtitle="Geographic distribution of reported accidents" className="lg:col-span-2">
          {areaData.length === 0 ? (
            <p className="text-xs text-slate-500 py-8 text-center">No claim location data yet.</p>
          ) : (
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={areaData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#2563eb" radius={[4, 4, 0, 0]} name="Claims" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card title="Quick Actions" subtitle="Jump directly to key workflows">
          <div className="grid grid-cols-1 gap-2">
            <Link to="/officer/queue" className="flex items-center justify-between p-3 rounded-md border border-slate-200 hover:border-blue-300 hover:bg-blue-50/40 transition-colors">
              <span className="flex items-center gap-2.5 text-xs font-bold text-slate-800"><ClipboardList className="w-4 h-4 text-blue-600" /> Review All Claims</span>
              <span className="text-xs font-black text-blue-600">{totalClaims}</span>
            </Link>
            <Link to="/manager/approvals" className="flex items-center justify-between p-3 rounded-md border border-slate-200 hover:border-amber-300 hover:bg-amber-50/40 transition-colors">
              <span className="flex items-center gap-2.5 text-xs font-bold text-slate-800"><CheckSquare className="w-4 h-4 text-amber-600" /> Approval Queue</span>
              <span className="text-xs font-black text-amber-600">{pendingApprovalsCount}</span>
            </Link>
            {isManagerOrAdmin && (
              <Link to="/manager/suspicious" className="flex items-center justify-between p-3 rounded-md border border-slate-200 hover:border-rose-300 hover:bg-rose-50/40 transition-colors">
                <span className="flex items-center gap-2.5 text-xs font-bold text-slate-800"><AlertTriangle className="w-4 h-4 text-rose-600" /> Suspicious Claims</span>
                <span className="text-xs font-black text-rose-600">{flaggedCount}</span>
              </Link>
            )}
            {user?.role === ROLES.ADMIN && (
              <>
                <Link to="/admin/policies" className="flex items-center justify-between p-3 rounded-md border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/40 transition-colors">
                  <span className="flex items-center gap-2.5 text-xs font-bold text-slate-800"><Shield className="w-4 h-4 text-indigo-600" /> Manage Policies</span>
                  <span className="text-xs font-black text-indigo-600">{policiesCount}</span>
                </Link>
                <Link to="/admin/garages" className="flex items-center justify-between p-3 rounded-md border border-slate-200 hover:border-sky-300 hover:bg-sky-50/40 transition-colors">
                  <span className="flex items-center gap-2.5 text-xs font-bold text-slate-800"><Wrench className="w-4 h-4 text-sky-600" /> Approved Garages</span>
                  <span className="text-xs font-black text-sky-600">{garagesCount}</span>
                </Link>
              </>
            )}
          </div>
        </Card>
      </div>

      {/* Recent Claims */}
      <Card
        title="Recent Claims"
        subtitle="Latest accident reports across the system"
        noPadding
        action={
          <Link to="/officer/queue">
            <Button variant="secondary" size="sm">View All</Button>
          </Link>
        }
      >
        <div className="md:hidden divide-y divide-slate-100">
          {claims.slice(0, 5).map((c) => (
            <div key={c.id} className="p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-black text-slate-900">{c.claimNumber}</span>
                <ClaimStatusBadge status={c.status} />
              </div>
              <p className="text-xs text-slate-600">{c.policyholderName} • {c.vehicleRegNo} • {c.district}</p>
              <div className="flex items-center justify-between pt-1">
                <span className="text-xs font-bold text-slate-800">{c.approvedAmount ? formatRs(c.approvedAmount) : formatDate(c.createdAt)}</span>
                <Link to={`/officer/claims/${c.id}`}><Button size="sm" variant="secondary">Open</Button></Link>
              </div>
            </div>
          ))}
        </div>
        <div className="hidden md:block">
          <DataTable headers={['Claim #', 'Policyholder & Vehicle', 'District', 'Status', 'Amount', { label: 'Action', align: 'right' }]}>
            {claims.slice(0, 6).map((c) => (
              <tr key={c.id} className="hover:bg-blue-50/30 transition-colors">
                <td className="px-5 py-3 text-sm font-bold text-slate-900">{c.claimNumber}</td>
                <td className="px-5 py-3">
                  <span className="text-sm font-semibold text-slate-800 block">{c.policyholderName}</span>
                  <span className="text-xs text-slate-500">{c.vehicleRegNo}</span>
                </td>
                <td className="px-5 py-3 text-sm text-slate-600">{c.district}</td>
                <td className="px-5 py-3">
                  <div className="flex flex-wrap gap-1">
                    <ClaimStatusBadge status={c.status} />
                    <SuspiciousBadge status={c.suspiciousStatus} />
                  </div>
                </td>
                <td className="px-5 py-3 text-sm font-bold text-slate-900">
                  {c.approvedAmount ? formatRs(c.approvedAmount) : c.recommendedAmount ? formatRs(c.recommendedAmount) : '—'}
                </td>
                <td className="px-5 py-3 text-right">
                  <Link to={`/officer/claims/${c.id}`}>
                    <Button size="sm" variant="secondary">Review</Button>
                  </Link>
                </td>
              </tr>
            ))}
          </DataTable>
        </div>
      </Card>

      {/* Recent Audit Activity (Manager & Admin) */}
      {isManagerOrAdmin && recentLogs.length > 0 && (
        <Card
          title="Recent System Activity"
          subtitle="Latest audited decisions and changes"
          action={
            <Link to="/admin/audit-logs">
              <Button variant="secondary" size="sm">Full Audit Log</Button>
            </Link>
          }
        >
          <div className="space-y-2">
            {recentLogs.map((l) => (
              <div key={l.id} className="flex flex-wrap items-center justify-between gap-2 text-xs p-2.5 rounded-md bg-slate-50 border border-slate-100">
                <div>
                  <span className="font-bold text-slate-900">{l.action}</span>{' '}
                  <span className="text-slate-500">by {l.performedByName}</span>
                  {l.newValue && <span className="text-blue-700 font-semibold"> → {l.newValue}</span>}
                </div>
                <span className="text-[11px] text-slate-400 flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {formatDateTime(l.createdAt)}
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
