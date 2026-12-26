import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Printer } from 'lucide-react';
import toast from 'react-hot-toast';
import { claimApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Spinner } from '../../components/common/UI';
import PageTitleBanner from '../../components/layout/PageTitleBanner';
import claimEaseLogo from '../../assets/claimease-logo.png';
import { formatRs } from '../../utils/formatCurrency';
import { formatDate, formatDateTime } from '../../utils/formatDate';

export default function ClaimVoucherPage() {
  const { id } = useParams();
  const [claim, setClaim] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    claimApi
      .getDetail(id)
      .then(setClaim)
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Spinner text="Generating claim voucher..." />;
  if (!claim) return null;

  const selectedEstimate = claim.estimates?.find((e) => e.id === claim.selectedEstimateId);

  return (
    <div className="space-y-4">
      <div className="print:hidden">
        <PageTitleBanner
          title={`Claim Voucher & Report — ${claim.claimNumber}`}
          subtitle="Official printable settlement voucher & assessment summary (save as PDF via Print)"
          actions={
            <Button size="sm" onClick={() => window.print()}>
              <Printer className="w-4 h-4" /> Print / Save PDF
            </Button>
          }
        />
      </div>

      {/* Printable Document Sheet */}
      <div className="max-w-4xl mx-auto bg-white rounded-lg border border-slate-200 shadow-sm p-6 sm:p-10 print:shadow-none print:border-none print:p-0 space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between border-b-2 border-slate-900 pb-5">
          <div className="flex items-center gap-3.5">
            <img src={claimEaseLogo} alt="ClaimEase" className="w-14 h-14 object-contain" />
            <div>
              <h1 className="text-xl font-black text-slate-900 tracking-tight">ClaimEase Insurance</h1>
              <p className="text-xs font-semibold text-slate-500">Sri Lanka Vehicle Insurance Claims Portal</p>
              <p className="text-[11px] text-slate-400">Official Claim Assessment & Settlement Voucher</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs font-bold uppercase text-slate-500">Claim Reference</p>
            <p className="text-lg font-black text-blue-700">{claim.claimNumber}</p>
            <p className="text-xs font-bold text-slate-700 mt-0.5">Status: {claim.status.replaceAll('_', ' ')}</p>
            <p className="text-[11px] text-slate-400">Generated: {formatDateTime(new Date().toISOString())}</p>
          </div>
        </div>

        {/* Policy & Accident Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
          <div className="p-4 rounded-md bg-slate-50 border border-slate-200 space-y-1.5">
            <h2 className="text-xs font-black uppercase tracking-wider text-slate-800 border-b border-slate-200 pb-1.5 mb-2">
              Policyholder & Vehicle
            </h2>
            <p><span className="text-slate-500">Name:</span> <strong>{claim.policyholder.fullName}</strong></p>
            <p><span className="text-slate-500">NIC / Phone:</span> {claim.policyholder.nicNumber || '—'} • {claim.policyholder.phone}</p>
            <p><span className="text-slate-500">Policy #:</span> <strong>{claim.policy.policyNumber}</strong> ({claim.policy.coverType.replaceAll('_', ' ')})</p>
            <p><span className="text-slate-500">Vehicle:</span> <strong>{claim.policy.vehicleRegNo}</strong> — {claim.policy.vehicleMake} {claim.policy.vehicleModel} ({claim.policy.vehicleYear})</p>
            <p><span className="text-slate-500">Sum Insured:</span> <strong>{formatRs(claim.policy.coverAmount)}</strong> | Excess: {formatRs(claim.policy.excessAmount)}</p>
            <p><span className="text-slate-500">Validity:</span> {formatDate(claim.policy.startDate)} to {formatDate(claim.policy.endDate)}</p>
          </div>

          <div className="p-4 rounded-md bg-slate-50 border border-slate-200 space-y-1.5">
            <h2 className="text-xs font-black uppercase tracking-wider text-slate-800 border-b border-slate-200 pb-1.5 mb-2">
              Accident & Assessment
            </h2>
            <p><span className="text-slate-500">Accident Date:</span> <strong>{formatDateTime(claim.accidentDate)}</strong></p>
            <p><span className="text-slate-500">Location:</span> {claim.locationAddress}, {claim.district}</p>
            <p><span className="text-slate-500">Police Report:</span> {claim.policeReportNo || 'N/A'}</p>
            <p><span className="text-slate-500">Policy Check:</span> <strong>{claim.policyCheckPassed ? 'PASSED' : 'FAILED'}</strong></p>
            {claim.assessorReport && (
              <>
                <p><span className="text-slate-500">Assessor:</span> {claim.assessorReport.assessorName} ({claim.assessorReport.damageSeverity})</p>
                <p><span className="text-slate-500">Assessor Est:</span> <strong>{formatRs(claim.assessorReport.estimatedRepairCost)}</strong></p>
              </>
            )}
          </div>
        </div>

        {/* Selected Garage Estimate Line Items */}
        {selectedEstimate && (
          <div>
            <h2 className="text-xs font-black uppercase tracking-wider text-slate-800 mb-2">
              Approved Garage Estimate — {selectedEstimate.garageName} ({selectedEstimate.garageDistrict})
            </h2>
            <table className="w-full text-xs border border-slate-200">
              <thead className="bg-slate-100">
                <tr>
                  <th className="p-2 text-left border-b border-slate-200">Category</th>
                  <th className="p-2 text-left border-b border-slate-200">Description</th>
                  <th className="p-2 text-right border-b border-slate-200">Qty</th>
                  <th className="p-2 text-right border-b border-slate-200">Unit Price</th>
                  <th className="p-2 text-right border-b border-slate-200">Line Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {selectedEstimate.lineItems.map((li) => (
                  <tr key={li.id}>
                    <td className="p-2 font-semibold">{li.category}</td>
                    <td className="p-2">{li.description}</td>
                    <td className="p-2 text-right">{li.quantity}</td>
                    <td className="p-2 text-right">{formatRs(li.unitPrice)}</td>
                    <td className="p-2 text-right font-bold">{formatRs(li.lineTotal)}</td>
                  </tr>
                ))}
                <tr className="bg-slate-50 font-black">
                  <td colSpan={4} className="p-2 text-right">Estimate Grand Total</td>
                  <td className="p-2 text-right text-blue-700">{formatRs(selectedEstimate.totalAmount)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {/* Payment Settlement Box */}
        <div className="p-4 rounded-md bg-emerald-50/70 border border-emerald-200 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase text-emerald-700">Approved & Settled Payout</p>
            <p className="text-2xl font-black text-emerald-900">
              {claim.payment ? formatRs(claim.payment.amount) : claim.approvedAmount ? formatRs(claim.approvedAmount) : 'Pending Approval'}
            </p>
          </div>
          {claim.payment && (
            <div className="text-xs text-emerald-900 space-y-0.5 text-right">
              <p><strong>Paid To:</strong> {claim.payment.recipientName} ({claim.payment.recipientType})</p>
              <p><strong>Method / Ref:</strong> {claim.payment.paymentMethod} • {claim.payment.referenceNumber}</p>
              <p><strong>Settled On:</strong> {formatDateTime(claim.payment.paidAt)}</p>
            </div>
          )}
        </div>

        {/* Signatures */}
        <div className="grid grid-cols-3 gap-6 pt-8 text-center text-xs text-slate-500">
          <div className="border-t border-slate-300 pt-2">Assessor / Claims Officer</div>
          <div className="border-t border-slate-300 pt-2">Claims Manager Approval</div>
          <div className="border-t border-slate-300 pt-2">Policyholder / Garage Receipt</div>
        </div>
      </div>
    </div>
  );
}
