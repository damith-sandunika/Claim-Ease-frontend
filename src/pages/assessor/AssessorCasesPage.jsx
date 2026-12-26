import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, MapPin, Printer, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { claimApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card, EmptyState, Spinner } from '../../components/common/UI';
import { ClaimStatusBadge, SuspiciousBadge } from '../../components/claims/ClaimBadges';
import PageTitleBanner from '../../components/layout/PageTitleBanner';
import { formatDateTime } from '../../utils/formatDate';

const MODE_META = {
  all: {
    title: 'All Assigned Cases',
    subtitle: 'Complete list of accident cases assigned to you',
  },
  pending: {
    title: 'Pending Site Inspections',
    subtitle: 'Accident cases awaiting your on-site inspection report and photographs',
  },
  completed: {
    title: 'Completed Inspection Reports',
    subtitle: 'Cases where you have already submitted your site inspection report',
  },
};

export default function AssessorCasesPage({ mode = 'all' }) {
  const [cases, setCases] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const list = await claimApi.list();
      setCases(list || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <Spinner text="Loading assigned cases..." />;

  const meta = MODE_META[mode] || MODE_META.all;
  const filteredByMode = cases.filter((c) => {
    if (mode === 'pending') return c.status === 'ASSESSOR_ASSIGNED';
    if (mode === 'completed') return c.status !== 'ASSESSOR_ASSIGNED' && c.status !== 'REPORTED';
    return true;
  });

  const q = search.trim().toLowerCase();
  const visible = q
    ? filteredByMode.filter(
        (c) =>
          c.claimNumber?.toLowerCase().includes(q) ||
          c.vehicleRegNo?.toLowerCase().includes(q) ||
          c.policyholderName?.toLowerCase().includes(q) ||
          c.district?.toLowerCase().includes(q) ||
          c.locationAddress?.toLowerCase().includes(q)
      )
    : filteredByMode;

  return (
    <div className="space-y-5 w-full">
      <PageTitleBanner
        title={meta.title}
        subtitle={meta.subtitle}
        hideBack
        actions={
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search claim, vehicle, district..."
              className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-1.5 text-xs focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
        }
      />

      <Card title={`${meta.title} (${visible.length})`}>
        {visible.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title="No matching cases"
            description={
              mode === 'pending'
                ? 'You have no pending site inspections right now.'
                : 'Assigned accident cases will appear here.'
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {visible.map((c) => (
              <div
                key={c.id}
                className="p-4 rounded-lg border border-slate-200 bg-white hover:border-blue-300 transition-colors flex flex-col justify-between gap-3"
              >
                <div className="space-y-2.5">
                  {c.vehicleImageUrl && (
                    <img src={c.vehicleImageUrl} alt={c.vehicleRegNo} className="w-full h-32 rounded-md object-cover border border-slate-200" />
                  )}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-base font-extrabold text-slate-900">{c.claimNumber}</h3>
                      <p className="text-xs text-slate-500">{c.vehicleRegNo} • {c.policyholderName}</p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <ClaimStatusBadge status={c.status} />
                      <SuspiciousBadge status={c.suspiciousStatus} />
                    </div>
                  </div>
                  <div className="text-xs text-slate-600 flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-blue-600 shrink-0" />
                    <span className="truncate">{c.locationAddress}, {c.district}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2.5 border-t border-slate-100">
                  <span className="text-[11px] text-slate-400">{formatDateTime(c.accidentDate)}</span>
                  <div className="flex items-center gap-1.5">
                    {c.status !== 'ASSESSOR_ASSIGNED' && (
                      <a
                        href={`/print/claim/${c.id}/ASSESSOR_REPORT`}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Print Inspection Report"
                      >
                        <Button size="sm" variant="secondary" className="px-2.5">
                          <Printer className="w-3.5 h-3.5" />
                        </Button>
                      </a>
                    )}
                    <Link to={`/assessor/cases/${c.id}`}>
                      <Button size="sm">{c.status === 'ASSESSOR_ASSIGNED' ? 'Inspect' : 'Open'}</Button>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
