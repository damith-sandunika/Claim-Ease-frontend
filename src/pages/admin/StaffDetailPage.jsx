import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Camera, ClipboardList, Clock, Edit3, Mail, MapPin, Phone, Shield, UserCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card, DataTable, Spinner, StatCard } from '../../components/common/UI';
import { ClaimStatusBadge, SuspiciousBadge } from '../../components/claims/ClaimBadges';
import PageTitleBanner from '../../components/layout/PageTitleBanner';
import { formatRs } from '../../utils/formatCurrency';
import { formatDate, formatDateTime } from '../../utils/formatDate';

export default function StaffDetailPage() {
  const { id } = useParams();
  const [staff, setStaff] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  useEffect(() => {
    adminApi
      .getStaffDetail(id)
      .then(setStaff)
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Spinner text="Loading staff profile & jobs..." />;
  if (!staff) return null;

  const jobs = staff.assignedJobs || [];
  const activeJobs = jobs.filter((j) => j.status !== 'PAID' && j.status !== 'REJECTED').length;

  return (
    <div className="space-y-5 w-full">
      <PageTitleBanner
        title={staff.fullName}
        subtitle={`${staff.employeeCode ? `${staff.employeeCode} • ` : ''}${staff.designation || (staff.role === 'ASSESSOR' ? 'FIELD OFFICER' : staff.role.replaceAll('_', ' '))} • ${staff.branch || 'Head Office'} • ${staff.isActive ? 'ACTIVE' : 'DISABLED'}`}
        backHref="/admin/users"
        actions={
          <Link to={`/admin/users/${id}/edit`}>
            <Button size="sm">
              <Edit3 className="w-4 h-4" /> Edit Staff
            </Button>
          </Link>
        }
      />

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard label="Role" value={staff.role === 'ASSESSOR' ? 'FIELD OFFICER' : staff.role.replaceAll('_', ' ')} icon={Shield} accent="blue" />
        <StatCard label="Assigned Jobs" value={jobs.length} subtext={`${activeJobs} currently active`} icon={ClipboardList} accent="indigo" />
        <StatCard label="Audited Actions" value={(staff.recentActivity || []).length} subtext="Recent recorded decisions" icon={UserCheck} accent="emerald" />
        <StatCard
          label={staff.assessorProfile ? 'Field Officer Status' : 'Account Status'}
          value={staff.assessorProfile ? staff.assessorProfile.availabilityStatus : staff.isActive ? 'ACTIVE' : 'DISABLED'}
          subtext={staff.assessorProfile ? `District: ${staff.assessorProfile.district}` : `Joined ${formatDate(staff.createdAt)}`}
          icon={MapPin}
          accent={staff.isActive ? 'sky' : 'rose'}
        />
      </div>

      {/* Staff Profile & Field Officer Details */}
      <Card title="Staff Profile, HR & Contact Information">
        <div className="flex flex-wrap items-center gap-4 pb-4 mb-4 border-b border-slate-100">
          {staff.profileImageUrl ? (
            <img src={staff.profileImageUrl} alt={staff.fullName} className="w-16 h-16 rounded-full object-cover border border-slate-200 shrink-0" />
          ) : (
            <div className="w-16 h-16 rounded-full bg-blue-100 text-blue-700 font-black text-xl flex items-center justify-center shrink-0">
              {staff.fullName?.charAt(0)?.toUpperCase() || 'S'}
            </div>
          )}
          <div>
            <p className="text-sm font-extrabold text-slate-900">{staff.fullName}</p>
            <p className="text-xs text-slate-500 mb-1.5">{staff.email}</p>
            <label className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-bold cursor-pointer">
              <Camera className="w-3.5 h-3.5" /> {uploadingAvatar ? 'Uploading...' : 'Update Profile Photo'}
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                className="hidden"
                disabled={uploadingAvatar}
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  if (!file) return;
                  setUploadingAvatar(true);
                  try {
                    const updated = await adminApi.uploadUserAvatar(id, file);
                    setStaff((prev) => ({ ...prev, profileImageUrl: updated.profileImageUrl }));
                    toast.success('Staff photo updated!');
                  } catch (err) {
                    toast.error(getErrorMessage(err));
                  } finally {
                    setUploadingAvatar(false);
                  }
                }}
              />
            </label>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
          <div>
            <span className="text-[11px] font-bold uppercase text-slate-400 block">Employee Code</span>
            <strong className="font-mono text-blue-700">{staff.employeeCode || '—'}</strong>
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase text-slate-400 block">Full Name</span>
            <strong className="text-slate-900">{staff.fullName}</strong>
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase text-slate-400 block">Department & Designation</span>
            <span className="text-slate-800 font-semibold">{staff.department || '—'} • {staff.designation || staff.role.replaceAll('_', ' ')}</span>
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase text-slate-400 block">Branch / Office</span>
            <span className="text-slate-800 font-semibold">{staff.branch || '—'}</span>
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase text-slate-400 block">Email</span>
            <span className="inline-flex items-center gap-1.5 text-slate-700"><Mail className="w-3.5 h-3.5 text-slate-400" /> {staff.email}</span>
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase text-slate-400 block">Phone</span>
            <span className="inline-flex items-center gap-1.5 text-slate-700"><Phone className="w-3.5 h-3.5 text-slate-400" /> {staff.phone}</span>
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase text-slate-400 block">NIC & Date of Birth</span>
            <span className="text-slate-700">{staff.nicNumber || '—'}{staff.dateOfBirth ? ` • DOB: ${formatDate(staff.dateOfBirth)}` : ''}</span>
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase text-slate-400 block">Joined Date</span>
            <span className="text-slate-700">{staff.joinedDate ? formatDate(staff.joinedDate) : formatDate(staff.createdAt)}</span>
          </div>
          <div className="sm:col-span-2">
            <span className="text-[11px] font-bold uppercase text-slate-400 block">Residential Address</span>
            <span className="text-slate-700">{staff.address || '—'}</span>
          </div>
          <div className="sm:col-span-2">
            <span className="text-[11px] font-bold uppercase text-slate-400 block">Emergency Contact</span>
            <span className="text-slate-700">
              {staff.emergencyContactName || '—'}{staff.emergencyContactPhone ? ` (${staff.emergencyContactPhone})` : ''}
            </span>
          </div>
          {staff.assessorProfile && (
            <>
              <div>
                <span className="text-[11px] font-bold uppercase text-slate-400 block">Field Officer Base District</span>
                <strong className="text-blue-700">{staff.assessorProfile.district}</strong>
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase text-slate-400 block">GPS Coordinates</span>
                <span className="text-xs font-mono text-slate-600">
                  {staff.assessorProfile.currentLat ? `${staff.assessorProfile.currentLat.toFixed(4)}, ${staff.assessorProfile.currentLng.toFixed(4)}` : 'Not synced yet'}
                </span>
              </div>
            </>
          )}
          {staff.staffNotes && (
            <div className="sm:col-span-2 lg:col-span-4 pt-2 border-t border-slate-100">
              <span className="text-[11px] font-bold uppercase text-slate-400 block mb-0.5">HR / Staff Notes</span>
              <p className="text-xs text-slate-600">{staff.staffNotes}</p>
            </div>
          )}
        </div>
      </Card>

      {/* Assigned Jobs / Claims */}
      <Card
        title={`Assigned Jobs & Cases (${jobs.length})`}
        subtitle={staff.role === 'ASSESSOR' ? 'Accident inspections assigned to this Field Officer' : 'Claims handled or reviewed by this staff member'}
        noPadding
      >
        {jobs.length === 0 ? (
          <p className="p-6 text-xs text-slate-500">No claims currently assigned to this staff member.</p>
        ) : (
          <DataTable headers={['Claim #', 'Policyholder & Vehicle', 'District', 'Status', 'Amount', { label: 'Inspect', align: 'right' }]}>
            {jobs.map((c) => (
              <tr key={c.id} className="hover:bg-blue-50/30 transition-colors">
                <td className="px-5 py-3 text-sm font-bold text-slate-900">{c.claimNumber}</td>
                <td className="px-5 py-3">
                  <span className="text-sm font-semibold block">{c.policyholderName}</span>
                  <span className="text-xs text-slate-500">{c.vehicleRegNo}</span>
                </td>
                <td className="px-5 py-3 text-sm text-slate-600">{c.district}</td>
                <td className="px-5 py-3">
                  <div className="flex flex-wrap gap-1">
                    <ClaimStatusBadge status={c.status} />
                    <SuspiciousBadge status={c.suspiciousStatus} />
                  </div>
                </td>
                <td className="px-5 py-3 text-sm font-bold">{c.approvedAmount ? formatRs(c.approvedAmount) : c.recommendedAmount ? formatRs(c.recommendedAmount) : '—'}</td>
                <td className="px-5 py-3 text-right">
                  <Link to={`/officer/claims/${c.id}`}>
                    <Button size="sm" variant="secondary">Open Claim</Button>
                  </Link>
                </td>
              </tr>
            ))}
          </DataTable>
        )}
      </Card>

      {/* Recent Audited Actions */}
      <Card title={`Recent Work & Activity Log (${(staff.recentActivity || []).length})`} subtitle="Decisions, approvals, reports, and system updates performed by this user">
        {(staff.recentActivity || []).length === 0 ? (
          <p className="text-xs text-slate-500">No audited actions recorded yet.</p>
        ) : (
          <div className="space-y-2">
            {staff.recentActivity.map((log) => (
              <div key={log.id} className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-md bg-slate-50 border border-slate-100 text-xs">
                <div>
                  <span className="font-bold text-slate-900">{log.action}</span>
                  <span className="text-slate-500 ml-1.5">({log.entityType} #{log.entityId})</span>
                  {log.newValue && <span className="text-blue-700 font-semibold"> → {log.newValue}</span>}
                  {log.reason && <p className="text-slate-600 mt-0.5">Reason: {log.reason}</p>}
                </div>
                <span className="text-[11px] text-slate-400 flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {formatDateTime(log.createdAt)}
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
