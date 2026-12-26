import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, ClipboardList, Clock, MapPin, Printer } from 'lucide-react';
import toast from 'react-hot-toast';
import { claimApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card, EmptyState, Spinner, StatCard } from '../../components/common/UI';
import { ClaimStatusBadge, SuspiciousBadge } from '../../components/claims/ClaimBadges';
import PageTitleBanner from '../../components/layout/PageTitleBanner';
import { formatDateTime } from '../../utils/formatDate';

export default function AssessorDashboardPage() {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    claimApi
      .list()
      .then(setCases)
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner text="Loading assessor dashboard..." />;

  const pending = cases.filter((c) => c.status === 'ASSESSOR_ASSIGNED');
  const completed = cases.filter((c) => c.status !== 'ASSESSOR_ASSIGNED' && c.status !== 'REPORTED');
  const flagged = cases.filter((c) => c.suspiciousStatus === 'FLAGGED');

  return (
    <div className="space-y-5 w-full">
      <PageTitleBanner
        title="Field Officer Dashboard"
        subtitle="Overview of your assigned accident inspections, pending site visits, and submitted reports"
        hideBack
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard label="Pending Inspections" value={pending.length} subtext="Awaiting site report" icon={Clock} accent="amber" />
        <StatCard label="Completed Reports" value={completed.length} subtext="Submitted inspections" icon={CheckCircle2} accent="emerald" />
        <StatCard label="Total Assigned" value={cases.length} subtext="All-time cases" icon={ClipboardList} accent="blue" />
        <StatCard label="Flagged Suspicious" value={flagged.length} subtext="Under manager review" icon={AlertTriangle} accent="rose" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card
          title={`Pending Site Inspections (${pending.length})`}
          subtitle="Cases waiting for your on-site inspection report and photos"
          action={
            <Link to="/assessor/pending">
              <Button size="sm" variant="secondary">View All</Button>
            </Link>
          }
        >
          {pending.length === 0 ? (
            <EmptyState icon={CheckCircle2} title="All caught up!" description="No pending site inspections at the moment." />
          ) : (
            <div className="space-y-3">
              {pending.slice(0, 5).map((c) => (
                <div key={c.id} className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/60 hover:border-blue-300 transition-colors flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {c.vehicleImageUrl && (
                      <img src={c.vehicleImageUrl} alt={c.vehicleRegNo} className="w-12 h-12 rounded-md object-cover border border-slate-200 shrink-0" />
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-sm text-slate-900">{c.claimNumber}</span>
                        <ClaimStatusBadge status={c.status} />
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5">{c.vehicleRegNo} • {c.policyholderName}</p>
                      <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-1">
                        <MapPin className="w-3 h-3 text-blue-600 shrink-0" /> {c.locationAddress}, {c.district}
                      </p>
                    </div>
                  </div>
                  <Link to={`/assessor/cases/${c.id}`}>
                    <Button size="sm">Inspect</Button>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card
          title={`Recent Completed Reports (${completed.length})`}
          subtitle="Submitted site assessments with printable inspection reports"
          action={
            <Link to="/assessor/completed">
              <Button size="sm" variant="secondary">View All</Button>
            </Link>
          }
        >
          {completed.length === 0 ? (
            <EmptyState icon={ClipboardList} title="No completed reports yet" description="Reports you submit will appear here." />
          ) : (
            <div className="space-y-3">
              {completed.slice(0, 5).map((c) => (
                <div key={c.id} className="p-3.5 rounded-lg border border-slate-200 bg-white flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-sm text-slate-900">{c.claimNumber}</span>
                      <ClaimStatusBadge status={c.status} />
                      <SuspiciousBadge status={c.suspiciousStatus} />
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5">{c.vehicleRegNo} • {c.district}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">{formatDateTime(c.accidentDate)}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <a href={`/print/claim/${c.id}/ASSESSOR_REPORT`} target="_blank" rel="noopener noreferrer" title="Print Inspection Report">
                      <Button size="sm" variant="secondary" className="px-2.5"><Printer className="w-3.5 h-3.5" /></Button>
                    </a>
                    <Link to={`/assessor/cases/${c.id}`}>
                      <Button size="sm" variant="secondary">View</Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
