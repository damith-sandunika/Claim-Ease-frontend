import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Clock, Edit3, Mail, MessageSquare } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Spinner } from '../../components/common/UI';
import PageTitleBanner from '../../components/layout/PageTitleBanner';
import { formatDateTime } from '../../utils/formatDate';

export default function NotificationTemplatesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeChannel = searchParams.get('tab') === 'email' ? 'email' : 'sms';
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

  const smsActiveCount = templates.filter((t) => t.smsEnabled).length;
  const emailActiveCount = templates.filter((t) => t.emailEnabled).length;

  return (
    <div className="space-y-5 w-full">
      <PageTitleBanner
        title={activeChannel === 'sms' ? 'SMSGo Notification Templates' : 'Email Notification Templates'}
        subtitle={
          activeChannel === 'sms'
            ? 'Manage short GSM SMS alerts dispatched via SMSGo across the claim lifecycle'
            : 'Manage Email subjects and bodies dispatched via SMTP across the claim lifecycle'
        }
      />

      {/* Channel Switcher Tabs */}
      <div className="flex flex-wrap gap-2.5 border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={() => setSearchParams({ tab: 'sms' })}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer ${
            activeChannel === 'sms'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          SMS Templates (SMSGo)
          <span
            className={`px-1.5 py-0.5 rounded-md text-[10px] font-black ${
              activeChannel === 'sms' ? 'bg-white/20 text-white' : 'bg-emerald-50 text-emerald-700'
            }`}
          >
            {smsActiveCount}/{templates.length} ON
          </span>
        </button>

        <button
          type="button"
          onClick={() => setSearchParams({ tab: 'email' })}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer ${
            activeChannel === 'email'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Mail className="w-4 h-4" />
          Email Templates (SMTP)
          <span
            className={`px-1.5 py-0.5 rounded-md text-[10px] font-black ${
              activeChannel === 'email' ? 'bg-white/20 text-white' : 'bg-blue-50 text-blue-700'
            }`}
          >
            {emailActiveCount}/{templates.length} ON
          </span>
        </button>
      </div>

      {/* Card Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {templates.map((t) => {
          const enabled = activeChannel === 'sms' ? t.smsEnabled : t.emailEnabled;
          return (
            <div
              key={t.id}
              className="rounded-lg bg-white border border-slate-200/90 shadow-xs hover:shadow-md hover:border-blue-300 transition-all flex flex-col justify-between overflow-hidden"
            >
              <div className="p-4 sm:p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <div
                        className={`p-1.5 rounded-md shrink-0 ${
                          activeChannel === 'sms' ? 'bg-emerald-50 text-emerald-600' : 'bg-blue-50 text-blue-600'
                        }`}
                      >
                        {activeChannel === 'sms' ? <MessageSquare className="w-4 h-4" /> : <Mail className="w-4 h-4" />}
                      </div>
                      <h3 className="text-sm font-black text-slate-900 truncate">{t.name}</h3>
                    </div>
                    <span className="inline-block mt-1.5 text-[10px] font-mono font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-100">
                      {t.eventCode}
                    </span>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase shrink-0 ${
                      enabled ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {enabled ? 'Enabled' : 'Disabled'}
                  </span>
                </div>

                {t.description && (
                  <p className="text-xs text-slate-500 leading-relaxed">{t.description}</p>
                )}

                {activeChannel === 'sms' ? (
                  <div className="p-3 rounded-md bg-emerald-50/50 border border-emerald-200/70 text-xs text-slate-700 space-y-1.5">
                    <p className="whitespace-pre-line leading-relaxed line-clamp-4">{t.smsBody}</p>
                    <p className="text-[10px] font-bold text-emerald-700 text-right">
                      {(t.smsBody || '').length} chars
                    </p>
                  </div>
                ) : (
                  <div className="p-3 rounded-md bg-blue-50/50 border border-blue-200/70 text-xs text-slate-700 space-y-1.5">
                    <p className="font-bold text-slate-900 truncate">Subject: {t.emailSubject}</p>
                    <p className="whitespace-pre-line text-slate-600 leading-relaxed line-clamp-3">{t.emailBody}</p>
                  </div>
                )}
              </div>

              <div className="px-4 sm:px-5 py-3 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 font-medium">
                  <Clock className="w-3 h-3" /> {formatDateTime(t.updatedAt)}
                </span>
                <Link to={`/admin/notification-templates/${t.id}/edit?channel=${activeChannel}`}>
                  <Button size="sm" variant="secondary">
                    <Edit3 className="w-3.5 h-3.5" /> Edit {activeChannel === 'sms' ? 'SMS' : 'Email'}
                  </Button>
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
