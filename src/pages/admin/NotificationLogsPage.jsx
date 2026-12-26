import { useEffect, useState } from 'react';
import { Mail, MessageSquare, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card, DataTable, EmptyState, Spinner } from '../../components/common/UI';
import Pagination from '../../components/common/Pagination';
import PageTitleBanner from '../../components/layout/PageTitleBanner';
import { formatDateTime } from '../../utils/formatDate';

const STATUS_BADGE = {
  SENT: 'bg-emerald-100 text-emerald-700',
  MOCK_SENT: 'bg-blue-100 text-blue-700',
  FAILED: 'bg-rose-100 text-rose-700',
  SKIPPED: 'bg-amber-100 text-amber-700',
};

export default function NotificationLogsPage() {
  const [pageData, setPageData] = useState({ content: [], page: 0, totalPages: 0, totalElements: 0, size: 25 });
  const [channel, setChannel] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async (p = 0) => {
    setLoading(true);
    try {
      const res = await adminApi.getNotificationLogsPaged({
        page: p,
        size: 25,
        ...(channel ? { channel } : {}),
      });
      setPageData(res);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(0);
  }, [channel]);

  const logs = pageData.content || [];

  return (
    <div className="space-y-5">
      <PageTitleBanner
        title="Notification Dispatch Logs"
        subtitle="Delivery history of all SMSGo alerts and SMTP Emails sent by ClaimEase"
        actions={
          <Button variant="secondary" size="sm" onClick={() => load(pageData.page)}>
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </Button>
        }
      />

      <Card>
        <div className="flex flex-wrap items-center gap-2">
          {['', 'SMS', 'EMAIL'].map((ch) => (
            <button
              key={ch || 'ALL'}
              type="button"
              onClick={() => setChannel(ch)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                channel === ch
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {ch === '' ? 'All Channels' : ch === 'SMS' ? 'SMSGo Alerts' : 'Email Alerts'}
            </button>
          ))}
        </div>
      </Card>

      <Card title={`Dispatch Logs (${pageData.totalElements.toLocaleString()} total)`} noPadding>
        {loading ? (
          <Spinner text="Loading notification logs..." />
        ) : logs.length === 0 ? (
          <EmptyState icon={MessageSquare} title="No notification logs yet" description="SMSGo and Email dispatches will appear here automatically." />
        ) : (
          <>
            <div className="md:hidden divide-y divide-slate-100">
              {logs.map((l) => (
                <div key={l.id} className="p-4 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 text-xs font-black text-slate-900">
                      {l.channel === 'SMS' ? <MessageSquare className="w-3.5 h-3.5 text-emerald-600" /> : <Mail className="w-3.5 h-3.5 text-blue-600" />}
                      {l.channel} • {l.eventCode}
                    </span>
                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${STATUS_BADGE[l.status] || 'bg-slate-100 text-slate-600'}`}>
                      {l.status}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-slate-700">{l.recipientName} ({l.recipientTarget})</p>
                  <p className="text-xs text-slate-600">{l.message}</p>
                  <p className="text-[10px] text-slate-400">{formatDateTime(l.createdAt)}</p>
                </div>
              ))}
            </div>

            <div className="hidden md:block">
              <DataTable headers={['Timestamp', 'Channel', 'Event / Claim', 'Recipient', 'Message', 'Status']}>
                {logs.map((l) => (
                  <tr key={l.id} className="hover:bg-blue-50/30 transition-colors text-xs">
                    <td className="px-5 py-3 text-slate-500 whitespace-nowrap">{formatDateTime(l.createdAt)}</td>
                    <td className="px-5 py-3">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-bold ${l.channel === 'SMS' ? 'bg-emerald-50 text-emerald-700' : 'bg-blue-50 text-blue-700'}`}>
                        {l.channel === 'SMS' ? <MessageSquare className="w-3 h-3" /> : <Mail className="w-3 h-3" />}
                        {l.channel}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <span className="font-bold text-slate-900 block">{l.eventCode || '—'}</span>
                      {l.claimNumber && <span className="text-[11px] text-blue-600 font-semibold">{l.claimNumber}</span>}
                    </td>
                    <td className="px-5 py-3">
                      <span className="font-semibold text-slate-800 block">{l.recipientName || '—'}</span>
                      <span className="text-[11px] text-slate-500">{l.recipientTarget}</span>
                    </td>
                    <td className="px-5 py-3 max-w-md">
                      <p className="text-slate-700 line-clamp-2">{l.message}</p>
                      {l.providerResponse && <p className="text-[10px] text-slate-400 truncate mt-0.5">{l.providerResponse}</p>}
                    </td>
                    <td className="px-5 py-3">
                      <span className={`px-2 py-0.5 rounded-md font-bold ${STATUS_BADGE[l.status] || 'bg-slate-100 text-slate-600'}`}>
                        {l.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </DataTable>
            </div>
            <Pagination
              page={pageData.page}
              totalPages={pageData.totalPages}
              totalElements={pageData.totalElements}
              size={pageData.size}
              onPageChange={(p) => load(p)}
            />
          </>
        )}
      </Card>
    </div>
  );
}
