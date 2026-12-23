import { useEffect, useState } from 'react';
import { Building2, Mail, MessageSquare, Save, ShieldAlert } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card, Spinner } from '../../components/common/UI';
import PageTitleBanner from '../../components/layout/PageTitleBanner';

const CATEGORIES = [
  { key: 'GENERAL', title: 'General & Company Branding', subtitle: 'Company name, support hotline, and currency display defaults', icon: Building2 },
  { key: 'CLAIMS', title: 'Claims, Assessor & Fraud Rules', subtitle: 'GPS auto-dispatch radius, automated fraud thresholds, and renewal reminder days', icon: ShieldAlert },
  { key: 'SMSGO', title: 'SMSGo Gateway Configuration', subtitle: 'Switch between mock and live SMSGo dispatch and manage API credentials', icon: MessageSquare },
  { key: 'EMAIL', title: 'Email (SMTP) Configuration', subtitle: 'Toggle live SMTP email alerts and default sender address', icon: Mail },
];

export default function SystemSettingsPage() {
  const [settings, setSettings] = useState([]);
  const [values, setValues] = useState({});
  const [activeTab, setActiveTab] = useState('GENERAL');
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
      toast.success('System settings saved and applied immediately!');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner text="Loading system settings..." />;

  const currentMeta = CATEGORIES.find((c) => c.key === activeTab) || CATEGORIES[0];
  const groupItems = settings.filter((s) => s.category === activeTab);

  return (
    <div className="space-y-5">
      <PageTitleBanner
        title="System Settings"
        subtitle="Customize ClaimEase branding, fraud & GPS thresholds, SMSGo gateway, and email defaults"
        actions={
          <Button size="sm" loading={saving} onClick={handleSave}>
            <Save className="w-4 h-4" /> Save All Settings
          </Button>
        }
      />

      {/* Category Tabs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        {CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          const active = activeTab === cat.key;
          return (
            <button
              key={cat.key}
              type="button"
              onClick={() => setActiveTab(cat.key)}
              className={`flex items-center gap-2.5 p-3.5 rounded-lg border text-left transition-all cursor-pointer ${
                active
                  ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-blue-300 hover:bg-blue-50/30'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-blue-600'}`} />
              <span className="text-xs font-extrabold truncate">{cat.title}</span>
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSave}>
        <Card title={currentMeta.title} subtitle={currentMeta.subtitle}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {groupItems.map((s) => {
              const val = values[s.settingKey] ?? '';
              const isBoolean = s.settingKey === 'mail_enabled';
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
                      <option value="false">Disabled (Mock Log)</option>
                      <option value="true">Enabled (Live SMTP)</option>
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
              <Save className="w-4 h-4" /> Save Settings
            </Button>
          </div>
        </Card>
      </form>
    </div>
  );
}
