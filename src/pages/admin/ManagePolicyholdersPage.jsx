import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card, DataTable, Spinner } from '../../components/common/UI';
import PageTitleBanner from '../../components/layout/PageTitleBanner';

export default function ManagePolicyholdersPage() {
  const [holders, setHolders] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      setHolders(await adminApi.listPolicyholders());
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const toggleStatus = async (h) => {
    try {
      await adminApi.updateUserStatus(h.id, !h.isActive);
      toast.success(`Policyholder ${h.isActive ? 'deactivated' : 'activated'}`);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <Spinner text="Loading policyholders..." />;

  return (
    <div className="space-y-5">
      <PageTitleBanner
        title="Policyholders"
        subtitle="Insured customers, NIC numbers, linked vehicle policies, and claim counts"
        actions={
          <Link to="/admin/policyholders/new">
            <Button size="sm">
              <UserPlus className="w-4 h-4" /> Add Policyholder
            </Button>
          </Link>
        }
      />

      <Card title={`Registered Policyholders (${holders.length})`} noPadding>
        <div className="md:hidden divide-y divide-slate-100">
          {holders.map((h) => (
            <div key={h.id} className="p-4 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  {h.profileImageUrl ? (
                    <img src={h.profileImageUrl} alt={h.fullName} className="w-9 h-9 rounded-full object-cover border border-slate-200 shrink-0" />
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 font-bold text-xs flex items-center justify-center shrink-0">
                      {h.fullName?.charAt(0)?.toUpperCase() || 'P'}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-black text-slate-900 truncate">{h.fullName}</p>
                    <p className="text-xs text-slate-500">NIC: {h.nicNumber || '—'} • {h.phone}</p>
                  </div>
                </div>
                <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${h.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                  {h.isActive ? 'ACTIVE' : 'DISABLED'}
                </span>
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className="text-xs font-bold text-slate-700">{h.policyCount} policies • {h.claimCount} claims</span>
                <Link to={`/admin/policyholders/${h.id}`}>
                  <Button size="sm" variant="secondary"><Eye className="w-3.5 h-3.5" /> View</Button>
                </Link>
              </div>
            </div>
          ))}
        </div>

        <div className="hidden md:block">
          <DataTable headers={['Policyholder', 'NIC Number', 'Contact', 'Policies', 'Claims', 'Status', { label: 'Actions', align: 'right' }]}>
            {holders.map((h) => (
              <tr key={h.id} className="hover:bg-blue-50/30 transition-colors">
                <td className="px-5 py-3.5 text-sm font-bold text-slate-900">
                  <div className="flex items-center gap-2.5">
                    {h.profileImageUrl ? (
                      <img src={h.profileImageUrl} alt={h.fullName} className="w-8 h-8 rounded-full object-cover border border-slate-200 shrink-0" />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-bold text-xs flex items-center justify-center shrink-0">
                        {h.fullName?.charAt(0)?.toUpperCase() || 'P'}
                      </div>
                    )}
                    <span>{h.fullName}</span>
                  </div>
                </td>
                <td className="px-5 py-3.5 text-xs font-mono font-semibold text-slate-700">{h.nicNumber || '—'}</td>
                <td className="px-5 py-3.5 text-xs text-slate-600">
                  <div>{h.email}</div>
                  <div>{h.phone}</div>
                </td>
                <td className="px-5 py-3.5 text-sm font-bold text-blue-700">{h.policyCount}</td>
                <td className="px-5 py-3.5 text-sm font-bold text-slate-800">{h.claimCount}</td>
                <td className="px-5 py-3.5">
                  <span className={`px-2 py-0.5 rounded-md text-xs font-bold ${h.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                    {h.isActive ? 'ACTIVE' : 'DISABLED'}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-right space-x-2">
                  <Link to={`/admin/policyholders/${h.id}`}>
                    <Button size="sm" variant="secondary"><Eye className="w-3.5 h-3.5" /> View</Button>
                  </Link>
                  <Button size="sm" variant="secondary" onClick={() => toggleStatus(h)}>
                    {h.isActive ? 'Disable' : 'Enable'}
                  </Button>
                </td>
              </tr>
            ))}
          </DataTable>
        </div>
      </Card>
    </div>
  );
}
