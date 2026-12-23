import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Printer, Search, Wrench } from 'lucide-react';
import toast from 'react-hot-toast';
import { estimateApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card, DataTable, EmptyState, Spinner } from '../../components/common/UI';
import PageTitleBanner from '../../components/layout/PageTitleBanner';
import { formatRs } from '../../utils/formatCurrency';
import { formatDateTime } from '../../utils/formatDate';

const MODE_META = {
  all: {
    title: 'All Estimate Requests & Jobs',
    subtitle: 'Complete history of repair estimate invitations, submitted quotes, and awarded jobs',
  },
  pending: {
    title: 'Pending Quote Requests',
    subtitle: 'New accident repair invitations awaiting your itemized quotation',
  },
  awarded: {
    title: 'Awarded Repair Jobs',
    subtitle: 'Approved repairs — print work orders and submit final repair invoices',
  },
};

export default function GarageRequestsPage({ mode = 'all' }) {
  const [estimates, setEstimates] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    estimateApi
      .getMyEstimates()
      .then((list) => setEstimates(list || []))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner text="Loading garage jobs..." />;

  const meta = MODE_META[mode] || MODE_META.all;
  const byMode = estimates.filter((e) => {
    if (mode === 'pending') return e.status === 'REQUESTED' || e.status === 'SUBMITTED';
    if (mode === 'awarded') return e.status === 'SELECTED';
    return true;
  });

  const q = search.trim().toLowerCase();
  const visible = q
    ? byMode.filter(
        (e) =>
          e.claimNumber?.toLowerCase().includes(q) ||
          e.status?.toLowerCase().includes(q)
      )
    : byMode;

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
              placeholder="Search claim number..."
              className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-1.5 text-xs focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
        }
      />

      <Card title={`${meta.title} (${visible.length})`} noPadding>
        {visible.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={Wrench}
              title="No matching jobs"
              description="When a claims officer invites your garage to quote or approves a job, it will appear here."
            />
          </div>
        ) : (
          <>
            {/* Mobile Cards */}
            <div className="md:hidden divide-y divide-slate-100">
              {visible.map((e) => (
                <div key={e.id} className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-black text-slate-900">{e.claimNumber}</p>
                      <p className="text-xs text-slate-500">{formatDateTime(e.requestedAt)}</p>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
                        e.status === 'SELECTED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : e.status === 'SUBMITTED'
                          ? 'bg-blue-100 text-blue-800'
                          : e.status === 'NOT_SELECTED'
                          ? 'bg-slate-100 text-slate-500'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {e.status.replaceAll('_', ' ')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-xs font-bold text-slate-800">
                      {e.totalAmount ? formatRs(e.totalAmount) : 'Quote pending'}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {e.status !== 'SELECTED' && e.status !== 'NOT_SELECTED' && (
                        <Link to={`/garage/claims/${e.claimId}/estimate`}>
                          <Button size="sm">{e.status === 'SUBMITTED' ? 'Update' : 'Quote'}</Button>
                        </Link>
                      )}
                      {e.status === 'SELECTED' && (
                        <>
                          <a href={`/print/claim/${e.claimId}/GARAGE_WORK_ORDER`} target="_blank" rel="noopener noreferrer" title="Print Work Order">
                            <Button size="sm" variant="secondary" className="px-2.5"><Printer className="w-3.5 h-3.5" /></Button>
                          </a>
                          <Link to={`/garage/claims/${e.claimId}/final-bill`}>
                            <Button size="sm" variant="success">Final Bill</Button>
                          </Link>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block">
              <DataTable headers={['Claim #', 'Estimate Status', 'Total Quoted', 'Est. Days', 'Requested', { label: 'Actions', align: 'right' }]}>
                {visible.map((e) => (
                  <tr key={e.id} className="hover:bg-blue-50/30 transition-colors">
                    <td className="px-5 py-3.5 text-sm font-bold text-slate-900">{e.claimNumber}</td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`px-2 py-0.5 rounded-md text-xs font-bold ${
                          e.status === 'SELECTED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : e.status === 'SUBMITTED'
                            ? 'bg-blue-100 text-blue-800'
                            : e.status === 'NOT_SELECTED'
                            ? 'bg-slate-100 text-slate-500'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {e.status.replaceAll('_', ' ')}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-sm font-bold text-slate-800">
                      {e.totalAmount ? formatRs(e.totalAmount) : 'Not submitted'}
                    </td>
                    <td className="px-5 py-3.5 text-sm text-slate-600">
                      {e.estimatedDays ? `${e.estimatedDays} days` : '—'}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">{formatDateTime(e.requestedAt)}</td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {e.status !== 'SELECTED' && e.status !== 'NOT_SELECTED' && (
                          <Link to={`/garage/claims/${e.claimId}/estimate`}>
                            <Button size="sm">{e.status === 'SUBMITTED' ? 'Update Quote' : 'Submit Quote'}</Button>
                          </Link>
                        )}
                        {e.status === 'SELECTED' && (
                          <>
                            <a href={`/print/claim/${e.claimId}/GARAGE_WORK_ORDER`} target="_blank" rel="noopener noreferrer" title="Print Work Order">
                              <Button size="sm" variant="secondary" className="px-2.5"><Printer className="w-3.5 h-3.5" /></Button>
                            </a>
                            <Link to={`/garage/claims/${e.claimId}/final-bill`}>
                              <Button size="sm" variant="success">Submit Final Bill</Button>
                            </Link>
                          </>
                        )}
                      </div>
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
