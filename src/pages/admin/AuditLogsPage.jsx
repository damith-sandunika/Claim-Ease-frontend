import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { adminApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Card, Spinner } from '../../components/common/UI';
import { formatDateTime } from '../../utils/formatDate';

export default function AuditLogsPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi
      .getAuditLogs()
      .then(setLogs)
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner text="Loading audit trail..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">System Audit Logs</h1>
        <p className="text-sm text-slate-500">Immutable record of every claim decision, approval, suspicious flag, and configuration change.</p>
      </div>

      <Card title={`Recent Activity (${logs.length})`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 uppercase text-slate-500">
                <th className="pb-3 pr-3">Timestamp</th>
                <th className="pb-3 pr-3">Action</th>
                <th className="pb-3 pr-3">Entity</th>
                <th className="pb-3 pr-3">Actor</th>
                <th className="pb-3 pr-3">Change</th>
                <th className="pb-3">Reason</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {logs.map((l) => (
                <tr key={l.id} className="hover:bg-slate-50">
                  <td className="py-3 pr-3 text-slate-500 whitespace-nowrap">{formatDateTime(l.createdAt)}</td>
                  <td className="py-3 pr-3 font-bold text-slate-900">{l.action}</td>
                  <td className="py-3 pr-3 text-slate-600">{l.entityType} #{l.entityId}</td>
                  <td className="py-3 pr-3">
                    <span className="font-medium text-slate-900 block">{l.performedByName}</span>
                    <span className="text-[10px] text-slate-400">{l.performedRole}</span>
                  </td>
                  <td className="py-3 pr-3 text-indigo-700">
                    {l.oldValue ? `${l.oldValue} → ` : ''}{l.newValue || '—'}
                  </td>
                  <td className="py-3 text-slate-600">{l.reason || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
