import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit3, Eye, UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card, DataTable, Spinner } from '../../components/common/UI';
import PageTitleBanner from '../../components/layout/PageTitleBanner';

const STAFF_FILTERS = [
  { code: '', label: 'All Staff' },
  { code: 'ADMIN', label: 'Admins' },
  { code: 'CLAIMS_MANAGER', label: 'Claims Managers' },
  { code: 'CLAIMS_OFFICER', label: 'Claims Officers' },
  { code: 'ASSESSOR', label: 'Assessors' },
];

export default function ManageUsersPage() {
  const [staff, setStaff] = useState([]);
  const [roleFilter, setRoleFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setStaff(await adminApi.listStaff(roleFilter || undefined));
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [roleFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const toggleStatus = async (u) => {
    try {
      await adminApi.updateUserStatus(u.id, !u.isActive);
      toast.success(`Staff account ${u.isActive ? 'deactivated' : 'activated'}`);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-5">
      <PageTitleBanner
        title="Staff Management"
        subtitle="Internal team accounts only: Admins, Claims Managers, Claims Officers, and Assessors"
        actions={
          <Link to="/admin/users/new">
            <Button size="sm">
              <UserPlus className="h-4 w-4" /> Create Staff
            </Button>
          </Link>
        }
      />

      <Card>
        <div className="flex flex-wrap gap-2">
          {STAFF_FILTERS.map((f) => (
            <button
              key={f.code || 'ALL'}
              type="button"
              onClick={() => setRoleFilter(f.code)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                roleFilter === f.code
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </Card>

      <Card title={`Internal Staff (${staff.length})`} noPadding>
        {loading ? (
          <Spinner text="Loading staff..." />
        ) : (
          <>
            <div className="md:hidden divide-y divide-slate-100">
              {staff.map((u) => (
                <div key={u.id} className="p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">{u.fullName}</p>
                    <p className="text-xs text-slate-500 truncate">{u.email}</p>
                    <div className="flex gap-1.5 mt-1.5">
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-blue-50 text-blue-700">{u.role}</span>
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${u.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                        {u.isActive ? 'ACTIVE' : 'DISABLED'}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-1.5 shrink-0">
                    <Link to={`/admin/users/${u.id}`}><Button variant="secondary" size="sm" className="w-full"><Eye className="w-3.5 h-3.5" /> View</Button></Link>
                    <Link to={`/admin/users/${u.id}/edit`}><Button variant="secondary" size="sm" className="w-full"><Edit3 className="w-3.5 h-3.5" /> Edit</Button></Link>
                  </div>
                </div>
              ))}
            </div>
            <div className="hidden md:block">
              <DataTable headers={['Staff Member', 'Email', 'Phone', 'Role', 'Status', { label: 'Actions', align: 'right' }]}>
                {staff.map((u) => (
                  <tr key={u.id} className="hover:bg-blue-50/30 transition-colors">
                    <td className="px-5 py-3.5 text-sm font-bold text-slate-900">{u.fullName}</td>
                    <td className="px-5 py-3.5 text-sm text-slate-600">{u.email}</td>
                    <td className="px-5 py-3.5 text-sm text-slate-600">{u.phone}</td>
                    <td className="px-5 py-3.5"><span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-blue-50 text-blue-700">{u.role}</span></td>
                    <td className="px-5 py-3.5">
                      <span className={`px-2 py-0.5 rounded-md text-xs font-bold ${u.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                        {u.isActive ? 'ACTIVE' : 'DISABLED'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right space-x-1.5 whitespace-nowrap">
                      <Link to={`/admin/users/${u.id}`}>
                        <Button variant="secondary" size="sm"><Eye className="w-3.5 h-3.5" /> View</Button>
                      </Link>
                      <Link to={`/admin/users/${u.id}/edit`}>
                        <Button variant="secondary" size="sm"><Edit3 className="w-3.5 h-3.5" /> Edit</Button>
                      </Link>
                      <Button variant="secondary" size="sm" onClick={() => toggleStatus(u)}>
                        {u.isActive ? 'Disable' : 'Enable'}
                      </Button>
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
