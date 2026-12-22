import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import { suspiciousApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card, EmptyState, Modal, Spinner } from '../../components/common/UI';
import { ClaimStatusBadge, SuspiciousBadge } from '../../components/claims/ClaimBadges';

export default function SuspiciousClaimsPage() {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [resolution, setResolution] = useState('CLEARED');
  const [notes, setNotes] = useState('');

  const load = useCallback(async () => {
    try {
      setClaims(await suspiciousApi.getFlagged());
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleResolve = async () => {
    if (!notes.trim()) return toast.error('Investigation notes are required');
    try {
      await suspiciousApi.resolve(selected.id, { resolution, notes });
      toast.success(`Suspicious flag marked as ${resolution}`);
      setSelected(null);
      setNotes('');
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <Spinner text="Loading flagged claims..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Suspicious Claims Investigation</h1>
        <p className="text-sm text-slate-500">Claims manually flagged by assessors or officers are held until you clear or confirm fraud.</p>
      </div>

      <Card title={`Active Suspicious Flags (${claims.length})`}>
        {claims.length === 0 ? (
          <EmptyState icon={AlertTriangle} title="No flagged claims" description="All suspicious flags have been investigated and resolved." />
        ) : (
          <div className="space-y-3">
            {claims.map((c) => (
              <div key={c.id} className="p-4 rounded-2xl border border-rose-200 bg-rose-50/40 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">{c.claimNumber}</span>
                    <ClaimStatusBadge status={c.status} />
                    <SuspiciousBadge status={c.suspiciousStatus} />
                  </div>
                  <p className="text-xs text-slate-600 mt-1">
                    {c.policyholderName} • {c.vehicleRegNo} • {c.district}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Link to={`/officer/claims/${c.id}`}>
                    <Button variant="secondary" size="sm">Inspect Evidence</Button>
                  </Link>
                  <Button variant="danger" size="sm" onClick={() => setSelected(c)}>
                    Resolve Flag
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title={`Resolve Suspicious Flag — ${selected?.claimNumber}`}>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setResolution('CLEARED')}
              className={`py-2.5 rounded-xl text-xs font-bold border cursor-pointer ${
                resolution === 'CLEARED' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-600 border-slate-300'
              }`}
            >
              CLEAR FLAG (Resume Claim)
            </button>
            <button
              type="button"
              onClick={() => setResolution('CONFIRMED_FRAUD')}
              className={`py-2.5 rounded-xl text-xs font-bold border cursor-pointer ${
                resolution === 'CONFIRMED_FRAUD' ? 'bg-rose-600 text-white border-rose-600' : 'bg-white text-slate-600 border-slate-300'
              }`}
            >
              CONFIRM FRAUD (Reject Claim)
            </button>
          </div>
          <textarea
            rows={4}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Document investigation findings..."
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setSelected(null)}>Cancel</Button>
            <Button onClick={handleResolve}>Confirm Resolution</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
