import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckSquare } from 'lucide-react';
import toast from 'react-hot-toast';
import { approvalApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card, EmptyState, Modal, Spinner } from '../../components/common/UI';

export default function ManagerApprovalsPage() {
  const [approvals, setApprovals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [decision, setDecision] = useState('APPROVED');
  const [comments, setComments] = useState('');

  const load = useCallback(async () => {
    try {
      setApprovals(await approvalApi.getPending());
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const submitDecision = async () => {
    if (!comments.trim()) return toast.error('Comments / justification is required');
    try {
      await approvalApi.decide(selected.claimId, selected.id, { decision, comments });
      toast.success(`Claim ${decision.toLowerCase()}!`);
      setSelected(null);
      setComments('');
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <Spinner text="Loading pending approvals..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Approval Queue</h1>
        <p className="text-sm text-slate-500">Claims routed to your approval tier based on company approval rules.</p>
      </div>

      <Card title={`Pending Your Decision (${approvals.length})`}>
        {approvals.length === 0 ? (
          <EmptyState icon={CheckSquare} title="All caught up!" description="No claims are currently waiting for your approval." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="pb-3 pr-4">Claim #</th>
                  <th className="pb-3 pr-4">Approval Rule</th>
                  <th className="pb-3 pr-4">Tier</th>
                  <th className="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {approvals.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50">
                    <td className="py-3.5 pr-4 font-semibold text-slate-900">{a.claimNumber}</td>
                    <td className="py-3.5 pr-4 text-slate-600">{a.ruleName || a.requiredRole}</td>
                    <td className="py-3.5 pr-4">Level {a.levelOrder}</td>
                    <td className="py-3.5 text-right space-x-2">
                      <Link to={`/officer/claims/${a.claimId}`}>
                        <Button variant="secondary" size="sm">Inspect Claim</Button>
                      </Link>
                      <Button size="sm" onClick={() => { setSelected(a); setDecision('APPROVED'); }}>
                        Decide
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title={`Approval Decision — ${selected?.claimNumber}`}>
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-2">
            {['APPROVED', 'RETURNED', 'REJECTED'].map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setDecision(opt)}
                className={`py-2.5 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
                  decision === opt
                    ? opt === 'APPROVED'
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : opt === 'REJECTED'
                      ? 'bg-rose-600 text-white border-rose-600'
                      : 'bg-amber-500 text-white border-amber-500'
                    : 'bg-white text-slate-600 border-slate-300'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
          <textarea
            rows={4}
            value={comments}
            onChange={(e) => setComments(e.target.value)}
            placeholder="Enter decision notes / reason (recorded in audit log)..."
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setSelected(null)}>Cancel</Button>
            <Button onClick={submitDecision}>Submit Decision</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
