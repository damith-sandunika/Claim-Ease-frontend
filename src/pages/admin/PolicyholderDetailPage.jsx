import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { adminApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card, DataTable, Spinner } from '../../components/common/UI';
import { ClaimStatusBadge } from '../../components/claims/ClaimBadges';
import PageTitleBanner from '../../components/layout/PageTitleBanner';
import { formatRs } from '../../utils/formatCurrency';
import { formatDate } from '../../utils/formatDate';

export default function PolicyholderDetailPage() {
  const { id } = useParams();
  const [holder, setHolder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi
      .getPolicyholderDetail(id)
      .then(setHolder)
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Spinner text="Loading policyholder profile..." />;
  if (!holder) return null;

  return (
    <div className="space-y-5">
      <PageTitleBanner
        title={holder.fullName}
        subtitle={`NIC: ${holder.nicNumber || '—'} • ${holder.email} • ${holder.phone}`}
        backHref="/admin/policyholders"
      />

      <Card title={`Linked Vehicle Policies (${holder.policies.length})`} noPadding>
        {holder.policies.length === 0 ? (
          <p className="p-6 text-xs text-slate-500">No policies linked to this policyholder yet.</p>
        ) : (
          <DataTable headers={['Policy #', 'Vehicle', 'Type & Cover', 'Sum Insured', 'Validity', 'Status']}>
            {holder.policies.map((p) => (
              <tr key={p.id} className="hover:bg-blue-50/30">
                <td className="px-5 py-3 text-sm font-bold text-blue-700">{p.policyNumber}</td>
                <td className="px-5 py-3 text-sm font-semibold">{p.vehicleRegNo} ({p.vehicleMake} {p.vehicleModel})</td>
                <td className="px-5 py-3 text-xs text-slate-600">{p.vehicleType} • {p.coverType}</td>
                <td className="px-5 py-3 text-sm font-bold">{formatRs(p.coverAmount)}</td>
                <td className="px-5 py-3 text-xs text-slate-600">{formatDate(p.startDate)} → {formatDate(p.endDate)}</td>
                <td className="px-5 py-3 text-xs font-bold">{p.status}</td>
              </tr>
            ))}
          </DataTable>
        )}
      </Card>

      <Card title={`Claim History (${holder.claims.length})`} noPadding>
        {holder.claims.length === 0 ? (
          <p className="p-6 text-xs text-slate-500">No claims submitted by this policyholder.</p>
        ) : (
          <DataTable headers={['Claim #', 'Vehicle', 'District', 'Status', 'Approved Amount', { label: 'Action', align: 'right' }]}>
            {holder.claims.map((c) => (
              <tr key={c.id} className="hover:bg-blue-50/30">
                <td className="px-5 py-3 text-sm font-bold text-slate-900">{c.claimNumber}</td>
                <td className="px-5 py-3 text-sm text-slate-600">{c.vehicleRegNo}</td>
                <td className="px-5 py-3 text-sm text-slate-600">{c.district}</td>
                <td className="px-5 py-3"><ClaimStatusBadge status={c.status} /></td>
                <td className="px-5 py-3 text-sm font-bold">{c.approvedAmount ? formatRs(c.approvedAmount) : '—'}</td>
                <td className="px-5 py-3 text-right">
                  <Link to={`/officer/claims/${c.id}`}>
                    <Button size="sm" variant="secondary">Inspect</Button>
                  </Link>
                </td>
              </tr>
            ))}
          </DataTable>
        )}
      </Card>
    </div>
  );
}
