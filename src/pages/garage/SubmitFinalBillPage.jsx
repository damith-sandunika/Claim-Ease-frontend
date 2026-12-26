import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Form, Formik } from 'formik';
import {
  AlertTriangle,
  Car,
  CheckCircle2,
  ExternalLink,
  FileText,
  MapPin,
  Receipt,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { claimApi, estimateApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card, Spinner } from '../../components/common/UI';
import { ClaimStatusBadge } from '../../components/claims/ClaimBadges';
import { FormInput, FormTextarea } from '../../components/forms/FormikFields';
import PageTitleBanner from '../../components/layout/PageTitleBanner';
import { finalBillSchema } from '../../validations/schemas';
import { formatRs } from '../../utils/formatCurrency';

function isImageUrl(url) {
  return /\.(jpg|jpeg|png|webp|gif)(\?|$)/i.test(url || '');
}

export default function SubmitFinalBillPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [claim, setClaim] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    claimApi
      .getDetail(id)
      .then(setClaim)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Spinner text="Loading approved work order details..." />;

  const policy = claim?.policy || {};
  const primaryPhoto =
    policy.baselinePhotosByAngle?.FRONT ||
    policy.vehiclePhotoUrls?.[0] ||
    (claim?.documents || []).find((d) => isImageUrl(d.fileUrl))?.fileUrl ||
    null;

  const selectedEstimate = (claim?.estimates || []).find(
    (e) => e.id === claim?.selectedEstimateId || e.status === 'SELECTED'
  );
  const approvedRef = Number(
    claim?.approvedAmount ?? selectedEstimate?.totalAmount ?? claim?.recommendedAmount ?? 0
  );

  return (
    <div className="space-y-5 w-full">
      <PageTitleBanner
        title={claim ? `Submit Final Repair Bill — ${claim.claimNumber}` : 'Submit Final Repair Bill'}
        subtitle="Upload your signed final tax invoice and confirm the settlement amount (Rs.) for payout"
        backHref="/garage/awarded"
        badges={claim ? <ClaimStatusBadge status={claim.status} /> : null}
      />

      {/* Vehicle Identity & Approved Work Order Banner */}
      {claim && (
        <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
          <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 px-5 py-4 text-white flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              {primaryPhoto ? (
                <img
                  src={primaryPhoto}
                  alt={policy.vehicleRegNo}
                  className="w-24 h-16 rounded-lg object-cover ring-2 ring-white/25 shadow-md shrink-0"
                />
              ) : (
                <div className="w-24 h-16 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                  <Car className="w-7 h-7 text-blue-200" />
                </div>
              )}
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded bg-blue-500/25 border border-blue-400/40 text-xs font-black tracking-wide">
                    {policy.vehicleRegNo || 'Vehicle'}
                  </span>
                  <span className="text-sm sm:text-base font-black truncate">
                    {[policy.vehicleMake, policy.vehicleModel, policy.vehicleYear].filter(Boolean).join(' ') || 'Insured Vehicle'}
                  </span>
                  {policy.vehicleColor && (
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-white/10 text-blue-100">
                      {policy.vehicleColor}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs text-blue-200/90 mt-1">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" /> {claim.district}
                  </span>
                  <span>Policy: <strong>{policy.policyNumber}</strong></span>
                  {selectedEstimate?.garageName && (
                    <span>Awarded Garage: <strong>{selectedEstimate.garageName}</strong></span>
                  )}
                </div>
              </div>
            </div>

            {approvedRef > 0 && (
              <div className="px-4 py-2 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-right">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-200 block">
                  Approved Payout Reference
                </span>
                <strong className="text-base font-black text-white">
                  {formatRs(approvedRef)}
                </strong>
              </div>
            )}
          </div>

          {selectedEstimate?.lineItems?.length > 0 && (
            <div className="px-5 py-3 bg-slate-50/80 border-t border-slate-100">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 mb-2">
                Approved Estimate Scope ({selectedEstimate.lineItems.length} items • Est. {formatRs(selectedEstimate.totalAmount)})
              </p>
              <div className="flex flex-wrap gap-2">
                {selectedEstimate.lineItems.map((li) => (
                  <span
                    key={li.id}
                    className="px-2.5 py-1 rounded-md bg-white border border-slate-200 text-[11px] font-semibold text-slate-700"
                  >
                    <strong className="text-blue-700">[{li.category}]</strong> {li.description} —{' '}
                    <strong>{formatRs(li.lineTotal)}</strong>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 2-Column Final Bill Form + Sticky Variance Summary */}
      <Formik
        enableReinitialize
        initialValues={{
          finalAmount: approvedRef > 0 ? String(approvedRef) : '',
          invoiceUrl: '',
          varianceNotes: '',
        }}
        validationSchema={finalBillSchema}
        onSubmit={async (values, { setSubmitting }) => {
          try {
            await estimateApi.submitFinalBill(id, {
              finalAmount: Number(values.finalAmount),
              invoiceUrl: values.invoiceUrl,
              varianceNotes: values.varianceNotes,
            });
            toast.success('Final bill submitted for payment!');
            navigate('/garage/requests');
          } catch (err) {
            toast.error(getErrorMessage(err));
          } finally {
            setSubmitting(false);
          }
        }}
      >
        {({ values, setFieldValue, isSubmitting }) => {
          const enteredAmt = Number(values.finalAmount) || 0;
          const variance = approvedRef > 0 ? enteredAmt - approvedRef : 0;
          const exceedsApproved = approvedRef > 0 && variance > 0;

          return (
            <Form className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Left 8 Cols */}
              <div className="lg:col-span-8 space-y-5">
                <Card
                  title="1. Final Invoice Amount & Signed Document"
                  subtitle="Confirm the exact final repair invoice amount and attach the stamped garage invoice"
                >
                  <div className="space-y-4">
                    <FormInput
                      label="Final Bill Amount (Rs.)"
                      name="finalAmount"
                      type="number"
                      placeholder="145000"
                      helper="Must match the grand total on your signed final garage invoice"
                    />

                    <div className="space-y-2">
                      <label className="block text-xs font-bold text-slate-700">
                        Signed Final Invoice Document *
                      </label>
                      <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/80 p-4 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                              <FileText className="w-5 h-5" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-extrabold text-slate-800">
                                {values.invoiceUrl ? 'Final Invoice Uploaded' : 'Upload Final Garage Invoice'}
                              </p>
                              <p className="text-[11px] text-slate-500">
                                PDF, JPG, PNG or WEBP • Max 10 MB
                              </p>
                            </div>
                          </div>

                          <label className="inline-flex">
                            <Button
                              type="button"
                              variant="secondary"
                              size="sm"
                              loading={uploading}
                              onClick={() => document.getElementById('invoice-upload')?.click()}
                            >
                              <Upload className="h-3.5 w-3.5" /> {values.invoiceUrl ? 'Replace File' : 'Upload Final Invoice'}
                            </Button>
                            <input
                              id="invoice-upload"
                              type="file"
                              accept=".jpg,.jpeg,.png,.webp,.pdf,image/jpeg,image/png,image/webp,application/pdf"
                              className="hidden"
                              onChange={async (e) => {
                                const file = e.target.files?.[0];
                                e.target.value = '';
                                if (!file) return;
                                if (file.size > 10 * 1024 * 1024) {
                                  toast.error('Invoice file must be under 10 MB');
                                  return;
                                }
                                setUploading(true);
                                try {
                                  const doc = await claimApi.uploadDocument(id, file, 'FINAL_INVOICE');
                                  setFieldValue('invoiceUrl', doc.fileUrl);
                                  toast.success('Final invoice uploaded!');
                                } catch (err) {
                                  toast.error(getErrorMessage(err));
                                } finally {
                                  setUploading(false);
                                }
                              }}
                            />
                          </label>
                        </div>

                        {values.invoiceUrl && (
                          <div className="pt-2 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                            {isImageUrl(values.invoiceUrl) ? (
                              <img
                                src={values.invoiceUrl}
                                alt="Final Invoice Preview"
                                className="h-28 rounded-lg border border-slate-200 object-contain bg-white"
                              />
                            ) : null}
                            <a
                              href={values.invoiceUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 hover:underline"
                            >
                              Open Uploaded Invoice <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          </div>
                        )}
                      </div>
                      <FormInput label="Invoice URL (Auto-filled after upload)" name="invoiceUrl" placeholder="Upload signed invoice PDF/image above" />
                    </div>

                    <FormTextarea
                      label={
                        exceedsApproved
                          ? 'Variance Explanation (Required — Final Bill Exceeds Approved Amount)'
                          : 'Variance / Completion Notes (Optional)'
                      }
                      name="varianceNotes"
                      rows={3}
                      placeholder="Explain any additional parts/labor discovered during repair, or add warranty & vehicle handover remarks..."
                    />
                  </div>
                </Card>
              </div>

              {/* Right 4 Cols: Sticky Live Settlement & Variance Summary */}
              <div className="lg:col-span-4 lg:sticky lg:top-20">
                <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                  <div className="bg-slate-900 px-5 py-3.5 text-white flex items-center gap-2">
                    <Receipt className="w-4 h-4 text-emerald-400" />
                    <span className="text-xs font-extrabold uppercase tracking-wider">Settlement Summary</span>
                  </div>

                  <div className="p-5 space-y-4 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-500">Approved Amount</span>
                      <strong className="text-slate-900">{approvedRef > 0 ? formatRs(approvedRef) : '—'}</strong>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-500">Final Bill Amount</span>
                      <strong className="text-base text-blue-700">{formatRs(enteredAmt)}</strong>
                    </div>

                    {approvedRef > 0 && (
                      <div
                        className={`p-3 rounded-lg border flex items-start gap-2 ${
                          exceedsApproved
                            ? 'bg-amber-50 border-amber-200 text-amber-900'
                            : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        }`}
                      >
                        {exceedsApproved ? (
                          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                        ) : (
                          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        )}
                        <div>
                          <p className="font-extrabold">
                            {exceedsApproved
                              ? `Variance: +${formatRs(variance)}`
                              : variance < 0
                              ? `Under Budget by ${formatRs(Math.abs(variance))}`
                              : 'Exact Match with Approved Amount'}
                          </p>
                          <p className="text-[11px] opacity-85 mt-0.5">
                            {exceedsApproved
                              ? 'Please explain the extra cost clearly in Variance Notes for Claims Officer review.'
                              : 'Ready for fast-track final settlement payment.'}
                          </p>
                        </div>
                      </div>
                    )}

                    <div className="space-y-2 pt-2 border-t border-slate-100">
                      <Button type="submit" variant="success" size="lg" loading={isSubmitting} className="w-full justify-center">
                        <CheckCircle2 className="w-4 h-4" /> Submit Final Bill
                      </Button>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        className="w-full justify-center"
                        onClick={() => navigate('/garage/requests')}
                      >
                        Cancel & Go Back
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </Form>
          );
        }}
      </Formik>
    </div>
  );
}
