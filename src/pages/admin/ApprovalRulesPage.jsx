import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit3, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { approvalApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card, DataTable, Spinner } from '../../components/common/UI';
import PageTitleBanner from '../../components/layout/PageTitleBanner';
import { formatRs } from '../../utils/formatCurrency';

export default function ApprovalRulesPage() {
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      setRules(await approvalApi.getRules());
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const deactivate = async (id) => {
    try {
      await approvalApi.deleteRule(id);
      toast.success('Rule deactivated');
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <Spinner text="Loading approval rules..." />;

  return (
    <div className="space-y-5">
      <PageTitleBanner
        title="Multi-Level Approval Rules"
        subtitle="Define Rs. thresholds that determine which role must approve a claim"
        actions={
          <Link to="/admin/approval-rules/new">
            <Button size="sm">
              <Plus className="h-4 w-4" /> Add Rule Tier
            </Button>
          </Link>
        }
      />

      <Card title="Configured Approval Thresholds" noPadding>
        <DataTable headers={['Level', 'Rule Name', 'Range (Rs.)', 'Required Role', 'Status', { label: 'Actions', align: 'right' }]}>
          {rules.map((r) => (
            <tr key={r.id} className="hover:bg-blue-50/30 transition-colors">
              <td className="px-5 py-3.5 text-sm font-black text-blue-700">L{r.levelOrder}</td>
              <td className="px-5 py-3.5 text-sm font-bold text-slate-900">{r.ruleName}</td>
              <td className="px-5 py-3.5 text-sm text-slate-700">
                {formatRs(r.minAmount)} — {r.maxAmount ? formatRs(r.maxAmount) : 'Unlimited'}
              </td>
              <td className="px-5 py-3.5"><span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-blue-50 text-blue-700">{r.requiredRole}</span></td>
              <td className="px-5 py-3.5">
                <span className={`px-2 py-0.5 rounded-md text-xs font-bold ${r.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                  {r.isActive ? 'ACTIVE' : 'INACTIVE'}
                </span>
              </td>
              <td className="px-5 py-3.5 text-right space-x-2">
                <Link to={`/admin/approval-rules/${r.id}/edit`}>
                  <Button variant="secondary" size="sm"><Edit3 className="w-3.5 h-3.5" /> Edit</Button>
                </Link>
                {r.isActive && (
                  <Button variant="secondary" size="sm" onClick={() => deactivate(r.id)}>Deactivate</Button>
                )}
              </td>
            </tr>
          ))}
        </DataTable>
      </Card>
    </div>
  );
}
