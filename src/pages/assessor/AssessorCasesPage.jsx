import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, Crosshair, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';
import { assessorApi, claimApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card, EmptyState, Spinner } from '../../components/common/UI';
import { ClaimStatusBadge, SuspiciousBadge } from '../../components/claims/ClaimBadges';
import { formatDateTime } from '../../utils/formatDate';
import { SRI_LANKA_DISTRICTS } from '../../utils/sriLankaDistricts';

export default function AssessorCasesPage() {
  const [profile, setProfile] = useState(null);
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const [me, list] = await Promise.all([assessorApi.getMe(), claimApi.list()]);
      setProfile(me);
      setCases(list);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const updateProfile = async (patch) => {
    setSaving(true);
    try {
      const updated = await assessorApi.updateMyStatus({
        availabilityStatus: patch.availabilityStatus ?? profile.availabilityStatus,
        district: patch.district ?? profile.district,
        currentLat: patch.currentLat ?? profile.currentLat,
        currentLng: patch.currentLng ?? profile.currentLng,
      });
      setProfile(updated);
      toast.success('Assessor status updated');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const captureGps = () => {
    if (!navigator.geolocation) return toast.error('Geolocation not supported');
    navigator.geolocation.getCurrentPosition(
      (pos) => updateProfile({ currentLat: pos.coords.latitude, currentLng: pos.coords.longitude }),
      () => toast.error('Failed to get GPS position')
    );
  };

  if (loading) return <Spinner text="Loading assigned cases..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Assessor Field Console</h1>
          <p className="text-sm text-slate-500">Update your availability & GPS location to receive nearby accident dispatches.</p>
        </div>
      </div>

      {profile && (
        <Card title="My Field Availability & Location">
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={profile.availabilityStatus}
              disabled={saving}
              onChange={(e) => updateProfile({ availabilityStatus: e.target.value })}
              className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-medium bg-white"
            >
              <option value="AVAILABLE">AVAILABLE</option>
              <option value="BUSY">BUSY</option>
              <option value="OFF_DUTY">OFF DUTY</option>
            </select>

            <select
              value={profile.district}
              disabled={saving}
              onChange={(e) => updateProfile({ district: e.target.value })}
              className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm bg-white"
            >
              {SRI_LANKA_DISTRICTS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>

            <Button variant="secondary" size="sm" loading={saving} onClick={captureGps}>
              <Crosshair className="h-4 w-4" /> Sync My GPS
            </Button>

            {profile.currentLat && (
              <span className="text-xs text-slate-500">
                GPS: {profile.currentLat.toFixed(4)}, {profile.currentLng.toFixed(4)}
              </span>
            )}
          </div>
        </Card>
      )}

      <Card title={`Assigned Accident Cases (${cases.length})`}>
        {cases.length === 0 ? (
          <EmptyState icon={ClipboardList} title="No cases assigned" description="Keep your status AVAILABLE to receive new accident dispatches." />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {cases.map((c) => (
              <div key={c.id} className="p-4 rounded-2xl border border-slate-200 bg-white hover:border-indigo-300 transition-colors space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">{c.claimNumber}</h3>
                    <p className="text-xs text-slate-500">{c.vehicleRegNo} • {c.policyholderName}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <ClaimStatusBadge status={c.status} />
                    <SuspiciousBadge status={c.suspiciousStatus} />
                  </div>
                </div>
                <div className="text-xs text-slate-600 flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-indigo-500 shrink-0" />
                  <span>{c.locationAddress}, {c.district}</span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <span className="text-[11px] text-slate-400">{formatDateTime(c.accidentDate)}</span>
                  <Link to={`/assessor/cases/${c.id}`}>
                    <Button size="sm">Open Case</Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
