import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  ClipboardList,
  CreditCard,
  Edit3,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
  Receipt,
  Wrench,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { garageApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card, DataTable, EmptyState, Spinner, StatCard } from '../../components/common/UI';
import PageTitleBanner from '../../components/layout/PageTitleBanner';
import { formatRs } from '../../utils/formatCurrency';
import { formatDate, formatDateTime } from '../../utils/formatDate';

export default function GarageDetailPage() {
  const { id } = useParams();
  const [garage, setGarage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('jobs');

  useEffect(() => {
    garageApi
      .getDetail(id)
      .then(setGarage)
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Spinner text="Loading garage profile & repair history..." />;
  if (!garage) return null;

  const estimates = garage.estimates || [];
  const bills = garage.finalBills || [];

  return (
    <div className="space-y-5 w-full">
      <PageTitleBanner
        title={garage.name}
        subtitle={`Reg: ${garage.registrationNo} • ${garage.district} • Portal Login: ${garage.email}`}
        backHref="/admin/garages"
        badges={
          <>
            <span
              className={`px-2.5 py-0.5 rounded-md text-[11px] font-extrabold uppercase ${
                garage.isApproved ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
              }`}
            >
              {garage.isApproved ? 'APPROVED' : 'SUSPENDED'}
            </span>
            <span
              className={`px-2.5 py-0.5 rounded-md text-[11px] font-extrabold uppercase ${
                garage.accountActive ? 'bg-blue-100 text-blue-700' : 'bg-slate-200 text-slate-600'
              }`}
            >
              {garage.accountActive ? 'LOGIN ACTIVE' : 'LOGIN DISABLED'}
            </span>
          </>
        }
        actions={
          <Link to={`/admin/garages/${id}/edit`}>
            <Button size="sm">
              <Edit3 className="w-4 h-4" /> Edit Garage & Login
            </Button>
          </Link>
        }
      />

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard label="Estimate Requests" value={garage.totalEstimateRequests} subtext="All quotes requested" icon={ClipboardList} accent="blue" />
        <StatCard label="Awarded Jobs" value={garage.awardedJobsCount} subtext="Selected for repair" icon={CheckCircle2} accent="emerald" />
        <StatCard label="Completed Bills" value={garage.completedBillsCount} subtext="Final invoices submitted" icon={Receipt} accent="indigo" />
        <StatCard label="Total Billed" value={formatRs(garage.totalBilledAmount)} subtext="Final repair billing" icon={CreditCard} accent="sky" />
      </div>

      {/* Garage Info & Login Access Card */}
      <Card title="Garage Profile & Portal Access">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
          <div>
            <span className="text-[11px] font-bold uppercase text-slate-400 block">Garage Name</span>
            <strong className="text-slate-900">{garage.name}</strong>
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase text-slate-400 block">Business Reg No</span>
            <strong className="font-mono text-blue-700">{garage.registrationNo}</strong>
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase text-slate-400 block">Portal Login Email</span>
            <span className="inline-flex items-center gap-1.5 text-slate-700 font-semibold">
              <Mail className="w-3.5 h-3.5 text-blue-600" /> {garage.email || '—'}
            </span>
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase text-slate-400 block">Contact Phone</span>
            <span className="inline-flex items-center gap-1.5 text-slate-700">
              <Phone className="w-3.5 h-3.5 text-slate-400" /> {garage.contactPhone}
            </span>
          </div>
          <div className="sm:col-span-2">
            <span className="text-[11px] font-bold uppercase text-slate-400 block">District & Address</span>
            <span className="inline-flex items-center gap-1.5 text-slate-700">
              <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" /> {garage.district} — {garage.address}
            </span>
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase text-slate-400 block">Registered Date</span>
            <span className="text-slate-700">{garage.createdAt ? formatDate(garage.createdAt) : '—'}</span>
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase text-slate-400 block">GPS Coordinates</span>
            <span className="text-xs font-mono text-slate-600">
              {garage.latitude && garage.longitude ? `${garage.latitude}, ${garage.longitude}` : 'Not set'}
            </span>
          </div>
        </div>
      </Card>

      {/* Past Work Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2.5">
        <button
          type="button"
          onClick={() => setActiveTab('jobs')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'jobs'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Wrench className="w-3.5 h-3.5" /> Past Estimates & Repair Jobs ({estimates.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('bills')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'bills'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Receipt className="w-3.5 h-3.5" /> Completed Final Bills ({bills.length})
        </button>
      </div>

      {activeTab === 'jobs' && (
        <Card title={`Repair Estimates & Past Jobs (${estimates.length})`} noPadding>
          {estimates.length === 0 ? (
            <div className="p-6">
              <EmptyState icon={Wrench} title="No past jobs yet" description="Estimate requests and repair jobs assigned to this garage will appear here." />
            </div>
          ) : (
            <DataTable headers={['Claim #', 'Status', 'Quoted Amount', 'Est. Days', 'Requested / Submitted', { label: 'Claim', align: 'right' }]}>
              {estimates.map((est) => (
                <tr key={est.id} className="hover:bg-blue-50/30 transition-colors">
                  <td className="px-5 py-3.5 text-sm font-bold text-slate-900">
                    {est.claimNumber || `Claim #${est.claimId}`}
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`px-2 py-0.5 rounded-md text-xs font-bold ${
                        est.status === 'SELECTED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : est.status === 'SUBMITTED'
                          ? 'bg-blue-100 text-blue-700'
                          : est.status === 'REJECTED'
                          ? 'bg-rose-100 text-rose-700'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {est.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-sm font-bold text-slate-900">
                    {est.totalAmount != null ? formatRs(est.totalAmount) : 'Pending quote'}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-600">
                    {est.estimatedDays ? `${est.estimatedDays} days` : '—'}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-500">
                    {formatDateTime(est.submittedAt || est.requestedAt)}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <a href={`/officer/claims/${est.claimId}`} target="_blank" rel="noopener noreferrer">
                      <Button size="sm" variant="secondary">
                        <ExternalLink className="w-3.5 h-3.5" /> Open
                      </Button>
                    </a>
                  </td>
                </tr>
              ))}
            </DataTable>
          )}
        </Card>
      )}

      {activeTab === 'bills' && (
        <Card title={`Completed Final Repair Bills (${bills.length})`} noPadding>
          {bills.length === 0 ? (
            <div className="p-6">
              <EmptyState icon={Receipt} title="No final bills submitted yet" description="Final invoices submitted after completed repairs will appear here." />
            </div>
          ) : (
            <DataTable headers={['Claim #', 'Final Amount', 'Status', 'Variance Notes', 'Submitted At', { label: 'Actions', align: 'right' }]}>
              {bills.map((b) => (
                <tr key={b.id} className="hover:bg-blue-50/30 transition-colors">
                  <td className="px-5 py-3.5 text-sm font-bold text-slate-900">Claim #{b.claimId}</td>
                  <td className="px-5 py-3.5 text-sm font-black text-blue-700">{formatRs(b.finalAmount)}</td>
                  <td className="px-5 py-3.5">
                    <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-emerald-100 text-emerald-700">
                      {b.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-600 max-w-xs truncate">{b.varianceNotes || '—'}</td>
                  <td className="px-5 py-3.5 text-xs text-slate-500">{formatDateTime(b.submittedAt)}</td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      {b.invoiceUrl && (
                        <a href={b.invoiceUrl} target="_blank" rel="noopener noreferrer">
                          <Button size="sm" variant="secondary">Invoice</Button>
                        </a>
                      )}
                      <a href={`/officer/claims/${b.claimId}`} target="_blank" rel="noopener noreferrer">
                        <Button size="sm" variant="secondary"><ExternalLink className="w-3.5 h-3.5" /></Button>
                      </a>
                    </div>
                  </td>
                </tr>
              ))}
            </DataTable>
          )}
        </Card>
      )}
    </div>
  );
}
