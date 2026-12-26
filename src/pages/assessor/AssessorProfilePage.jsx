import { useEffect, useState } from 'react';
import { Mail, MapPin, Phone, Shield, User } from 'lucide-react';
import toast from 'react-hot-toast';
import { assessorApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { useAuth } from '../../context/AuthContext';
import { Card, Spinner } from '../../components/common/UI';
import PageTitleBanner from '../../components/layout/PageTitleBanner';

export default function AssessorProfilePage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    assessorApi
      .getMe()
      .then(setProfile)
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner text="Loading profile..." />;

  return (
    <div className="space-y-5 w-full">
      <PageTitleBanner
        title="My Assessor Profile"
        subtitle="Your official staff details and assigned territory (managed by System Administrator)"
        hideBack
      />

      <Card title="Profile & Territory Information">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 text-sm">
          <div>
            <span className="text-[11px] font-bold uppercase text-slate-400 block">Full Name</span>
            <strong className="text-slate-900 inline-flex items-center gap-1.5 mt-0.5">
              <User className="w-4 h-4 text-blue-600" /> {profile?.fullName || user?.fullName}
            </strong>
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase text-slate-400 block">Email</span>
            <span className="text-slate-700 inline-flex items-center gap-1.5 mt-0.5">
              <Mail className="w-4 h-4 text-slate-400" /> {profile?.email || user?.email}
            </span>
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase text-slate-400 block">Phone</span>
            <span className="text-slate-700 inline-flex items-center gap-1.5 mt-0.5">
              <Phone className="w-4 h-4 text-slate-400" /> {profile?.phone || '—'}
            </span>
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase text-slate-400 block">Assigned District</span>
            <strong className="text-blue-700 inline-flex items-center gap-1.5 mt-0.5">
              <MapPin className="w-4 h-4 text-blue-600" /> {profile?.district || '—'}
            </strong>
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase text-slate-400 block">Role</span>
            <span className="text-slate-700 inline-flex items-center gap-1.5 mt-0.5">
              <Shield className="w-4 h-4 text-blue-600" /> Field Assessor
            </span>
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase text-slate-400 block">Active Assigned Cases</span>
            <strong className="text-slate-900">{profile?.activeCases ?? 0}</strong>
          </div>
        </div>
        <p className="text-xs text-slate-500 mt-5 pt-4 border-t border-slate-100">
          Need to update your contact details, district territory, or availability? Please contact your System Administrator.
        </p>
      </Card>
    </div>
  );
}
