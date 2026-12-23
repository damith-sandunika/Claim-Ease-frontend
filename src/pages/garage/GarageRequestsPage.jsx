import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Wrench } from 'lucide-react';
import toast from 'react-hot-toast';
import { estimateApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card, DataTable, EmptyState, Spinner } from '../../components/common/UI';
import PageTitleBanner from '../../components/layout/PageTitleBanner';
import { formatRs } from '../../utils/formatCurrency';
import { formatDateTime } from '../../utils/formatDate';

export default function GarageRequestsPage() {
  const [estimates, setEstimates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    estimateApi
      .getMyEstimates()
      .then(setEstimates)
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner text="Loading garage requests..." />;

  return (
    <div className="space-y-5">
      <PageTitleBanner
        title="Garage Portal"
        subtitle="Submit standardized itemized repair estimates and final repair bills"
        hideBack
      />

      <Card title={`Estimate Requests & Approved Jobs (${estimates.length})`} noPadding>
        {estimates.length === 0 ? (
          <EmptyState icon={Wrench} title="No estimate requests yet" description="When a claims officer invites your garage to quote on a claim, it will appear here." />
        ) : (
          <>
            <div className="md:hidden divide-y divide-slate-100">
              {estimates.map((e) => (
                <div key={e.id} className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-black text-slate-900">{e.claimNumber}</p>
                      <p className="text-xs text-slate-500">{formatDateTime(e.requestedAt)}</p>
                    </div>
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                      e.status === 'SELECTED' ? 'bg-emerald-100 text-emerald-800'
                      : e.status === 'SUBMITTED' ? 'bg-blue-100 text-blue-800'
                      : e.status === 'NOT_SELECTED' ? 'bg-slate-100 text-slate-500'
                      : 'bg-amber-100 text-amber-800'
                    }`}>{e.status.replaceAll('_', ' ')}</span>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-xs font-bold text-slate-800">{e.totalAmount ? formatRs(e.totalAmount) : 'Quote pending'}</span>
                    <div className="space-x-2">
                      {e.status !== 'SELECTED' && e.status !== 'NOT_SELECTED' && (
                        <Link to={`/garage/claims/${e.claimId}/estimate`}><Button size="sm">{e.status === 'SUBMITTED' ? 'Update' : 'Submit Quote'}</Button></Link>
                      )}
                      {e.status === 'SELECTED' && (
                        <Link to={`/garage/claims/${e.claimId}/final-bill`}><Button size="sm" variant="success">Final Bill</Button></Link>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="hidden md:block">
              <DataTable headers={['Claim #', 'Estimate Status', 'Total Quoted', 'Est. Days', 'Requested', { label: 'Actions', align: 'right' }]}>
                {estimates.map((e) => (
                  <tr key={e.id} className="hover:bg-blue-50/30 transition-colors">
                    <td className="px-5 py-3.5 text-sm font-bold text-slate-900">{e.claimNumber}</td>
                    <td className="px-5 py-3.5">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                        e.status === 'SELECTED' ? 'bg-emerald-100 text-emerald-800'
                        : e.status === 'SUBMITTED' ? 'bg-blue-100 text-blue-800'
                        : e.status === 'NOT_SELECTED' ? 'bg-slate-100 text-slate-500'
                        : 'bg-amber-100 text-amber-800'
                      }`}>{e.status.replaceAll('_', ' ')}</span>
                    </td>
                    <td className="px-5 py-3.5 text-sm font-bold text-slate-800">{e.totalAmount ? formatRs(e.totalAmount) : 'Not submitted'}</td>
                    <td className="px-5 py-3.5 text-sm text-slate-600">{e.estimatedDays ? `${e.estimatedDays} days` : '—'}</td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">{formatDateTime(e.requestedAt)}</td>
                    <td className="px-5 py-3.5 text-right space-x-2">
                      {e.status !== 'SELECTED' && e.status !== 'NOT_SELECTED' && (
                        <Link to={`/garage/claims/${e.claimId}/estimate`}>
                          <Button size="sm">{e.status === 'SUBMITTED' ? 'Update Quote' : 'Submit Quote'}</Button>
                        </Link>
                      )}
                      {e.status === 'SELECTED' && (
                        <Link to={`/garage/claims/${e.claimId}/final-bill`}>
                          <Button size="sm" variant="success">Submit Final Bill</Button>
                        </Link>
                      )}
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
