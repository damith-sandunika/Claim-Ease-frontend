import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FieldArray, Form, Formik } from 'formik';
import {
  Calendar,
  Car,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  MapPin,
  Plus,
  Trash2,
  Upload,
  Wrench,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { claimApi, estimateApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card, Modal, Spinner } from '../../components/common/UI';
import { ClaimStatusBadge } from '../../components/claims/ClaimBadges';
import { FormInput, FormSelect, FormTextarea } from '../../components/forms/FormikFields';
import PageTitleBanner from '../../components/layout/PageTitleBanner';
import { submitEstimateSchema } from '../../validations/schemas';
import { LINE_ITEM_CATEGORIES } from '../../utils/constants';
import { formatRs } from '../../utils/formatCurrency';

function isImageDoc(doc) {
  return doc?.contentType?.startsWith('image/') || /\.(jpg|jpeg|png|webp|gif)$/i.test(doc?.fileUrl || '');
}

const CATEGORY_STYLE = {
  PARTS: 'bg-blue-50 text-blue-700 border-blue-200',
  LABOR: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  PAINT: 'bg-amber-50 text-amber-700 border-amber-200',
  TOWING: 'bg-rose-50 text-rose-700 border-rose-200',
  OTHER: 'bg-slate-100 text-slate-700 border-slate-200',
};

export default function SubmitEstimatePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [claim, setClaim] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [previewDoc, setPreviewDoc] = useState(null);

  useEffect(() => {
    claimApi
      .getDetail(id)
      .then(setClaim)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Spinner text="Loading vehicle & damage details..." />;

  const policy = claim?.policy || {};
  const report = claim?.assessorReport || null;
  const primaryPhoto =
    policy.baselinePhotosByAngle?.FRONT ||
    policy.vehiclePhotoUrls?.[0] ||
    (claim?.documents || []).find(isImageDoc)?.fileUrl ||
    null;
  const damagePhotos = (claim?.documents || []).filter(isImageDoc);
  const damagedPartsList = (report?.damagedParts || '')
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <div className="space-y-5 w-full">
      <PageTitleBanner
        title={claim ? `Submit Repair Estimate — ${claim.claimNumber}` : 'Submit Itemized Repair Estimate'}
        subtitle="Inspect the vehicle damage photos & Field Officer scope, then prepare your itemized LKR quotation"
        backHref="/garage/requests"
        badges={claim ? <ClaimStatusBadge status={claim.status} /> : null}
      />

      {/* Vehicle Identity & Field Officer Scope Hero Card */}
      {claim && (
        <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
          <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 px-5 py-4 text-white flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              {primaryPhoto ? (
                <img
                  src={primaryPhoto}
                  alt={policy.vehicleRegNo}
                  onClick={() => setPreviewDoc({ fileUrl: primaryPhoto, fileName: `${policy.vehicleRegNo} Vehicle Photo` })}
                  className="w-24 h-16 rounded-lg object-cover ring-2 ring-white/25 shadow-md shrink-0 cursor-pointer"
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
                  {report?.damageSeverity && (
                    <span className="px-2 py-0.5 rounded bg-rose-500/25 border border-rose-400/40 text-rose-100 text-[10px] font-extrabold uppercase">
                      Severity: {report.damageSeverity}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {report?.estimatedRepairCost && (
              <div className="px-3.5 py-2 rounded-lg bg-white/10 border border-white/15 text-right">
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-200 block">
                  Field Officer Preliminary Est.
                </span>
                <strong className="text-sm font-black text-white">
                  {formatRs(report.estimatedRepairCost)}
                </strong>
              </div>
            )}
          </div>

          {/* Field Officer Damage Scope + Accident Photos Strip */}
          {(damagedPartsList.length > 0 || report?.damageDescription || damagePhotos.length > 0) && (
            <div className="p-4 sm:px-5 bg-slate-50/70 grid grid-cols-1 lg:grid-cols-12 gap-4 text-xs">
              <div className="lg:col-span-7 space-y-2.5">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                  <ClipboardList className="w-3.5 h-3.5 text-blue-600" /> Field Officer Inspection Scope
                </p>
                {damagedPartsList.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {damagedPartsList.map((part, i) => (
                      <span
                        key={i}
                        className="px-2.5 py-1 rounded-md bg-white border border-slate-200 text-[11px] font-bold text-slate-800 shadow-2xs"
                      >
                        {part}
                      </span>
                    ))}
                  </div>
                )}
                {report?.damageDescription && (
                  <p className="p-2.5 rounded-lg bg-white border border-slate-200 text-slate-700 leading-relaxed">
                    {report.damageDescription}
                  </p>
                )}
              </div>

              <div className="lg:col-span-5 space-y-2">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                  <ImageIcon className="w-3.5 h-3.5 text-blue-600" /> Accident & Site Photos ({damagePhotos.length})
                </p>
                {damagePhotos.length === 0 ? (
                  <p className="text-[11px] text-slate-400">No accident photos attached yet.</p>
                ) : (
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {damagePhotos.map((doc) => (
                      <button
                        key={doc.id}
                        type="button"
                        onClick={() => setPreviewDoc(doc)}
                        className="shrink-0 w-24 rounded-lg overflow-hidden border border-slate-200 bg-white hover:border-blue-400 transition-colors cursor-pointer"
                      >
                        <img src={doc.fileUrl} alt={doc.fileName} className="w-24 h-16 object-cover" />
                        <span className="block px-1.5 py-0.5 text-[9px] font-bold text-slate-600 truncate">
                          {doc.fileName}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Quotation Builder Form + Live Sticky Summary */}
      <Formik
        initialValues={{
          estimatedDays: 5,
          notes: '',
          attachmentUrl: '',
          lineItems: [
            { category: 'PARTS', description: '', quantity: 1, unitPrice: '' },
          ],
        }}
        validationSchema={submitEstimateSchema}
        onSubmit={async (values, { setSubmitting }) => {
          try {
            await estimateApi.submitEstimate(id, {
              estimatedDays: Number(values.estimatedDays),
              notes: values.notes,
              attachmentUrl: values.attachmentUrl || null,
              lineItems: values.lineItems.map((li) => ({
                category: li.category,
                description: li.description,
                quantity: Number(li.quantity),
                unitPrice: Number(li.unitPrice),
              })),
            });
            toast.success('Repair estimate submitted!');
            navigate('/garage/requests');
          } catch (err) {
            toast.error(getErrorMessage(err));
          } finally {
            setSubmitting(false);
          }
        }}
      >
        {({ values, setFieldValue, isSubmitting }) => {
          const totalsByCategory = values.lineItems.reduce((acc, li) => {
            const amt = (Number(li.quantity) || 0) * (Number(li.unitPrice) || 0);
            acc[li.category] = (acc[li.category] || 0) + amt;
            return acc;
          }, {});
          const grandTotal = Object.values(totalsByCategory).reduce((s, v) => s + v, 0);

          return (
            <Form className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Left 8 Cols: Itemized Line Items + Supporting Doc */}
              <div className="lg:col-span-8 space-y-5">
                <Card
                  title="1. Itemized Repair Breakdown"
                  subtitle="List each OEM/replacement part, labor charge, paint work, and towing separately"
                >
                  <FieldArray name="lineItems">
                    {({ push, remove }) => (
                      <div className="space-y-3.5">
                        {/* Quick Add Category Buttons */}
                        <div className="flex flex-wrap items-center gap-2 pb-2 border-b border-slate-100">
                          <span className="text-[11px] font-bold uppercase text-slate-400 mr-1">Quick Add:</span>
                          {['PARTS', 'LABOR', 'PAINT', 'TOWING'].map((cat) => (
                            <button
                              key={cat}
                              type="button"
                              onClick={() => push({ category: cat, description: '', quantity: 1, unitPrice: '' })}
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border text-[11px] font-extrabold cursor-pointer transition-opacity hover:opacity-85 ${CATEGORY_STYLE[cat]}`}
                            >
                              <Plus className="w-3 h-3" /> {cat}
                            </button>
                          ))}
                        </div>

                        {values.lineItems.map((item, idx) => {
                          const rowTotal = (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0);
                          return (
                            <div
                              key={idx}
                              className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200 space-y-3 hover:border-blue-300 transition-colors"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                  <span className="w-6 h-6 rounded-full bg-slate-900 text-white text-[11px] font-black flex items-center justify-center">
                                    {idx + 1}
                                  </span>
                                  <span
                                    className={`text-[10px] font-extrabold px-2 py-0.5 rounded border ${
                                      CATEGORY_STYLE[item.category] || CATEGORY_STYLE.OTHER
                                    }`}
                                  >
                                    {item.category}
                                  </span>
                                </div>
                                <div className="flex items-center gap-2.5">
                                  <span className="text-xs font-black text-slate-900">
                                    {formatRs(rowTotal)}
                                  </span>
                                  {values.lineItems.length > 1 && (
                                    <button
                                      type="button"
                                      onClick={() => remove(idx)}
                                      className="p-1.5 rounded-md bg-rose-50 text-rose-600 hover:bg-rose-100 cursor-pointer"
                                      title="Remove line item"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                </div>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                                <div className="sm:col-span-3">
                                  <FormSelect label="Category" name={`lineItems.${idx}.category`}>
                                    {LINE_ITEM_CATEGORIES.map((c) => (
                                      <option key={c} value={c}>{c}</option>
                                    ))}
                                  </FormSelect>
                                </div>
                                <div className="sm:col-span-5">
                                  <FormInput
                                    label="Part / Work Description"
                                    name={`lineItems.${idx}.description`}
                                    placeholder="e.g. Rear Bumper OEM Replacement"
                                  />
                                </div>
                                <div className="sm:col-span-2">
                                  <FormInput label="Qty" name={`lineItems.${idx}.quantity`} type="number" />
                                </div>
                                <div className="sm:col-span-2">
                                  <FormInput label="Unit (Rs.)" name={`lineItems.${idx}.unitPrice`} type="number" placeholder="45000" />
                                </div>
                              </div>
                            </div>
                          );
                        })}

                        <div className="pt-1">
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            onClick={() => push({ category: 'PARTS', description: '', quantity: 1, unitPrice: '' })}
                          >
                            <Plus className="w-3.5 h-3.5" /> Add Another Line Item
                          </Button>
                        </div>
                      </div>
                    )}
                  </FieldArray>
                </Card>

                <Card
                  title="2. Duration, Warranty Notes & Official Quotation File"
                  subtitle="Provide repair timeline, warranty terms, and attach your signed garage quotation PDF/image"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                    <FormInput
                      label="Estimated Repair Duration (Days)"
                      name="estimatedDays"
                      type="number"
                      helper="Working days needed after approval"
                    />
                    <div className="space-y-2">
                      <label className="block text-xs font-bold text-slate-700">
                        Signed Quotation Document (Optional)
                      </label>
                      <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-3 flex flex-wrap items-center justify-between gap-2">
                        {values.attachmentUrl ? (
                          <div className="flex items-center gap-2 min-w-0">
                            <FileText className="w-4 h-4 text-emerald-600 shrink-0" />
                            <a
                              href={values.attachmentUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-xs font-bold text-blue-700 hover:underline truncate inline-flex items-center gap-1"
                            >
                              Quotation Uploaded <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-500">PDF, JPG, PNG or WEBP (Max 10 MB)</span>
                        )}
                        <label className="inline-flex">
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            loading={uploading}
                            onClick={() => document.getElementById('quote-upload')?.click()}
                          >
                            <Upload className="h-3.5 w-3.5" /> {values.attachmentUrl ? 'Replace' : 'Upload File'}
                          </Button>
                          <input
                            id="quote-upload"
                            type="file"
                            accept=".jpg,.jpeg,.png,.webp,.pdf,image/jpeg,image/png,image/webp,application/pdf"
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              e.target.value = '';
                              if (!file) return;
                              if (file.size > 10 * 1024 * 1024) {
                                toast.error('File exceeds 10 MB limit');
                                return;
                              }
                              setUploading(true);
                              try {
                                const doc = await claimApi.uploadDocument(id, file, 'ESTIMATE_DOC');
                                setFieldValue('attachmentUrl', doc.fileUrl);
                                toast.success('Quotation file uploaded!');
                              } catch (err) {
                                toast.error(getErrorMessage(err));
                              } finally {
                                setUploading(false);
                              }
                            }}
                          />
                        </label>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4">
                    <FormTextarea
                      label="Notes / Parts Warranty / Special Remarks"
                      name="notes"
                      rows={3}
                      placeholder="e.g. Genuine Toyota OEM parts with 6-month paint & workmanship warranty..."
                    />
                  </div>
                </Card>
              </div>

              {/* Right 4 Cols: Sticky Live Quotation Summary */}
              <div className="lg:col-span-4 lg:sticky lg:top-20 space-y-4">
                <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                  <div className="bg-slate-900 px-5 py-3.5 text-white flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Wrench className="w-4 h-4 text-blue-400" />
                      <span className="text-xs font-extrabold uppercase tracking-wider">Quotation Summary</span>
                    </div>
                    <span className="text-[11px] font-bold text-blue-200">
                      {values.lineItems.length} item(s)
                    </span>
                  </div>

                  <div className="p-5 space-y-4">
                    <div className="space-y-2 text-xs">
                      {LINE_ITEM_CATEGORIES.map((cat) => {
                        const amt = totalsByCategory[cat] || 0;
                        if (amt <= 0) return null;
                        return (
                          <div key={cat} className="flex items-center justify-between text-slate-600">
                            <span className="font-semibold">{cat}</span>
                            <span className="font-bold text-slate-900">{formatRs(amt)}</span>
                          </div>
                        );
                      })}
                      {grandTotal === 0 && (
                        <p className="text-slate-400 text-xs">Enter unit prices to calculate category totals.</p>
                      )}
                    </div>

                    <div className="flex items-center justify-between py-2.5 px-3 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-slate-600">
                        <Calendar className="w-3.5 h-3.5 text-blue-600" /> Repair Duration
                      </span>
                      <strong className="text-slate-900">{values.estimatedDays || 0} Day(s)</strong>
                    </div>

                    <div className="pt-3 border-t border-slate-200">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
                        Grand Total Quotation
                      </span>
                      <span className="text-2xl font-black text-blue-700 tracking-tight">
                        {formatRs(grandTotal)}
                      </span>
                    </div>

                    <div className="space-y-2 pt-2">
                      <Button type="submit" loading={isSubmitting} size="lg" className="w-full justify-center">
                        <CheckCircle2 className="w-4 h-4" /> Submit Repair Estimate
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

      {/* Lightbox Modal for Photos */}
      <Modal
        open={Boolean(previewDoc)}
        onClose={() => setPreviewDoc(null)}
        title={previewDoc?.fileName || 'Photo Preview'}
        maxWidth="max-w-3xl"
      >
        {previewDoc && (
          <img
            src={previewDoc.fileUrl}
            alt={previewDoc.fileName}
            className="w-full max-h-[65vh] object-contain rounded-lg bg-slate-900"
          />
        )}
      </Modal>
    </div>
  );
}
