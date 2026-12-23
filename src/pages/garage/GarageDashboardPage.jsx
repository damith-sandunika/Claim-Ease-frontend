import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ClipboardList, Clock, CreditCard, Printer, Receipt, Wrench } from 'lucide-react';
import toast from 'react-hot-toast';
import { estimateApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card, EmptyState, Spinner, StatCard } from '../../components/common/UI';
import PageTitleBanner from '../../components/layout/PageTitleBanner';
import { formatRs } from '../../utils/formatCurrency';
import { formatDateTime } from '../../utils/formatDate';

export default function GarageDashboardPage() {
  const [estimates, setEstimates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    estimateApi
      .getMyEstimates()
      .then((list) => setEstimates(list || []))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner text="Loading garage dashboard..." />;

  const pending = estimates.filter((e) => e.status === 'REQUESTED');
  const submitted = estimates.filter((e) => e.status === 'SUBMITTED');
  const awarded = estimates.filter((e) => e.status === 'SELECTED');
  const awardedTotal = awarded.reduce((sum, e) => sum + (Number(e.totalAmount) || 0), 0);

  return (
    <div className="space-y-5 w-full">
      <PageTitleBanner
        title="Garage Dashboard"
        subtitle="Track incoming estimate requests, active awarded repairs, work orders, and final billing"
        hideBack
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard label="Pending Quotes" value={pending.length} subtext="Awaiting your estimate" icon={Clock} accent="amber" />
        <StatCard label="Submitted Quotes" value={submitted.length} subtext="Under officer review" icon={ClipboardList} accent="blue" />
        <StatCard label="Awarded Jobs" value={awarded.length} subtext="Approved for repair" icon={CheckCircle2} accent="emerald" />
        <StatCard label="Awarded Value" value={formatRs(awardedTotal)} subtext="Approved repair total" icon={CreditCard} accent="indigo" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card
          title={`Pending Quote Requests (${pending.length})`}
          subtitle="Submit itemized parts & labour quotes promptly"
          action={
            <Link to="/garage/pending">
              <Button size="sm" variant="secondary">View All</Button>
            </Link>
          }
        >
          {pending.length === 0 ? (
            <EmptyState icon={Wrench} title="No pending quote requests" description="New repair quotation requests will appear here." />
          ) : (
            <div className="space-y-3">
              {pending.slice(0, 5).map((e) => (
                <div key={e.id} className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/60 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="font-extrabold text-sm text-slate-900 block">{e.claimNumber}</span>
                    <span className="text-[11px] text-slate-500">Requested: {formatDateTime(e.requestedAt)}</span>
                  </div>
                  <Link to={`/garage/claims/${e.claimId}/estimate`}>
                    <Button size="sm">Submit Quote</Button>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card
          title={`Awarded Repair Jobs (${awarded.length})`}
          subtitle="Print work orders and submit final repair bills upon completion"
          action={
            <Link to="/garage/awarded">
              <Button size="sm" variant="secondary">View All</Button>
            </Link>
          }
        >
          {awarded.length === 0 ? (
            <EmptyState icon={Receipt} title="No awarded repair jobs yet" description="Once an estimate is approved, it will appear here for final billing." />
          ) : (
            <div className="space-y-3">
              {awarded.slice(0, 5).map((e) => (
                <div key={e.id} className="p-3.5 rounded-lg border border-emerald-200 bg-emerald-50/40 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="font-extrabold text-sm text-slate-900 block">{e.claimNumber}</span>
                    <span className="text-xs font-bold text-emerald-700">{formatRs(e.totalAmount)} • {e.estimatedDays} days</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <a
                      href={`/print/claim/${e.claimId}/GARAGE_WORK_ORDER`}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Print Work Order"
                    >
                      <Button size="sm" variant="secondary" className="px-2.5">
                        <Printer className="w-3.5 h-3.5" />
                      </Button>
                    </a>
                    <Link to={`/garage/claims/${e.claimId}/final-bill`}>
                      <Button size="sm" variant="success">Final Bill</Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
