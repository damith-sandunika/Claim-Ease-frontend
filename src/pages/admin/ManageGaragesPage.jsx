import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit3, Eye, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { garageApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card, DataTable, Spinner } from '../../components/common/UI';
import PageTitleBanner from '../../components/layout/PageTitleBanner';

export default function ManageGaragesPage() {
  const [garages, setGarages] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      setGarages(await garageApi.getAll());
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const toggleApproval = async (g) => {
    try {
      await garageApi.updateApproval(g.id, !g.isApproved);
      toast.success(`Garage ${g.isApproved ? 'suspended' : 'approved'}`);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <Spinner text="Loading garages..." />;

  return (
    <div className="space-y-5 w-full">
      <PageTitleBanner
        title="Approved Garages Network"
        subtitle="Register, inspect past jobs, manage portal login access, and approve repair garages"
        actions={
          <Link to="/admin/garages/new">
            <Button size="sm">
              <Plus className="h-4 w-4" /> Register Garage
            </Button>
          </Link>
        }
      />

      <Card title={`Registered Garages (${garages.length})`} noPadding>
        {/* Mobile Cards */}
        <div className="md:hidden divide-y divide-slate-100">
          {garages.map((g) => (
            <div key={g.id} className="p-4 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-bold text-sm text-slate-900">{g.name}</p>
                  <p className="text-xs text-slate-500">Reg: {g.registrationNo} • {g.district}</p>
                </div>
                <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${g.isApproved ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                  {g.isApproved ? 'APPROVED' : 'SUSPENDED'}
                </span>
              </div>
              <p className="text-xs text-slate-600">{g.contactPhone} • {g.email}</p>
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <Link to={`/admin/garages/${g.id}`}>
                  <Button size="sm" variant="secondary"><Eye className="w-3.5 h-3.5" /> View</Button>
                </Link>
                <Link to={`/admin/garages/${g.id}/edit`}>
                  <Button size="sm" variant="secondary"><Edit3 className="w-3.5 h-3.5" /> Edit</Button>
                </Link>
                <Button variant="secondary" size="sm" onClick={() => toggleApproval(g)}>
                  {g.isApproved ? 'Suspend' : 'Approve'}
                </Button>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block">
          <DataTable headers={['Garage', 'District & Address', 'Portal Login & Phone', 'Status', { label: 'Action', align: 'right' }]}>
            {garages.map((g) => (
              <tr key={g.id} className="hover:bg-blue-50/30 transition-colors">
                <td className="px-5 py-3.5">
                  <Link to={`/admin/garages/${g.id}`} className="font-bold text-sm text-blue-700 hover:underline block">
                    {g.name}
                  </Link>
                  <span className="text-xs text-slate-500">Reg: {g.registrationNo}</span>
                </td>
                <td className="px-5 py-3.5">
                  <span className="font-semibold text-sm block">{g.district}</span>
                  <span className="text-xs text-slate-500">{g.address}</span>
                </td>
                <td className="px-5 py-3.5 text-xs text-slate-600">
                  <div className="font-semibold text-slate-800">{g.email}</div>
                  <div>{g.contactPhone}</div>
                </td>
                <td className="px-5 py-3.5">
                  <span className={`px-2 py-0.5 rounded-md text-xs font-bold ${g.isApproved ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                    {g.isApproved ? 'APPROVED' : 'SUSPENDED'}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <Link to={`/admin/garages/${g.id}`} title="View Garage & Past Jobs">
                      <Button variant="secondary" size="sm" className="px-2.5"><Eye className="w-3.5 h-3.5" /></Button>
                    </Link>
                    <Link to={`/admin/garages/${g.id}/edit`} title="Edit Garage & Login">
                      <Button variant="secondary" size="sm" className="px-2.5"><Edit3 className="w-3.5 h-3.5" /></Button>
                    </Link>
                    <Button variant="secondary" size="sm" onClick={() => toggleApproval(g)}>
                      {g.isApproved ? 'Suspend' : 'Approve'}
                    </Button>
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
