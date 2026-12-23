import { useCallback, useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { AlertTriangle, Clock, Download, FileCheck2, Wallet } from 'lucide-react';
import toast from 'react-hot-toast';
import { masterDataApi, reportApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card, Spinner, StatCard } from '../../components/common/UI';
import PageTitleBanner from '../../components/layout/PageTitleBanner';
import { SRI_LANKA_DISTRICTS } from '../../utils/sriLankaDistricts';
import { formatRs } from '../../utils/formatCurrency';

const PIE_COLORS = ['#4f46e5', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#14b8a6'];

export default function ManagerAnalyticsPage() {
  const [summary, setSummary] = useState(null);
  const [vehicleTypes, setVehicleTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ fromDate: '', toDate: '', district: '', vehicleType: '' });

  useEffect(() => {
    masterDataApi.getVehicleTypes(false).then(setVehicleTypes).catch(() => {});
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => Boolean(v)));
      setSummary(await reportApi.summary(params));
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    load();
  }, [load]);

  const handleExport = async () => {
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => Boolean(v)));
      const blob = await reportApi.exportCsv(params);
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'claimease-report.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to export CSV'));
    }
  };

  return (
    <div className="space-y-5">
      <PageTitleBanner
        title="Claims Analytics & Performance"
        subtitle="Monitor claim volumes, settlement turnaround times, payouts by area & vehicle type"
        actions={
          <Button size="sm" onClick={handleExport}>
            <Download className="h-4 w-4" /> Export CSV
          </Button>
        }
      />

      <Card>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input
            type="date"
            value={filters.fromDate}
            onChange={(e) => setFilters((f) => ({ ...f, fromDate: e.target.value }))}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="date"
            value={filters.toDate}
            onChange={(e) => setFilters((f) => ({ ...f, toDate: e.target.value }))}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
          <select
            value={filters.district}
            onChange={(e) => setFilters((f) => ({ ...f, district: e.target.value }))}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
          >
            <option value="">All Districts</option>
            {SRI_LANKA_DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
          <select
            value={filters.vehicleType}
            onChange={(e) => setFilters((f) => ({ ...f, vehicleType: e.target.value }))}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
          >
            <option value="">All Vehicle Types</option>
            {vehicleTypes.map((v) => <option key={v.id} value={v.code}>{v.name}</option>)}
          </select>
        </div>
      </Card>

      {loading || !summary ? (
        <Spinner text="Crunching analytics..." />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Total Claims" value={summary.totalClaims} subtext={`${summary.openClaims} open • ${summary.paidClaims} paid`} icon={FileCheck2} accent="indigo" />
            <StatCard label="Avg Settlement Time" value={`${summary.averageSettlementDays} days`} subtext="From report to payout" icon={Clock} accent="sky" />
            <StatCard label="Total Amount Paid" value={formatRs(summary.totalAmountPaid)} subtext={`Pending: ${formatRs(summary.pendingApprovalValue)}`} icon={Wallet} accent="emerald" />
            <StatCard label="Flagged Suspicious" value={summary.flaggedSuspicious} subtext={`${summary.rejectedClaims} rejected`} icon={AlertTriangle} accent="rose" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card title="Claims by Sri Lankan Area / District">
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={summary.byArea}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#4f46e5" radius={[8, 8, 0, 0]} name="Claims" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card title="Claims by Vehicle Type">
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={summary.byVehicleType} dataKey="count" nameKey="label" cx="50%" cy="50%" outerRadius={95} label>
                      {summary.byVehicleType.map((_, idx) => (
                        <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
