import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit3, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { masterDataApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card, DataTable, Spinner } from '../../components/common/UI';
import PageTitleBanner from '../../components/layout/PageTitleBanner';

export default function MasterTypesPage({ kind }) {
  const isVehicle = kind === 'vehicle';
  const basePath = isVehicle ? '/admin/vehicle-types' : '/admin/cover-types';
  const title = isVehicle ? 'Vehicle Types' : 'Insurance Cover Types';
  const subtitle = isVehicle
    ? 'Customize vehicle categories available when issuing policies and filtering analytics'
    : 'Customize insurance cover types available for vehicle policies';

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const data = isVehicle
        ? await masterDataApi.getVehicleTypes(false)
        : await masterDataApi.getCoverTypes(false);
      setItems(data);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [isVehicle]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <Spinner text={`Loading ${title.toLowerCase()}...`} />;

  return (
    <div className="space-y-5">
      <PageTitleBanner
        title={title}
        subtitle={subtitle}
        actions={
          <Link to={`${basePath}/new`}>
            <Button size="sm">
              <Plus className="w-4 h-4" /> Add {isVehicle ? 'Vehicle Type' : 'Cover Type'}
            </Button>
          </Link>
        }
      />

      <Card title={`Configured ${title} (${items.length})`} noPadding>
        <div className="md:hidden divide-y divide-slate-100">
          {items.map((item) => (
            <div key={item.id} className="p-4 flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-black text-slate-900">{item.name}</p>
                <p className="text-[11px] font-mono text-blue-600">{item.code}</p>
                {item.description && <p className="text-xs text-slate-500 mt-1">{item.description}</p>}
              </div>
              <Link to={`${basePath}/${item.id}/edit`}>
                <Button size="sm" variant="secondary"><Edit3 className="w-3.5 h-3.5" /> Edit</Button>
              </Link>
            </div>
          ))}
        </div>
        <div className="hidden md:block">
          <DataTable headers={['Code', 'Display Name', 'Description', 'Status', { label: 'Action', align: 'right' }]}>
            {items.map((item) => (
              <tr key={item.id} className="hover:bg-blue-50/30 transition-colors">
                <td className="px-5 py-3.5 text-xs font-mono font-bold text-blue-700">{item.code}</td>
                <td className="px-5 py-3.5 text-sm font-bold text-slate-900">{item.name}</td>
                <td className="px-5 py-3.5 text-xs text-slate-600">{item.description || '—'}</td>
                <td className="px-5 py-3.5">
                  <span className={`px-2 py-0.5 rounded-md text-xs font-bold ${item.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                    {item.isActive ? 'ACTIVE' : 'INACTIVE'}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-right">
                  <Link to={`${basePath}/${item.id}/edit`}>
                    <Button size="sm" variant="secondary"><Edit3 className="w-3.5 h-3.5" /> Edit</Button>
                  </Link>
                </td>
              </tr>
            ))}
          </DataTable>
        </div>
      </Card>
    </div>
  );
}
