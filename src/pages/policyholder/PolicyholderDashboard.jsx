import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Car, CheckCircle2, FilePlus2, FileText, Link2, Shield } from 'lucide-react';
import toast from 'react-hot-toast';
import { claimApi, policyApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card, EmptyState, Spinner, StatCard } from '../../components/common/UI';
import { ClaimStatusBadge, SuspiciousBadge } from '../../components/claims/ClaimBadges';
import { formatRs } from '../../utils/formatCurrency';
import { formatDate } from '../../utils/formatDate';

export default function PolicyholderDashboard() {
  const [policies, setPolicies] = useState([]);
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([policyApi.getMy(), claimApi.list()])
      .then(([p, c]) => {
        setPolicies(p);
        setClaims(c);
      })
      .catch((err) => toast.error(getErrorMessage(err, 'Failed to load dashboard')))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner text="Loading your policies & claims..." />;

  const activeClaims = claims.filter((c) => c.status !== 'PAID' && c.status !== 'REJECTED').length;
  const settledClaims = claims.filter((c) => c.status === 'PAID').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Policyholder Dashboard</h1>
          <p className="text-sm text-slate-500 mt-0.5">Manage your insured vehicles, report accidents, and track claims in real time.</p>
        </div>
        <div className="flex gap-2.5">
          <Link to="/policies/link">
            <Button variant="secondary">
              <Link2 className="h-4 w-4" /> Link Policy
            </Button>
          </Link>
          <Link to="/claims/new">
            <Button>
              <FilePlus2 className="h-4 w-4" /> Report Accident
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Linked Policies" value={policies.length} icon={Shield} accent="indigo" />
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {policies.map((p) => (
              <div key={p.id} className="p-4 rounded-2xl border border-slate-200 hover:border-indigo-300 transition-colors bg-slate-50/50">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-xs font-semibold text-indigo-600">{p.policyNumber}</span>
                    <h3 className="text-base font-bold text-slate-900 mt-0.5">
                      {p.vehicleRegNo} — {p.vehicleMake} {p.vehicleModel} ({p.vehicleYear})
                    </h3>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                    p.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                  }`}>
                    {p.status}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 mt-4 text-xs text-slate-600">
                  <div><span className="text-slate-400">Cover:</span> {p.coverType.replaceAll('_', ' ')}</div>
                  <div><span className="text-slate-400">Sum Insured:</span> <strong className="text-slate-900">{formatRs(p.coverAmount)}</strong></div>
                  <div><span className="text-slate-400">Valid:</span> {formatDate(p.startDate)} – {formatDate(p.endDate)}</div>
                  <div><span className="text-slate-400">Excess:</span> {formatRs(p.excessAmount)}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card title="My Claims" subtitle="Click any claim to view full progress timeline">
        {claims.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No claims filed"
            description="If you meet with an accident, report it online to get an assessor dispatched immediately."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="pb-3 pr-4">Claim #</th>
                  <th className="pb-3 pr-4">Vehicle</th>
                  <th className="pb-3 pr-4">District</th>
                  <th className="pb-3 pr-4">Status</th>
                  <th className="pb-3 pr-4">Approved</th>
                  <th className="pb-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {claims.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className="py-3.5 pr-4 font-semibold text-slate-900">{c.claimNumber}</td>
                    <td className="py-3.5 pr-4 text-slate-600">{c.vehicleRegNo}</td>
                    <td className="py-3.5 pr-4 text-slate-600">{c.district}</td>
                    <td className="py-3.5 pr-4">
                      <div className="flex flex-wrap gap-1.5">
                        <ClaimStatusBadge status={c.status} />
                        <SuspiciousBadge status={c.suspiciousStatus} />
                      </div>
                    </td>
                    <td className="py-3.5 pr-4 font-medium text-slate-900">
                      {c.approvedAmount ? formatRs(c.approvedAmount) : '—'}
                    </td>
                    <td className="py-3.5 text-right">
                      <Link to={`/claims/${c.id}`}>
                        <Button variant="secondary" size="sm">Track</Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
