import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Wrench } from 'lucide-react';
import toast from 'react-hot-toast';
import { estimateApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card, EmptyState, Spinner } from '../../components/common/UI';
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
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Garage Portal</h1>
        <p className="text-sm text-slate-500">Submit standardized itemized repair estimates and final repair bills.</p>
      </div>

      <Card title={`Estimate Requests & Approved Jobs (${estimates.length})`}>
        {estimates.length === 0 ? (
          <EmptyState icon={Wrench} title="No estimate requests yet" description="When a claims officer invites your garage to quote on a claim, it will appear here." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="pb-3 pr-4">Claim #</th>
                  <th className="pb-3 pr-4">Estimate Status</th>
                  <th className="pb-3 pr-4">Total Quoted</th>
                  <th className="pb-3 pr-4">Est. Days</th>
                  <th className="pb-3 pr-4">Requested</th>
                  <th className="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {estimates.map((e) => (
                  <tr key={e.id} className="hover:bg-slate-50">
                    <td className="py-3.5 pr-4 font-semibold text-slate-900">{e.claimNumber}</td>
                    <td className="py-3.5 pr-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        e.status === 'SELECTED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : e.status === 'SUBMITTED'
                          ? 'bg-indigo-100 text-indigo-800'
                          : e.status === 'NOT_SELECTED'
                          ? 'bg-slate-100 text-slate-500'
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {e.status.replaceAll('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3.5 pr-4 font-medium">{e.totalAmount ? formatRs(e.totalAmount) : 'Not submitted'}</td>
                    <td className="py-3.5 pr-4">{e.estimatedDays ? `${e.estimatedDays} days` : '—'}</td>
                    <td className="py-3.5 pr-4 text-xs text-slate-500">{formatDateTime(e.requestedAt)}</td>
                    <td className="py-3.5 text-right space-x-2">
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
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
