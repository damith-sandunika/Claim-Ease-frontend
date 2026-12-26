import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card, Spinner } from '../../components/common/UI';
import PageTitleBanner from '../../components/layout/PageTitleBanner';

const CATEGORY_META = {
  GENERAL: {
    title: 'General & Company Branding',
    subtitle: 'Company name, address, support hotline, and currency display defaults',
  },
  CLAIMS: {
    title: 'Claims, Assessor & Fraud Rules',
    subtitle: 'GPS auto-dispatch radius, automated fraud thresholds, and policy renewal reminder days',
  },
  SMSGO: {
    title: 'SMSGo Gateway Configuration',
    subtitle: 'Switch between mock and live SMSGo dispatch and manage API credentials',
  },
  EMAIL: {
    title: 'Email (SMTP) Configuration',
    subtitle: 'Toggle live SMTP email alerts and default sender address',
  },
  AI: {
    title: 'AI Assistant (PDPA-Safe Gemini)',
    subtitle: 'Configure Gemini Vision/Text API with Sri Lanka PDPA (Act No. 9 of 2022) Zero-PII redaction & district cost multipliers',
  },
};

export default function SystemSettingsPage({ category = 'GENERAL' }) {
  const [settings, setSettings] = useState([]);
  const [values, setValues] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminApi
      .getSettings()
      .then((list) => {
        setSettings(list);
        const map = {};
        list.forEach((s) => {
          map[s.settingKey] = s.settingValue ?? '';
        });
        setValues(map);
      })
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await adminApi.updateSettings(values);
      setSettings(updated);
      const map = {};
      updated.forEach((s) => {
        map[s.settingKey] = s.settingValue ?? '';
      });
      setValues(map);
      toast.success('Settings saved and applied immediately!');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner text="Loading settings..." />;

  const meta = CATEGORY_META[category] || CATEGORY_META.GENERAL;
  const groupItems = settings.filter((s) => s.category === category);

  return (
    <div className="space-y-5 w-full">
      <PageTitleBanner
        title={meta.title}
        subtitle={meta.subtitle}
        hideBack
        actions={
          <Button size="sm" loading={saving} onClick={handleSave}>
            <Save className="w-4 h-4" /> Save Changes
          </Button>
        }
      />

      <form onSubmit={handleSave}>
        <Card>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {groupItems.map((s) => {
              const val = values[s.settingKey] ?? '';
              const isBoolean =
                s.settingKey === 'mail_enabled' ||
                s.settingKey === 'ai_enabled' ||
                s.settingKey === 'ai_pdpa_strict_mode';
              const isGateway = s.settingKey === 'sms_gateway';

              return (
                <div key={s.settingKey} className="space-y-1.5">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                    {s.label}
                  </label>
                  {isGateway ? (
                    <select
                      value={val}
                      onChange={(e) => setValues((prev) => ({ ...prev, [s.settingKey]: e.target.value }))}
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-medium bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/15 outline-none"
                    >
                      <option value="mock">Mock Mode (Log Only)</option>
                      <option value="smsgo">Live SMSGo API</option>
                    </select>
                  ) : isBoolean ? (
                    <select
                      value={val}
                      onChange={(e) => setValues((prev) => ({ ...prev, [s.settingKey]: e.target.value }))}
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-medium bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/15 outline-none"
                    >
                      <option value="false">Disabled (Local / Mock)</option>
                      <option value="true">Enabled (Live)</option>
                    </select>
                  ) : (
                    <input
                      type={s.isSecret ? 'password' : 'text'}
                      value={val}
                      onChange={(e) => setValues((prev) => ({ ...prev, [s.settingKey]: e.target.value }))}
                      placeholder={s.isSecret ? 'Enter new secret key to update' : ''}
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-medium bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/15 outline-none"
                    />
                  )}
                  {s.description && <p className="text-[11px] text-slate-500">{s.description}</p>}
                </div>
              );
            })}
          </div>

          <div className="flex justify-end pt-5 mt-5 border-t border-slate-100">
            <Button type="submit" loading={saving}>
              <Save className="w-4 h-4" /> Save Changes
            </Button>
          </div>
        </Card>
      </form>
    </div>
  );
}
