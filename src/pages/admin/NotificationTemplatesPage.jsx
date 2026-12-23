import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit3, Mail, MessageSquare } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card, DataTable, Spinner } from '../../components/common/UI';
import PageTitleBanner from '../../components/layout/PageTitleBanner';
import { formatDateTime } from '../../utils/formatDate';

export default function NotificationTemplatesPage() {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi
      .getTemplates()
      .then(setTemplates)
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner text="Loading notification templates..." />;

  return (
    <div className="space-y-5">
      <PageTitleBanner
        title="SMS & Email Notification Templates"
        subtitle="Customize SMSGo messages and Email alerts triggered across the claim lifecycle"
      />

      <Card title={`Configured Event Templates (${templates.length})`} noPadding>
        <div className="md:hidden divide-y divide-slate-100">
          {templates.map((t) => (
            <div key={t.id} className="p-4 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-black text-slate-900">{t.name}</p>
                  <p className="text-[11px] font-mono text-blue-600">{t.eventCode}</p>
                </div>
                <Link to={`/admin/notification-templates/${t.id}/edit`}>
                  <Button size="sm" variant="secondary"><Edit3 className="w-3.5 h-3.5" /> Edit</Button>
                </Link>
              </div>
              <p className="text-xs text-slate-500">{t.description}</p>
              <div className="flex gap-2 pt-1">
                <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${t.smsEnabled ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                  SMS: {t.smsEnabled ? 'ON' : 'OFF'}
                </span>
                <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${t.emailEnabled ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-500'}`}>
                  EMAIL: {t.emailEnabled ? 'ON' : 'OFF'}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="hidden md:block">
          <DataTable headers={['Event', 'SMSGo Status', 'Email Status', 'SMS Preview', 'Updated', { label: 'Action', align: 'right' }]}>
            {templates.map((t) => (
              <tr key={t.id} className="hover:bg-blue-50/30 transition-colors">
                <td className="px-5 py-3.5">
                  <span className="font-bold text-sm text-slate-900 block">{t.name}</span>
                  <span className="text-[11px] font-mono text-blue-600">{t.eventCode}</span>
                </td>
                <td className="px-5 py-3.5">
                  <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-bold ${t.smsEnabled ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                    <MessageSquare className="w-3 h-3" /> {t.smsEnabled ? 'Enabled' : 'Disabled'}
                  </span>
                </td>
                <td className="px-5 py-3.5">
                  <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-bold ${t.emailEnabled ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-500'}`}>
                    <Mail className="w-3 h-3" /> {t.emailEnabled ? 'Enabled' : 'Disabled'}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-xs text-slate-600 max-w-xs truncate">{t.smsBody}</td>
                <td className="px-5 py-3.5 text-xs text-slate-500 whitespace-nowrap">{formatDateTime(t.updatedAt)}</td>
                <td className="px-5 py-3.5 text-right">
                  <Link to={`/admin/notification-templates/${t.id}/edit`}>
                    <Button size="sm" variant="secondary">
                      <Edit3 className="w-3.5 h-3.5" /> Edit Template
                    </Button>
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
