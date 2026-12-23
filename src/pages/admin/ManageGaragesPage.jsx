import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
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
    <div className="space-y-5">
      <PageTitleBanner
        title="Approved Garages Network"
        subtitle="Register and approve repair garages to receive estimate requests"
        actions={
          <Link to="/admin/garages/new">
            <Button size="sm">
              <Plus className="h-4 w-4" /> Register Garage
            </Button>
          </Link>
        }
      />

      <Card title={`Registered Garages (${garages.length})`} noPadding>
        <DataTable headers={['Garage', 'District & Address', 'Contact', 'Status', { label: 'Action', align: 'right' }]}>
          {garages.map((g) => (
            <tr key={g.id} className="hover:bg-blue-50/30 transition-colors">
              <td className="px-5 py-3.5">
                <span className="font-bold text-sm text-slate-900 block">{g.name}</span>
                <span className="text-xs text-slate-500">Reg: {g.registrationNo}</span>
              </td>
              <td className="px-5 py-3.5">
                <span className="font-semibold text-sm block">{g.district}</span>
                <span className="text-xs text-slate-500">{g.address}</span>
              </td>
              <td className="px-5 py-3.5 text-xs text-slate-600">
                <div>{g.contactPhone}</div>
                <div>{g.email}</div>
              </td>
              <td className="px-5 py-3.5">
                <span className={`px-2 py-0.5 rounded-md text-xs font-bold ${g.isApproved ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                  {g.isApproved ? 'APPROVED' : 'SUSPENDED'}
                </span>
              </td>
              <td className="px-5 py-3.5 text-right">
                <Button variant="secondary" size="sm" onClick={() => toggleApproval(g)}>
                  {g.isApproved ? 'Suspend' : 'Approve'}
                </Button>
              </td>
            </tr>
          ))}
        </DataTable>
      </Card>
    </div>
  );
}
