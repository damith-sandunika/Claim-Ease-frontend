import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit3, Plus, Printer } from 'lucide-react';
import toast from 'react-hot-toast';
import { policyApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card, DataTable, Spinner } from '../../components/common/UI';
import PageTitleBanner from '../../components/layout/PageTitleBanner';
import { formatRs } from '../../utils/formatCurrency';
import { formatDate } from '../../utils/formatDate';

export default function ManagePoliciesPage() {
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      setPolicies(await policyApi.getAll());
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <Spinner text="Loading policies..." />;

  return (
    <div className="space-y-5">
      <PageTitleBanner
        title="Vehicle Insurance Policies"
        subtitle="Manage insured vehicles, cover types, cover amounts (Rs.), and validity dates"
        actions={
          <Link to="/admin/policies/new">
            <Button size="sm">
              <Plus className="h-4 w-4" /> New Policy
            </Button>
          </Link>
        }
      />

      <Card title={`All Policies (${policies.length})`} noPadding>
        <div className="md:hidden divide-y divide-slate-100">
          {policies.map((p) => (
            <div key={p.id} className="p-4 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-blue-700">{p.policyNumber}</span>
                <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${p.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>{p.status}</span>
              </div>
              <p className="text-sm font-black text-slate-900">{p.vehicleRegNo} • {p.vehicleMake} {p.vehicleModel}</p>
              <p className="text-xs text-slate-500">{p.holderName} ({p.holderNic})</p>
              <div className="flex items-center justify-between pt-1">
                <span className="text-xs font-bold text-slate-800">{formatRs(p.coverAmount)}</span>
                <div className="flex items-center gap-1.5">
                  <a href={`/print/policy/${p.id}/POLICY_CERTIFICATE`} target="_blank" rel="noopener noreferrer" title="Print Policy Certificate">
                    <Button size="sm" variant="secondary" className="px-2.5" aria-label="Print Policy Certificate"><Printer className="w-3.5 h-3.5" /></Button>
                  </a>
                  <Link to={`/admin/policies/${p.id}/edit`}>
                    <Button size="sm" variant="secondary"><Edit3 className="w-3.5 h-3.5" /> Edit</Button>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="hidden md:block">
          <DataTable headers={['Policy #', 'Holder & NIC', 'Vehicle', 'Cover & Limit', 'Validity', 'Status', { label: 'Action', align: 'right' }]}>
            {policies.map((p) => (
              <tr key={p.id} className="hover:bg-blue-50/30 transition-colors">
                <td className="px-5 py-3.5 text-sm font-bold text-blue-700">{p.policyNumber}</td>
                <td className="px-5 py-3.5">
                  <span className="font-semibold text-sm block">{p.holderName}</span>
                  <span className="text-xs text-slate-500">{p.holderNic}</span>
                </td>
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-2.5">
                    {p.vehiclePhotoUrls?.[0] ? (
                      <img
                        src={p.vehiclePhotoUrls[0]}
                        alt={p.vehicleRegNo}
                        className="w-12 h-9 rounded object-cover border border-slate-200 shrink-0"
                      />
                    ) : (
                      <div className="w-12 h-9 rounded bg-slate-100 border border-slate-200 flex items-center justify-center text-[9px] font-bold text-slate-400 shrink-0">
                        N/A
                      </div>
                    )}
                    <div>
                      <span className="font-semibold text-sm block">{p.vehicleRegNo}</span>
                      <span className="text-xs text-slate-500">{p.vehicleMake} {p.vehicleModel} ({p.vehicleType})</span>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3.5">
                  <span className="font-bold text-sm block">{formatRs(p.coverAmount)}</span>
                  <span className="text-xs text-slate-500">{p.coverType.replaceAll('_', ' ')}</span>
                </td>
                <td className="px-5 py-3.5 text-xs text-slate-600">
                  {formatDate(p.startDate)} → {formatDate(p.endDate)}
                </td>
                <td className="px-5 py-3.5">
                  <span className={`px-2 py-0.5 rounded-md text-xs font-bold ${p.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                    {p.status}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <a href={`/print/policy/${p.id}/POLICY_CERTIFICATE`} target="_blank" rel="noopener noreferrer" title="Print Policy Certificate">
                      <Button size="sm" variant="secondary" className="px-2.5" aria-label="Print Policy Certificate"><Printer className="w-3.5 h-3.5" /></Button>
                    </a>
                    <Link to={`/admin/policies/${p.id}/edit`}>
                      <Button size="sm" variant="secondary"><Edit3 className="w-3.5 h-3.5" /> Edit</Button>
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </DataTable>
        </div>
      </Card>
    </div>
  );
}
