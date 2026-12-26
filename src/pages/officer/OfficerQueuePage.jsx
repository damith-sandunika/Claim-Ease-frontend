import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, Filter } from 'lucide-react';
import toast from 'react-hot-toast';
import { claimApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card, DataTable, EmptyState, Spinner } from '../../components/common/UI';
import { ClaimStatusBadge, SuspiciousBadge } from '../../components/claims/ClaimBadges';
import PageTitleBanner from '../../components/layout/PageTitleBanner';
import { CLAIM_STATUSES } from '../../utils/constants';
import { SRI_LANKA_DISTRICTS } from '../../utils/sriLankaDistricts';
import { formatRs } from '../../utils/formatCurrency';
import { formatDate } from '../../utils/formatDate';

export default function OfficerQueuePage() {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [districtFilter, setDistrictFilter] = useState('');
  const [suspiciousOnly, setSuspiciousOnly] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusFilter) params.status = statusFilter;
      if (districtFilter) params.district = districtFilter;
      if (suspiciousOnly) params.suspiciousOnly = true;
      setClaims(await claimApi.list(params));
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [statusFilter, districtFilter, suspiciousOnly]);

  return (
    <div className="space-y-5">
      <PageTitleBanner
        title="Claims Management Queue"
        subtitle="Review policy validity, compare garage estimates, flag suspicious claims, and process settlements"
      />

      <Card>
        <div className="flex flex-wrap items-center gap-3">
          <Filter className="h-4 w-4 text-slate-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
          >
            <option value="">All Statuses</option>
            {CLAIM_STATUSES.map((s) => <option key={s} value={s}>{s.replaceAll('_', ' ')}</option>)}
          </select>

          <select
            value={districtFilter}
            onChange={(e) => setDistrictFilter(e.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
          >
            <option value="">All Districts</option>
            {SRI_LANKA_DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>

          <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer ml-1">
            <input
              type="checkbox"
              checked={suspiciousOnly}
              onChange={(e) => setSuspiciousOnly(e.target.checked)}
              className="rounded border-slate-300 text-indigo-600"
            />
            Suspicious only
          </label>
        </div>
      </Card>

      <Card title={`Claims (${claims.length})`} noPadding>
        {loading ? (
          <Spinner />
        ) : claims.length === 0 ? (
          <EmptyState icon={ClipboardList} title="No matching claims" description="Try clearing your filters." />
        ) : (
          <>
            <div className="md:hidden divide-y divide-slate-100">
              {claims.map((c) => (
                <div key={c.id} className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-black text-slate-900">{c.claimNumber}</p>
                      <p className="text-xs text-slate-500">{c.policyholderName} • {c.vehicleRegNo}</p>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      c.policyCheckPassed ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                    }`}>{c.policyCheckPassed ? 'VALID' : 'FAILED'}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <ClaimStatusBadge status={c.status} />
                    <SuspiciousBadge status={c.suspiciousStatus} />
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-xs font-bold text-slate-800">
                      {c.district} • {c.approvedAmount ? formatRs(c.approvedAmount) : c.recommendedAmount ? formatRs(c.recommendedAmount) : '—'}
                    </span>
                    <Link to={`/officer/claims/${c.id}`}>
                      <Button size="sm">Review</Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
            <div className="hidden md:block">
              <DataTable headers={['Claim #', 'Policyholder & Vehicle', 'District', 'Policy Check', 'Status', 'Amount', { label: 'Review', align: 'right' }]}>
                {claims.map((c) => (
                  <tr key={c.id} className="hover:bg-blue-50/30 transition-colors">
                    <td className="px-5 py-3.5">
                      <span className="font-bold text-slate-900 block text-sm">{c.claimNumber}</span>
                      <span className="text-[11px] text-slate-400">{formatDate(c.createdAt)}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="font-semibold text-slate-800 block text-sm">{c.policyholderName}</span>
                      <span className="text-xs text-slate-500">{c.vehicleRegNo} • {c.vehicleType}</span>
                    </td>
                    <td className="px-5 py-3.5 text-sm text-slate-600">{c.district}</td>
                    <td className="px-5 py-3.5">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                        c.policyCheckPassed ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                      }`}>
                        {c.policyCheckPassed ? 'VALID' : 'FAILED'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex flex-wrap gap-1">
                        <ClaimStatusBadge status={c.status} />
                        <SuspiciousBadge status={c.suspiciousStatus} />
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-sm font-bold text-slate-900">
                      {c.approvedAmount ? formatRs(c.approvedAmount) : c.recommendedAmount ? formatRs(c.recommendedAmount) : '—'}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Link to={`/officer/claims/${c.id}`}>
                        <Button size="sm">Review</Button>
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
