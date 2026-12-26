import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { adminApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Card, DataTable, Spinner } from '../../components/common/UI';
import Pagination from '../../components/common/Pagination';
import PageTitleBanner from '../../components/layout/PageTitleBanner';
import { formatDateTime } from '../../utils/formatDate';

export default function AuditLogsPage() {
  const [pageData, setPageData] = useState({ content: [], page: 0, totalPages: 0, totalElements: 0, size: 25 });
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async (p) => {
    setLoading(true);
    try {
      const res = await adminApi.getAuditLogsPaged({ page: p, size: 25 });
      setPageData(res);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(page);
  }, [page, load]);

  if (loading && pageData.content.length === 0) return <Spinner text="Loading audit trail..." />;

  return (
    <div className="space-y-5 w-full">
      <PageTitleBanner
        title="System Audit Logs"
        subtitle="Immutable record of every claim decision, approval, suspicious flag, and configuration change"
        hideBack
      />

      <Card title={`Audit Activity (${pageData.totalElements.toLocaleString()} total)`} noPadding>
        <DataTable headers={['Timestamp', 'Action', 'Entity', 'Actor', 'Change', 'Reason']}>
          {pageData.content.map((l) => (
            <tr key={l.id} className="hover:bg-blue-50/30 transition-colors text-xs">
              <td className="px-5 py-3 text-slate-500 whitespace-nowrap">{formatDateTime(l.createdAt)}</td>
              <td className="px-5 py-3 font-bold text-slate-900">{l.action}</td>
              <td className="px-5 py-3 text-slate-600">{l.entityType} #{l.entityId}</td>
              <td className="px-5 py-3">
                <span className="font-semibold text-slate-900 block">{l.performedByName}</span>
                <span className="text-[10px] text-slate-400">{l.performedRole}</span>
              </td>
              <td className="px-5 py-3 text-blue-700 font-medium">
                {l.oldValue ? `${l.oldValue} → ` : ''}{l.newValue || '—'}
              </td>
              <td className="px-5 py-3 text-slate-600">{l.reason || '—'}</td>
            </tr>
          ))}
        </DataTable>
        <Pagination
          page={pageData.page}
          totalPages={pageData.totalPages}
          totalElements={pageData.totalElements}
          size={pageData.size}
          onPageChange={setPage}
        />
      </Card>
    </div>
  );
}
