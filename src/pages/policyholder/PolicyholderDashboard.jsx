import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Car, CheckCircle2, FilePlus2, FileText, Link2, Shield } from 'lucide-react';
import toast from 'react-hot-toast';
import { claimApi, policyApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card, DataTable, EmptyState, Spinner, StatCard } from '../../components/common/UI';
import { ClaimStatusBadge, SuspiciousBadge } from '../../components/claims/ClaimBadges';
import PageTitleBanner from '../../components/layout/PageTitleBanner';
import { formatRs } from '../../utils/formatCurrency';
import { formatDate } from '../../utils/formatDate';

export default function PolicyholderDashboard() {
  const [policies, setPolicies] = useState([]);
  const [expiring, setExpiring] = useState([]);
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([policyApi.getMy(), policyApi.getExpiring(30), claimApi.list()])
      .then(([p, exp, c]) => {
        setPolicies(p);
        setExpiring(exp || []);
        setClaims(c);
      })
      .catch((err) => toast.error(getErrorMessage(err, 'Failed to load dashboard')))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner text="Loading your policies & claims..." />;

  const activeClaims = claims.filter((c) => c.status !== 'PAID' && c.status !== 'REJECTED').length;
  const settledClaims = claims.filter((c) => c.status === 'PAID').length;

  return (
    <div className="space-y-5">
      <PageTitleBanner
        title="Policyholder Dashboard"
        subtitle="Manage your insured vehicles, report accidents, and track claims in real time"
        hideBack
        actions={
          <>
            <Link to="/policies/link">
              <Button variant="secondary" size="sm">
                <Link2 className="h-4 w-4" /> Link Policy
              </Button>
            </Link>
            <Link to="/claims/new">
              <Button size="sm">
                <FilePlus2 className="h-4 w-4" /> Report Accident
              </Button>
            </Link>
          </>
        }
      />

      {expiring.length > 0 && (
        <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-300 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-xs text-amber-900">
            <strong className="block text-sm">Policy Renewal Reminder</strong>
            {expiring.map((p) => (
              <p key={p.id} className="mt-0.5">
                Policy <strong>{p.policyNumber}</strong> ({p.vehicleRegNo}) expires on <strong>{formatDate(p.endDate)}</strong>. Renew soon to avoid coverage gaps.
              </p>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
        <StatCard label="Linked Policies" value={policies.length} icon={Shield} accent="blue" />
        <StatCard label="Active Claims" value={activeClaims} icon={FileText} accent="amber" />
        <StatCard label="Settled Claims" value={settledClaims} icon={CheckCircle2} accent="emerald" />
      </div>

      <Card title="My Insured Vehicles" subtitle="Policies linked to your account">
        {policies.length === 0 ? (
          <EmptyState
            icon={Car}
            title="No policies linked yet"
            description="Link your vehicle insurance policy using your policy number, vehicle registration, and NIC."
            action={
              <Link to="/policies/link">
                <Button size="sm">Link Your First Policy</Button>
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {policies.map((p) => (
              <div
                key={p.id}
                className="p-4 rounded-xl border border-slate-200/90 hover:border-blue-300 transition-all bg-gradient-to-br from-white to-slate-50/70 shadow-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-[11px] font-extrabold text-blue-600 uppercase tracking-wider">
                      {p.policyNumber}
                    </span>
                    <h3 className="text-sm sm:text-base font-black text-slate-900 mt-0.5 truncate">
                      {p.vehicleRegNo} — {p.vehicleMake} {p.vehicleModel} ({p.vehicleYear})
                    </h3>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold shrink-0 ${
                      p.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                    }`}
                  >
                    {p.status}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 mt-3.5 pt-3 border-t border-slate-100 text-xs text-slate-600">
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Cover Type</span>
                    <span className="font-semibold text-slate-800">{p.coverType.replaceAll('_', ' ')}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Sum Insured</span>
                    <strong className="text-slate-900">{formatRs(p.coverAmount)}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Valid Period</span>
                    <span>{formatDate(p.startDate)} – {formatDate(p.endDate)}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Excess</span>
                    <span>{formatRs(p.excessAmount)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card title="My Claims" subtitle="Click any claim to view full progress timeline" noPadding>
        {claims.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No claims filed"
            description="If you meet with an accident, report it online to get an assessor dispatched immediately."
          />
        ) : (
          <>
            {/* Mobile Card List */}
            <div className="md:hidden divide-y divide-slate-100">
              {claims.map((c) => (
                <div key={c.id} className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-black text-slate-900">{c.claimNumber}</p>
                      <p className="text-xs text-slate-500">{c.vehicleRegNo} • {c.district}</p>
                    </div>
                    <ClaimStatusBadge status={c.status} />
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-xs font-bold text-slate-700">
                      {c.approvedAmount ? formatRs(c.approvedAmount) : 'Pending assessment'}
                    </span>
                    <Link to={`/claims/${c.id}`}>
                      <Button variant="secondary" size="sm">Track Claim</Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block">
              <DataTable
                headers={[
                  'Claim #',
                  'Vehicle',
                  'District',
                  'Status',
                  'Approved Amount',
                  { label: 'Action', align: 'right' },
                ]}
              >
                {claims.map((c) => (
                  <tr key={c.id} className="hover:bg-blue-50/30 transition-colors">
                    <td className="px-5 py-3.5 text-sm font-bold text-slate-900">{c.claimNumber}</td>
                    <td className="px-5 py-3.5 text-sm text-slate-600">{c.vehicleRegNo}</td>
                    <td className="px-5 py-3.5 text-sm text-slate-600">{c.district}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex flex-wrap gap-1.5">
                        <ClaimStatusBadge status={c.status} />
                        <SuspiciousBadge status={c.suspiciousStatus} />
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-sm font-bold text-slate-900">
                      {c.approvedAmount ? formatRs(c.approvedAmount) : '—'}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Link to={`/claims/${c.id}`}>
                        <Button variant="secondary" size="sm">Track</Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </DataTable>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}
