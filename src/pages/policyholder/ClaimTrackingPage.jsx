import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, ExternalLink, Printer, Upload, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { claimApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card, Spinner } from '../../components/common/UI';
import { ClaimStatusBadge, ClaimTimeline, SuspiciousBadge } from '../../components/claims/ClaimBadges';
import LocationPickerMap from '../../components/map/LocationPickerMap';
import PageTitleBanner from '../../components/layout/PageTitleBanner';
import { formatRs } from '../../utils/formatCurrency';
import { formatDateTime } from '../../utils/formatDate';

export default function ClaimTrackingPage() {
  const { id } = useParams();
  const [claim, setClaim] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const load = useCallback(async () => {
    try {
      setClaim(await claimApi.getDetail(id));
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load claim'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      await claimApi.uploadDocument(id, file, 'ACCIDENT_PHOTO');
      toast.success('Document uploaded');
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  if (loading) return <Spinner text="Loading claim details..." />;
  if (!claim) return null;

  return (
    <div className="space-y-5">
      <PageTitleBanner
        title={`Claim ${claim.claimNumber}`}
        subtitle={`${claim.policy.vehicleRegNo} (${claim.policy.vehicleMake} ${claim.policy.vehicleModel}) • Reported ${formatDateTime(claim.createdAt)}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <ClaimStatusBadge status={claim.status} />
            <SuspiciousBadge status={claim.suspiciousStatus} />
            <a href={`/print/claim/${id}/CLAIM_ACKNOWLEDGEMENT`} target="_blank" rel="noopener noreferrer" title="Print Acknowledgement Receipt">
              <Button variant="secondary" size="sm">
                <Printer className="w-3.5 h-3.5" /> Ack. Receipt
              </Button>
            </a>
            {claim.status === 'PAID' && (
              <a href={`/print/claim/${id}/PAYMENT_ADVICE`} target="_blank" rel="noopener noreferrer" title="Print Payment Advice">
                <Button variant="secondary" size="sm">
                  <Printer className="w-3.5 h-3.5" /> Payment Advice
                </Button>
              </a>
            )}
            <a href={`/claims/${id}/voucher`} target="_blank" rel="noopener noreferrer" title="Print Settlement Voucher">
              <Button variant="secondary" size="sm">
                <Printer className="w-3.5 h-3.5" /> Settlement Voucher
              </Button>
            </a>
          </div>
        }
      />

      {claim.status === 'REJECTED' && claim.rejectionReason && (
        <div className="p-4 rounded-lg bg-rose-50 border border-rose-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <XCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-bold text-rose-900">Claim Rejection Reason</h3>
              <p className="text-sm text-rose-800 mt-1">{claim.rejectionReason}</p>
            </div>
          </div>
          <a href={`/print/claim/${id}/CLAIM_REJECTION_LETTER`} target="_blank" rel="noopener noreferrer" title="Print Rejection Letter">
            <Button variant="danger" size="sm">
              <Printer className="w-3.5 h-3.5" /> Rejection Letter
            </Button>
          </a>
        </div>
      )}

      <Card title="Live Claim Progress">
        <ClaimTimeline status={claim.status} />
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Accident & Policy Summary">
          <dl className="space-y-2.5 text-sm">
            <div className="flex justify-between"><dt className="text-slate-500">Policy Number</dt><dd className="font-semibold">{claim.policy.policyNumber}</dd></div>
            <div className="flex justify-between"><dt className="text-slate-500">Cover Type</dt><dd className="font-medium">{claim.policy.coverType.replaceAll('_', ' ')}</dd></div>
            <div className="flex justify-between"><dt className="text-slate-500">Cover Limit</dt><dd className="font-semibold">{formatRs(claim.policy.coverAmount)}</dd></div>
            <div className="flex justify-between"><dt className="text-slate-500">Accident Date</dt><dd>{formatDateTime(claim.accidentDate)}</dd></div>
            <div className="flex justify-between"><dt className="text-slate-500">Location</dt><dd className="text-right">{claim.locationAddress}, {claim.district}</dd></div>
            <div className="flex justify-between"><dt className="text-slate-500">Assigned Assessor</dt><dd className="font-medium">{claim.assignedAssessor?.fullName || 'Pending Assignment'}</dd></div>
            <div className="flex justify-between"><dt className="text-slate-500">Approved Amount</dt><dd className="font-bold text-emerald-700">{claim.approvedAmount ? formatRs(claim.approvedAmount) : 'Pending'}</dd></div>
          </dl>

          <div className={`mt-4 p-3 rounded-xl text-xs flex items-start gap-2 ${
            claim.policyCheckPassed ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800'
          }`}>
            {claim.policyCheckPassed ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <AlertCircle className="h-4 w-4 shrink-0" />}
            <span>{claim.policyCheckNotes}</span>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100">
            <p className="text-xs font-semibold text-slate-500 uppercase mb-1">Description</p>
            <p className="text-sm text-slate-700">{claim.description}</p>
          </div>
        </Card>

        <Card title="Accident Site Map">
          <LocationPickerMap lat={claim.accidentLat} lng={claim.accidentLng} readOnly height="280px" />
        </Card>
      </div>

      {claim.payment && (
        <Card title="Settlement Payment Details">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-sm">
            <div><span className="text-xs text-slate-500 block">Paid Amount</span><strong className="text-emerald-700 text-lg">{formatRs(claim.payment.amount)}</strong></div>
            <div><span className="text-xs text-slate-500 block">Paid To</span><strong>{claim.payment.recipientName} ({claim.payment.recipientType})</strong></div>
            <div><span className="text-xs text-slate-500 block">Method & Ref</span><strong>{claim.payment.paymentMethod} • {claim.payment.referenceNumber}</strong></div>
            <div><span className="text-xs text-slate-500 block">Settled On</span><strong>{formatDateTime(claim.payment.paidAt)}</strong></div>
          </div>
        </Card>
      )}

      <Card
        title="Photos & Documents"
        action={
          <label className="inline-flex">
            <Button variant="secondary" size="sm" loading={uploading} onClick={() => document.getElementById('doc-upload')?.click()}>
              <Upload className="h-3.5 w-3.5" /> Add Photo/Doc
            </Button>
            <input id="doc-upload" type="file" className="hidden" onChange={handleUpload} />
          </label>
        }
      >
        {claim.documents.length === 0 ? (
          <p className="text-xs text-slate-500">No documents uploaded yet.</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {claim.documents.map((doc) => (
              <a
                key={doc.id}
                href={doc.fileUrl}
                target="_blank"
                rel="noreferrer"
                className="group border border-slate-200 rounded-xl p-3 hover:border-indigo-400 transition-colors flex flex-col justify-between"
              >
                <div className="text-xs font-semibold text-indigo-600 mb-1">{doc.documentCategory.replaceAll('_', ' ')}</div>
                <div className="text-xs text-slate-700 truncate">{doc.fileName}</div>
                <div className="flex items-center justify-between text-[11px] text-slate-400 mt-2">
                  <span>{doc.uploadedByName}</span>
                  <ExternalLink className="h-3.5 w-3.5 group-hover:text-indigo-600" />
                </div>
              </a>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
