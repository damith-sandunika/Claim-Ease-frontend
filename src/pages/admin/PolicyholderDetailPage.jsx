import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  Calendar,
  Camera,
  Car,
  ClipboardList,
  CreditCard,
  Edit3,
  FileText,
  Mail,
  MapPin,
  Phone,
  Plus,
  Printer,
  Shield,
  Wallet,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { adminApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card, DataTable, EmptyState, Spinner, StatCard } from '../../components/common/UI';
import { ClaimStatusBadge, SuspiciousBadge } from '../../components/claims/ClaimBadges';
import PageTitleBanner from '../../components/layout/PageTitleBanner';
import { formatRs } from '../../utils/formatCurrency';
import { formatDate, formatDateTime } from '../../utils/formatDate';

export default function PolicyholderDetailPage() {
  const { id } = useParams();
  const [holder, setHolder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('vehicles');
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  useEffect(() => {
    adminApi
      .getPolicyholderDetail(id)
      .then(setHolder)
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Spinner text="Loading policyholder profile..." />;
  if (!holder) return null;

  const policies = holder.policies || [];
  const claims = holder.claims || [];
  const activePolicies = policies.filter((p) => p.status === 'ACTIVE');
  const totalSumInsured = activePolicies.reduce((s, p) => s + Number(p.coverAmount || 0), 0);
  const settledClaims = claims.filter((c) => c.status === 'PAID');
  const openClaims = claims.filter((c) => c.status !== 'PAID' && c.status !== 'REJECTED');
  const totalPayout = claims.reduce((s, c) => s + Number(c.approvedAmount || 0), 0);

  const isExpiringSoon = (endDate) => {
    if (!endDate) return false;
    const diffDays = (new Date(endDate) - new Date()) / (1000 * 60 * 60 * 24);
    return diffDays >= 0 && diffDays <= 30;
  };

  return (
    <div className="space-y-5 w-full">
      <PageTitleBanner
        title={holder.fullName}
        subtitle={`Policyholder Profile • NIC: ${holder.nicNumber || 'Not provided'}`}
        backHref="/admin/policyholders"
        actions={
          <Link to="/admin/policies/new">
            <Button size="sm">
              <Plus className="w-4 h-4" /> Issue New Policy
            </Button>
          </Link>
        }
      />

      {/* Profile Hero Card */}
      <div className="rounded-lg bg-white border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 px-5 py-5 sm:px-6 text-white">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <div className="relative shrink-0">
                {holder.profileImageUrl ? (
                  <img
                    src={holder.profileImageUrl}
                    alt={holder.fullName}
                    className="w-16 h-16 rounded-full object-cover shadow-md ring-2 ring-white/30"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center text-xl font-black text-white shadow-md ring-2 ring-white/20">
                    {holder.fullName?.charAt(0)?.toUpperCase() || 'P'}
                  </div>
                )}
                <label
                  className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-blue-600 hover:bg-blue-500 text-white flex items-center justify-center shadow-md cursor-pointer border-2 border-slate-900"
                  title="Upload / Change Policyholder Photo"
                >
                  <Camera className="w-3.5 h-3.5" />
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
                        setHolder((prev) => ({ ...prev, profileImageUrl: updated.profileImageUrl }));
                        toast.success('Policyholder photo updated!');
                      } catch (err) {
                        toast.error(getErrorMessage(err));
                      } finally {
                        setUploadingAvatar(false);
                      }
                    }}
                  />
                </label>
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg sm:text-xl font-black tracking-tight truncate">{holder.fullName}</h2>
                  <span
                    className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider ${
                      holder.isActive ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30' : 'bg-rose-500/20 text-rose-300 border border-rose-400/30'
                    }`}
                  >
                    {holder.isActive ? 'Active Account' : 'Disabled'}
                  </span>
                </div>
                <p className="text-xs text-blue-200/90 mt-1 font-mono">
                  NIC / Reg: {holder.nicNumber || '—'} • Member since {formatDate(holder.createdAt)}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-100 px-5 py-3.5 bg-slate-50/60 text-xs">
          <div className="py-2 sm:py-0 sm:pr-4 flex items-center gap-2.5">
            <div className="p-2 rounded-md bg-blue-50 text-blue-600 shrink-0">
              <Phone className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] font-bold uppercase text-slate-400 block">Phone Number</span>
              <a href={`tel:${holder.phone}`} className="font-bold text-slate-800 hover:text-blue-600 truncate block">
                {holder.phone || '—'}
              </a>
            </div>
          </div>

          <div className="py-2 sm:py-0 sm:px-4 flex items-center gap-2.5">
            <div className="p-2 rounded-md bg-indigo-50 text-indigo-600 shrink-0">
              <Mail className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] font-bold uppercase text-slate-400 block">Email Address</span>
              <a href={`mailto:${holder.email}`} className="font-bold text-slate-800 hover:text-blue-600 truncate block">
                {holder.email || '—'}
              </a>
            </div>
          </div>

          <div className="py-2 sm:py-0 sm:pl-4 flex items-center gap-2.5">
            <div className="p-2 rounded-md bg-emerald-50 text-emerald-600 shrink-0">
              <MapPin className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] font-bold uppercase text-slate-400 block">Mailing Address</span>
              <span className="font-semibold text-slate-800 block truncate">
                {holder.address || 'Not provided'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard
          label="Linked Vehicles"
          value={policies.length}
          subtext={`${activePolicies.length} active policies`}
          icon={Car}
          accent="blue"
        />
        <StatCard
          label="Active Sum Insured"
          value={formatRs(totalSumInsured)}
          subtext="Combined vehicle cover"
          icon={Shield}
          accent="indigo"
        />
        <StatCard
          label="Claims Filed"
          value={claims.length}
          subtext={`${openClaims.length} open • ${settledClaims.length} paid`}
          icon={ClipboardList}
          accent="amber"
        />
        <StatCard
          label="Approved Payouts"
          value={formatRs(totalPayout)}
          subtext="Total across all claims"
          icon={Wallet}
          accent="emerald"
        />
      </div>

      {/* Separate Interactive Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2.5">
        <button
          type="button"
          onClick={() => setActiveTab('vehicles')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer ${
            activeTab === 'vehicles'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Car className="w-4 h-4" />
          Linked Vehicles & Policies
          <span
            className={`px-1.5 py-0.5 rounded-md text-[10px] font-black ${
              activeTab === 'vehicles' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            {policies.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('claims')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer ${
            activeTab === 'claims'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <FileText className="w-4 h-4" />
          Claim History
          <span
            className={`px-1.5 py-0.5 rounded-md text-[10px] font-black ${
              activeTab === 'claims' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            {claims.length}
          </span>
        </button>
      </div>

      {/* Tab 1: Linked Vehicles & Policies */}
      {activeTab === 'vehicles' && (
        <div>
          {policies.length === 0 ? (
            <Card>
              <EmptyState
                icon={Car}
                title="No vehicles linked yet"
                description="Issue a vehicle insurance policy for this policyholder to see it here."
                action={
                  <Link to="/admin/policies/new">
                    <Button size="sm"><Plus className="w-4 h-4" /> Issue Policy</Button>
                  </Link>
                }
              />
            </Card>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {policies.map((p) => {
                const expiring = p.status === 'ACTIVE' && isExpiringSoon(p.endDate);
                return (
                  <div
                    key={p.id}
                    className="rounded-lg bg-white border border-slate-200/90 shadow-xs hover:shadow-md hover:border-blue-300 transition-all overflow-hidden flex flex-col justify-between"
                  >
                    <div className="p-4 sm:p-5 space-y-3.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[11px] font-mono font-extrabold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-100">
                              {p.policyNumber}
                            </span>
                            <span className="text-[11px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                              {p.vehicleType}
                            </span>
                            {expiring && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-md">
                                <AlertTriangle className="w-3 h-3" /> Expiring Soon
                              </span>
                            )}
                          </div>
                          <h3 className="text-base sm:text-lg font-black text-slate-900 mt-1.5 truncate">
                            {p.vehicleRegNo} — {p.vehicleMake} {p.vehicleModel} ({p.vehicleYear})
                          </h3>
                        </div>
                        <span
                          className={`px-2.5 py-0.5 rounded-md text-[11px] font-bold shrink-0 ${
                            p.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                          }`}
                        >
                          {p.status}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-3 rounded-md bg-slate-50 border border-slate-100 text-xs">
                        <div>
                          <span className="text-[10px] font-bold uppercase text-slate-400 block">Cover Type</span>
                          <strong className="text-slate-800">{p.coverType?.replaceAll('_', ' ')}</strong>
                        </div>
                        <div>
                          <span className="text-[10px] font-bold uppercase text-slate-400 block">Sum Insured</span>
                          <strong className="text-blue-700">{formatRs(p.coverAmount)}</strong>
                        </div>
                        <div>
                          <span className="text-[10px] font-bold uppercase text-slate-400 block">Excess</span>
                          <strong className="text-slate-800">{formatRs(p.excessAmount)}</strong>
                        </div>
                        {p.annualPremium && (
                          <div>
                            <span className="text-[10px] font-bold uppercase text-slate-400 block">Annual Premium</span>
                            <strong className="text-emerald-700">{formatRs(p.annualPremium)}</strong>
                          </div>
                        )}
                        {p.chassisNumber && (
                          <div>
                            <span className="text-[10px] font-bold uppercase text-slate-400 block">Chassis No</span>
                            <span className="font-mono text-slate-700">{p.chassisNumber}</span>
                          </div>
                        )}
                        {p.fuelType && (
                          <div>
                            <span className="text-[10px] font-bold uppercase text-slate-400 block">Fuel / CC</span>
                            <span className="text-slate-700">{p.fuelType}{p.engineCapacityCc ? ` • ${p.engineCapacityCc}cc` : ''}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="px-4 sm:px-5 py-3 bg-slate-50/70 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="inline-flex items-center gap-1.5 text-slate-600 font-medium">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        {formatDate(p.startDate)} → {formatDate(p.endDate)}
                      </span>
                      <Link to={`/admin/policies/${p.id}/edit`}>
                        <Button size="sm" variant="secondary">
                          <Edit3 className="w-3.5 h-3.5" /> Edit Policy
                        </Button>
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Claim History */}
      {activeTab === 'claims' && (
        <Card title={`Claim History (${claims.length})`} subtitle="All accident claims reported by this policyholder" noPadding>
          {claims.length === 0 ? (
            <EmptyState
              icon={ClipboardList}
              title="No claims filed"
              description="This policyholder has a clean claim record with zero reported accidents."
            />
          ) : (
            <>
              {/* Mobile Claim Cards */}
              <div className="md:hidden divide-y divide-slate-100">
                {claims.map((c) => (
                  <div key={c.id} className="p-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-black text-slate-900">{c.claimNumber}</p>
                        <p className="text-xs text-slate-500">{c.vehicleRegNo} • {c.district}</p>
                      </div>
                      <ClaimStatusBadge status={c.status} />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                      <span>{formatDateTime(c.accidentDate)}</span>
                      <strong className="text-slate-900">
                        {c.approvedAmount ? formatRs(c.approvedAmount) : 'Pending'}
                      </strong>
                    </div>
                    <div className="flex gap-2 pt-1">
                      <Link to={`/officer/claims/${c.id}`} className="flex-1">
                        <Button size="sm" variant="secondary" className="w-full">Inspect Claim</Button>
                      </Link>
                      <Link to={`/claims/${c.id}/voucher`}>
                        <Button size="sm" variant="secondary"><Printer className="w-3.5 h-3.5" /></Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Claim Table */}
              <div className="hidden md:block">
                <DataTable headers={['Claim #', 'Vehicle & Policy', 'Accident Date & District', 'Status', 'Approved Amount', { label: 'Actions', align: 'right' }]}>
                  {claims.map((c) => (
                    <tr key={c.id} className="hover:bg-blue-50/30 transition-colors">
                      <td className="px-5 py-3.5 text-sm font-bold text-slate-900">{c.claimNumber}</td>
                      <td className="px-5 py-3.5">
                        <span className="text-sm font-semibold block text-slate-800">{c.vehicleRegNo}</span>
                        <span className="text-xs text-slate-500">{c.policyNumber}</span>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600">
                        <span className="font-semibold text-slate-800 block">{c.district}</span>
                        <span>{formatDateTime(c.accidentDate)}</span>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex flex-wrap gap-1">
                          <ClaimStatusBadge status={c.status} />
                          <SuspiciousBadge status={c.suspiciousStatus} />
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-sm font-bold text-slate-900">
                        <span className="inline-flex items-center gap-1">
                          <CreditCard className="w-3.5 h-3.5 text-slate-400" />
                          {c.approvedAmount ? formatRs(c.approvedAmount) : '—'}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right space-x-1.5 whitespace-nowrap">
                        <Link to={`/claims/${c.id}/voucher`}>
                          <Button size="sm" variant="secondary"><Printer className="w-3.5 h-3.5" /> Voucher</Button>
                        </Link>
                        <Link to={`/officer/claims/${c.id}`}>
                          <Button size="sm">Inspect</Button>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </DataTable>
              </div>
            </>
          )}
        </Card>
      )}
    </div>
  );
}
