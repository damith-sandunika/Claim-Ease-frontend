import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Form, Formik } from 'formik';
import { AlertCircle, AlertTriangle, CheckCircle2, FileText, MapPin, Phone, Plus, Printer, Trash2, Upload, User } from 'lucide-react';
import toast from 'react-hot-toast';
import { claimApi, suspiciousApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card, Modal, Spinner } from '../../components/common/UI';
import AiAssistantPanel from '../../components/common/AiAssistantPanel';
import { FormInput, FormSelect, FormTextarea } from '../../components/forms/FormikFields';
import { ClaimStatusBadge, SuspiciousBadge } from '../../components/claims/ClaimBadges';
import LocationPickerMap from '../../components/map/LocationPickerMap';
import PageTitleBanner from '../../components/layout/PageTitleBanner';
import { assessorReportSchema, flagSuspiciousSchema } from '../../validations/schemas';
import { ASSESSMENT_RECOMMENDATIONS, DAMAGE_SEVERITIES, SUSPICIOUS_CATEGORIES } from '../../utils/constants';
import { formatRs } from '../../utils/formatCurrency';
import { formatDateTime } from '../../utils/formatDate';

const ACCIDENT_TYPES = [
  'Collision with Another Vehicle',
  'Single Vehicle / Stationary Object',
  'Hit & Run',
  'Windscreen / Glass Damage',
  'Fire / Natural Disaster',
  'Theft / Attempted Theft',
  'Other',
];

const WEATHER_CONDITIONS = [
  'Clear / Dry',
  'Rainy / Wet Road',
  'Night / Low Visibility',
  'Foggy / Mist',
];

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);
const ALLOWED_EXT_REGEX = /\.(jpg|jpeg|png|webp)$/i;
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;

function isImageDoc(doc) {
  return doc?.contentType?.startsWith('image/') || /\.(jpg|jpeg|png|webp|gif)$/i.test(doc?.fileUrl || '');
}

export default function AssessorCaseDetailPage() {
  const { id } = useParams();
  const [claim, setClaim] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [flagOpen, setFlagOpen] = useState(false);
  const [previewDoc, setPreviewDoc] = useState(null);
  const [damagedItems, setDamagedItems] = useState([]);
  const [manualPart, setManualPart] = useState({ partName: '', angle: 'FRONT', severity: 'MODERATE', costRs: '' });

  const serializeItems = (items) =>
    items
      .map((item, idx) => {
        const costTxt = item.costRs && Number(item.costRs) > 0 ? ` - Rs. ${Number(item.costRs).toLocaleString('en-LK')}` : '';
        return `${idx + 1}. [${item.angle}] ${item.partName} (${item.severity})${costTxt}`;
      })
      .join(' | ');

  const load = useCallback(async () => {
    try {
      setClaim(await claimApi.getDetail(id));
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const handlePhotoUpload = async (e) => {
    const selected = Array.from(e.target.files || []);
    e.target.value = '';
    if (selected.length === 0) return;

    setUploadError('');
    for (const file of selected) {
      const mimeOk = ALLOWED_MIME_TYPES.has((file.type || '').toLowerCase());
      const extOk = ALLOWED_EXT_REGEX.test(file.name || '');
      if (!mimeOk || !extOk) {
        const msg = `"${file.name}" rejected: Only JPG, JPEG, PNG, and WEBP images are allowed.`;
        setUploadError(msg);
        toast.error(msg);
        continue;
      }
      if (file.size > MAX_FILE_SIZE_BYTES) {
        const msg = `"${file.name}" rejected: Maximum allowed size is 10 MB.`;
        setUploadError(msg);
        toast.error(msg);
        continue;
      }

      setUploading(true);
      try {
        await claimApi.uploadDocument(id, file, 'ASSESSOR_PHOTO');
        toast.success(`Uploaded ${file.name}`);
      } catch (err) {
        toast.error(getErrorMessage(err));
      } finally {
        setUploading(false);
      }
    }
    load();
  };

  const handleAnglePhotoUpload = async (angle, e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadError('');
    const mimeOk = ALLOWED_MIME_TYPES.has((file.type || '').toLowerCase());
    const extOk = ALLOWED_EXT_REGEX.test(file.name || '');
    if (!mimeOk || !extOk) {
      const msg = `"${file.name}" rejected: Only JPG, JPEG, PNG, and WEBP images are allowed.`;
      setUploadError(msg);
      toast.error(msg);
      return;
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      const msg = `"${file.name}" rejected: Maximum allowed size is 10 MB.`;
      setUploadError(msg);
      toast.error(msg);
      return;
    }
    setUploading(true);
    try {
      const ext = (file.name.split('.').pop() || 'jpg').toLowerCase();
      const angleFile = new File([file], `${angle}_onsite_${Date.now()}.${ext}`, { type: file.type });
      await claimApi.uploadDocument(id, angleFile, 'ASSESSOR_PHOTO');
      toast.success(`Uploaded ${angle} angle photo`);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  if (loading) return <Spinner text="Loading inspection case..." />;
  if (!claim) return null;

  const r = claim.assessorReport;
  const localNow = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16);

  return (
    <div className="space-y-5 w-full">
      <PageTitleBanner
        title={claim.claimNumber}
        subtitle={`${claim.policy.vehicleRegNo} (${claim.policy.vehicleMake} ${claim.policy.vehicleModel}) • ${claim.locationAddress}, ${claim.district}`}
        backHref="/assessor/cases"
        badges={
          <>
            <ClaimStatusBadge status={claim.status} />
            <SuspiciousBadge status={claim.suspiciousStatus} />
          </>
        }
        actions={
          <div className="flex items-center gap-2">
            {r && (
              <a
                href={`/print/claim/${id}/ASSESSOR_REPORT`}
                target="_blank"
                rel="noopener noreferrer"
                title="Print Inspection Report"
              >
                <Button variant="secondary" size="sm" className="px-2.5">
                  <Printer className="h-4 w-4" />
                </Button>
              </a>
            )}
            {claim.suspiciousStatus !== 'FLAGGED' && claim.status !== 'PAID' && claim.status !== 'REJECTED' && (
              <Button variant="warning" size="sm" onClick={() => setFlagOpen(true)} title="Flag Suspicious" className="px-2.5">
                <AlertTriangle className="h-4 w-4" />
              </Button>
            )}
          </div>
        }
      />

      {/* Vehicle Identity & Original Policy Photos Banner (So Field Officer Immediately Recognizes the Vehicle) */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 px-5 py-4 text-white flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            {claim.policy?.vehiclePhotoUrls?.[0] ? (
              <img
                src={claim.policy.vehiclePhotoUrls[0]}
                alt={claim.policy.vehicleRegNo}
                className="w-24 h-16 rounded-lg object-cover ring-2 ring-white/25 shadow-md shrink-0 cursor-pointer"
                onClick={() => setPreviewDoc({ fileUrl: claim.policy.vehiclePhotoUrls[0], fileName: `${claim.policy.vehicleRegNo} Original Photo` })}
              />
            ) : (
              <div className="w-24 h-16 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center text-[10px] font-bold text-blue-200 text-center px-2 shrink-0">
                No Baseline Photo
              </div>
            )}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded bg-blue-500/25 border border-blue-400/40 text-xs font-black tracking-wide">
                  {claim.policy?.vehicleRegNo}
                </span>
                <span className="text-sm sm:text-base font-black truncate">
                  {claim.policy?.vehicleMake} {claim.policy?.vehicleModel} {claim.policy?.vehicleYear || ''}
                </span>
                {claim.policy?.vehicleColor && (
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-white/10 text-blue-100">
                    {claim.policy.vehicleColor}
                  </span>
                )}
              </div>
              <p className="text-xs text-blue-200/90 mt-1">
                Policy: <strong>{claim.policy?.policyNumber}</strong> • {claim.policy?.coverType} • Cover: {formatRs(claim.policy?.coverAmount)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {claim.policyholder?.profileImageUrl ? (
              <img
                src={claim.policyholder.profileImageUrl}
                alt={claim.policyholder.fullName}
                className="w-10 h-10 rounded-full object-cover ring-2 ring-white/25"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-sm font-black text-white">
                {claim.policyholder?.fullName?.charAt(0)?.toUpperCase() || 'P'}
              </div>
            )}
            <div className="text-xs">
              <p className="font-bold text-white">{claim.policyholder?.fullName}</p>
              <p className="text-blue-200">{claim.policyholder?.phone}</p>
            </div>
          </div>
        </div>

        {Object.keys(claim.policy?.baselinePhotosByAngle || {}).length > 0 && (
          <div className="px-5 py-3 bg-slate-50/80 border-t border-slate-100 flex flex-wrap items-center gap-3">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
              Original Policy Views:
            </span>
            {['FRONT', 'REAR', 'LEFT', 'RIGHT'].map((ang) => {
              const url = claim.policy.baselinePhotosByAngle?.[ang];
              if (!url) return null;
              return (
                <button
                  key={ang}
                  type="button"
                  onClick={() => setPreviewDoc({ fileUrl: url, fileName: `${claim.policy.vehicleRegNo} — ${ang} (Policy Original)` })}
                  className="flex items-center gap-2 pr-2.5 rounded-lg bg-white border border-slate-200 hover:border-blue-400 overflow-hidden shadow-2xs cursor-pointer transition-colors"
                >
                  <img src={url} alt={ang} className="w-14 h-10 object-cover" />
                  <span className="text-[10px] font-black text-slate-700">{ang}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Top Row: Accident Location + Vehicle/Customer Info + Site Photos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card title="Accident Site & Vehicle Info">
          <LocationPickerMap lat={claim.accidentLat} lng={claim.accidentLng} readOnly height="200px" />
          <div className="mt-3.5 space-y-2.5 text-xs">
            <div className="grid grid-cols-2 gap-2.5 p-3 rounded-lg bg-slate-50 border border-slate-200/80">
              <div>
                <span className="text-[10px] font-bold uppercase text-slate-400 block">Policyholder</span>
                <strong className="text-slate-900 inline-flex items-center gap-1">
                  <User className="w-3 h-3 text-blue-600" /> {claim.policyholder?.fullName}
                </strong>
                <span className="block text-slate-500 mt-0.5 inline-flex items-center gap-1">
                  <Phone className="w-3 h-3" /> {claim.policyholder?.phone}
                </span>
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase text-slate-400 block">Policy & Cover</span>
                <strong className="text-blue-700 block">{claim.policy.policyNumber}</strong>
                <span className="text-slate-600">{claim.policy.coverType} • {formatRs(claim.policy.coverAmount)}</span>
              </div>
            </div>
            <p className="flex items-center gap-1.5 font-bold text-slate-800">
              <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" /> {claim.locationAddress}, {claim.district}
            </p>
            <p className="p-3 rounded-md bg-slate-50 border border-slate-100 text-slate-700">
              <span className="font-bold text-slate-500 block text-[10px] uppercase mb-0.5">Reported by Policyholder</span>
              {claim.description}
            </p>
          </div>
        </Card>

        <Card
          title={`Site & Accident Photos (${claim.documents?.length || 0})`}
          subtitle="JPG, JPEG, PNG, WEBP only • Max 10 MB per image"
          action={
            <label>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                loading={uploading}
                onClick={() => document.getElementById('assessor-photo')?.click()}
              >
                <Upload className="h-3.5 w-3.5" /> Add Photos
              </Button>
              <input
                id="assessor-photo"
                type="file"
                multiple
                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handlePhotoUpload}
              />
            </label>
          }
        >
          {uploadError && (
            <div className="mb-3 p-2.5 rounded-lg bg-rose-50 border border-rose-300 text-xs text-rose-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{uploadError}</span>
            </div>
          )}

          {(!claim.documents || claim.documents.length === 0) ? (
            <p className="text-xs text-slate-500 py-8 text-center">No photos uploaded yet. Click "Add Photos" to attach on-site inspection images.</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {claim.documents.map((doc) => (
                <div key={doc.id} className="rounded-lg border border-slate-200 overflow-hidden bg-white hover:border-blue-400 transition-colors">
                  {isImageDoc(doc) ? (
                    <button
                      type="button"
                      onClick={() => setPreviewDoc(doc)}
                      className="w-full aspect-4/3 bg-slate-100 overflow-hidden cursor-pointer block"
                    >
                      <img src={doc.fileUrl} alt={doc.fileName} className="w-full h-full object-cover" />
                    </button>
                  ) : (
                    <a
                      href={doc.fileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="aspect-4/3 bg-slate-50 flex flex-col items-center justify-center text-slate-400 hover:text-blue-600"
                    >
                      <FileText className="w-7 h-7" />
                    </a>
                  )}
                  <div className="p-2 border-t border-slate-100">
                    <span className="text-[9px] font-extrabold text-blue-600 uppercase block">
                      {doc.documentCategory?.replaceAll('_', ' ')}
                    </span>
                    <p className="text-[11px] text-slate-700 truncate font-medium">{doc.fileName}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Full On-Site Field Assessment Report */}
      {r ? (
        <Card
          title="Submitted Field Inspection Report"
          subtitle={`Submitted on ${formatDateTime(r.submittedAt)}`}
          action={
            <a href={`/print/claim/${id}/ASSESSOR_REPORT`} target="_blank" rel="noopener noreferrer">
              <Button variant="secondary" size="sm">
                <Printer className="w-3.5 h-3.5" /> Print Report
              </Button>
            </a>
          }
        >
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 p-4 rounded-lg bg-slate-50 border border-slate-200">
              <div><span className="text-[10px] font-bold uppercase text-slate-400 block">Site Visit Time</span><strong className="text-slate-900">{formatDateTime(r.siteVisitTime)}</strong></div>
              <div><span className="text-[10px] font-bold uppercase text-slate-400 block">Damage Severity</span><strong className="text-rose-700">{r.damageSeverity}</strong></div>
              <div><span className="text-[10px] font-bold uppercase text-slate-400 block">Preliminary Cost</span><strong className="text-sm text-blue-700">{formatRs(r.estimatedRepairCost)}</strong></div>
              <div><span className="text-[10px] font-bold uppercase text-slate-400 block">Recommendation</span><strong className="text-emerald-700">{r.recommendation?.replaceAll('_', ' ')}</strong></div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div><span className="text-[10px] font-bold uppercase text-slate-400 block">Accident Type</span><strong>{r.accidentType || '—'}</strong></div>
              <div><span className="text-[10px] font-bold uppercase text-slate-400 block">Weather / Road</span><strong>{r.weatherCondition || '—'}</strong></div>
              <div><span className="text-[10px] font-bold uppercase text-slate-400 block">Odometer Reading</span><strong>{r.odometerKm ? `${r.odometerKm.toLocaleString()} km` : '—'}</strong></div>
              <div><span className="text-[10px] font-bold uppercase text-slate-400 block">Vehicle Drivable</span><strong>{r.vehicleDrivable === false ? 'No (Needs Towing)' : r.vehicleDrivable === true ? 'Yes' : '—'}</strong></div>
              <div><span className="text-[10px] font-bold uppercase text-slate-400 block">Driver Name</span><strong>{r.driverName || '—'}</strong></div>
              <div><span className="text-[10px] font-bold uppercase text-slate-400 block">Driving License</span><strong>{r.driverLicenseNo || '—'} {r.driverLicenseStatus ? `(${r.driverLicenseStatus})` : ''}</strong></div>
              <div><span className="text-[10px] font-bold uppercase text-slate-400 block">Docs Verified (Rev/Ins)</span><strong>{r.docsVerified ? 'Yes — Verified' : 'No / Pending'}</strong></div>
              <div><span className="text-[10px] font-bold uppercase text-slate-400 block">Alcohol Suspected</span><strong className={r.alcoholSuspected ? 'text-rose-600' : ''}>{r.alcoholSuspected ? 'Yes' : 'No'}</strong></div>
              <div><span className="text-[10px] font-bold uppercase text-slate-400 block">Police Station</span><strong>{r.policeStation || '—'}</strong></div>
              <div><span className="text-[10px] font-bold uppercase text-slate-400 block">Police Report No</span><strong>{r.policeReportNo || '—'}</strong></div>
              <div><span className="text-[10px] font-bold uppercase text-slate-400 block">Injuries Reported</span><strong>{r.injuriesReported ? `Yes — ${r.injuryDetails || ''}` : 'No'}</strong></div>
              <div><span className="text-[10px] font-bold uppercase text-slate-400 block">Third-Party Involved</span><strong>{r.thirdPartyInvolved ? `Yes — ${r.thirdPartyDetails || ''}` : 'No'}</strong></div>
            </div>

            {r.damagedParts && (
              <div className="p-3 rounded-md bg-slate-50 border border-slate-200">
                <span className="text-[10px] font-bold uppercase text-slate-400 block mb-0.5">Damaged Parts / Areas</span>
                <p className="font-semibold text-slate-800">{r.damagedParts}</p>
              </div>
            )}
            <div className="p-3 rounded-md bg-slate-50 border border-slate-200">
              <span className="text-[10px] font-bold uppercase text-slate-400 block mb-0.5">Technical Findings & Site Assessment</span>
              <p className="text-slate-800 whitespace-pre-line">{r.damageDescription}</p>
            </div>
            {r.notes && (
              <p className="text-slate-600"><strong>Additional Notes:</strong> {r.notes}</p>
            )}
          </div>
        </Card>
      ) : (
        <Formik
          initialValues={{
            siteVisitTime: localNow,
            accidentType: ACCIDENT_TYPES[0],
            weatherCondition: WEATHER_CONDITIONS[0],
            odometerKm: '',
            vehicleDrivable: 'true',
            driverName: claim.policyholder?.fullName || '',
            driverLicenseNo: '',
            driverLicenseStatus: 'VALID',
            driverPhone: claim.policyholder?.phone || '',
            docsVerified: 'true',
            alcoholSuspected: 'false',
            policeStation: '',
            policeReportNo: claim.policeReportNo || '',
            injuriesReported: 'false',
            injuryDetails: '',
            thirdPartyInvolved: 'false',
            thirdPartyDetails: '',
            damageSeverity: 'MODERATE',
            damagedParts: '',
            estimatedRepairCost: '',
            recommendation: 'PROCEED_WITH_REPAIR',
            damageDescription: '',
            notes: '',
          }}
          validationSchema={assessorReportSchema}
          onSubmit={async (values, { setSubmitting }) => {
            try {
              await claimApi.submitAssessment(id, {
                siteVisitTime: values.siteVisitTime,
                damageSeverity: values.damageSeverity,
                damageDescription: values.damageDescription,
                estimatedRepairCost: Number(values.estimatedRepairCost),
                recommendation: values.recommendation,
                notes: values.notes || null,
                accidentType: values.accidentType || null,
                weatherCondition: values.weatherCondition || null,
                odometerKm: values.odometerKm !== '' ? Number(values.odometerKm) : null,
                vehicleDrivable: values.vehicleDrivable === 'true',
                driverName: values.driverName || null,
                driverLicenseNo: values.driverLicenseNo || null,
                driverLicenseStatus: values.driverLicenseStatus || null,
                driverPhone: values.driverPhone || null,
                docsVerified: values.docsVerified === 'true',
                alcoholSuspected: values.alcoholSuspected === 'true',
                policeStation: values.policeStation || null,
                policeReportNo: values.policeReportNo || null,
                injuriesReported: values.injuriesReported === 'true',
                injuryDetails: values.injuriesReported === 'true' ? values.injuryDetails || null : null,
                thirdPartyInvolved: values.thirdPartyInvolved === 'true',
                thirdPartyDetails: values.thirdPartyInvolved === 'true' ? values.thirdPartyDetails || null : null,
                damagedParts: values.damagedParts || null,
              });
              toast.success('On-site inspection report submitted!');
              load();
            } catch (err) {
              toast.error(getErrorMessage(err));
            } finally {
              setSubmitting(false);
            }
          }}
        >
          {({ values, isSubmitting, setFieldValue }) => (
            <Form className="space-y-5">
              <Card title="1. Site Visit & Incident Verification" subtitle="Record exact site visit time, accident category, road condition, and vehicle state">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <FormInput label="Site Visit Date & Time" name="siteVisitTime" type="datetime-local" />
                  <FormSelect label="Accident Type" name="accidentType">
                    {ACCIDENT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                  </FormSelect>
                  <FormSelect label="Weather / Road Condition" name="weatherCondition">
                    {WEATHER_CONDITIONS.map((w) => <option key={w} value={w}>{w}</option>)}
                  </FormSelect>
                  <FormInput label="Vehicle Odometer (km)" name="odometerKm" type="number" placeholder="e.g. 64500" />
                  <FormSelect label="Is Vehicle Drivable?" name="vehicleDrivable">
                    <option value="true">Yes — Drivable</option>
                    <option value="false">No — Needs Towing</option>
                  </FormSelect>
                </div>
              </Card>

              <Card title="2. Driver & Document Verification" subtitle="Verify driver identity, driving license validity, revenue license, and sobriety on-site">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <FormInput label="Driver's Full Name" name="driverName" placeholder="Driver at time of accident" />
                  <FormInput label="Driving License Number" name="driverLicenseNo" placeholder="e.g. B1234567" />
                  <FormSelect label="Driving License Status" name="driverLicenseStatus">
                    <option value="VALID">Valid & Verified</option>
                    <option value="EXPIRED">Expired</option>
                    <option value="NOT_PRODUCED">Not Produced at Site</option>
                  </FormSelect>
                  <FormInput label="Driver Phone Number" name="driverPhone" placeholder="+94771234567" />
                  <FormSelect label="Revenue License & Insurance Sticker" name="docsVerified">
                    <option value="true">Valid & Verified</option>
                    <option value="false">Expired / Missing</option>
                  </FormSelect>
                  <FormSelect label="Alcohol / Impairment Suspected?" name="alcoholSuspected">
                    <option value="false">No</option>
                    <option value="true">Yes — Flag for Review</option>
                  </FormSelect>
                </div>
              </Card>

              <Card title="3. Police Report, Injuries & Third-Party Involvement">
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <FormInput label="Police Station" name="policeStation" placeholder="e.g. Kandy Police" />
                    <FormInput label="Police Entry / Report No" name="policeReportNo" placeholder="e.g. CIB 112/2026" />
                    <FormSelect label="Any Injuries Reported?" name="injuriesReported">
                      <option value="false">No Injuries</option>
                      <option value="true">Yes — Injuries Reported</option>
                    </FormSelect>
                    <FormSelect label="Third-Party Involved?" name="thirdPartyInvolved">
                      <option value="false">No Third Party</option>
                      <option value="true">Yes — Third Party Involved</option>
                    </FormSelect>
                  </div>

                  {values.injuriesReported === 'true' && (
                    <FormTextarea label="Injury Details" name="injuryDetails" rows={2} placeholder="Details of injured persons and hospital admission..." />
                  )}

                  {values.thirdPartyInvolved === 'true' && (
                    <FormTextarea label="Third-Party Vehicle / Property Details" name="thirdPartyDetails" rows={2} placeholder="Third-party vehicle reg no, owner contact, or property damage..." />
                  )}
                </div>
              </Card>

              <Card
                title="4A. Upload Damaged Vehicle Photos & Inspect with AI"
                subtitle="Upload Front, Rear, Left & Right damaged photos first, then click Inspect with AI right below to compare against Policy Original photos and mark exact damage zones"
              >
                <div className="space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {['FRONT', 'REAR', 'LEFT', 'RIGHT'].map((angle) => {
                      const matchedDoc = (claim.documents || []).find(
                        (d) => isImageDoc(d) && (d.fileName || '').toUpperCase().includes(angle)
                      );
                      return (
                        <div key={angle} className="rounded-lg border border-slate-200 bg-slate-50/70 p-2.5 flex flex-col justify-between gap-2">
                          <span className="text-[11px] font-extrabold text-slate-800">{angle} View</span>
                          {matchedDoc ? (
                            <img src={matchedDoc.fileUrl} alt={angle} className="w-full h-24 rounded object-cover border border-slate-200" />
                          ) : (
                            <div className="h-24 rounded border border-dashed border-slate-300 bg-white flex items-center justify-center text-[10px] text-slate-400">
                              No {angle} photo
                            </div>
                          )}
                          <label className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-md bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-[11px] font-bold cursor-pointer">
                            <Upload className="w-3 h-3" /> {matchedDoc ? `Replace ${angle}` : `Upload ${angle}`}
                            <input
                              type="file"
                              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                              className="hidden"
                              disabled={uploading}
                              onChange={(e) => handleAnglePhotoUpload(angle, e)}
                            />
                          </label>
                        </div>
                      );
                    })}
                  </div>

                  <AiAssistantPanel
                    claimId={id}
                    mode="damage"
                    photoCount={(claim.documents || []).filter(isImageDoc).length}
                    onApplyDamage={(ai) => {
                      const aiRows =
                        Array.isArray(ai.damageMarkers) && ai.damageMarkers.length > 0
                          ? ai.damageMarkers.map((m, idx) => ({
                              id: `ai_${Date.now()}_${idx}`,
                              partName: m.label || 'Damaged Part',
                              angle: (m.angle || 'FRONT').toUpperCase(),
                              severity: m.severity || ai.damageSeverity || 'MODERATE',
                              costRs: m.estimatedPartCostRs != null ? String(Math.round(Number(m.estimatedPartCostRs))) : '',
                              source: 'AI',
                            }))
                          : (ai.damagedParts || '')
                              .split(',')
                              .map((s) => s.trim())
                              .filter(Boolean)
                              .map((name, idx) => ({
                                id: `ai_${Date.now()}_${idx}`,
                                partName: name,
                                angle: 'FRONT',
                                severity: ai.damageSeverity || 'MODERATE',
                                costRs: '',
                                source: 'AI',
                              }));
                      const manualRows = damagedItems.filter((x) => x.source === 'MANUAL');
                      const merged = [...aiRows, ...manualRows];
                      setDamagedItems(merged);
                      const sumCost = merged.reduce((s, r) => s + (Number(r.costRs) || 0), 0);
                      if (ai.damageSeverity) setFieldValue('damageSeverity', ai.damageSeverity);
                      if (sumCost > 0) setFieldValue('estimatedRepairCost', String(sumCost));
                      else if (ai.suggestedEstimateRs) setFieldValue('estimatedRepairCost', String(ai.suggestedEstimateRs));
                      if (ai.recommendation) setFieldValue('recommendation', ai.recommendation);
                      setFieldValue('damagedParts', serializeItems(merged) || ai.damagedParts || '');
                      if (ai.findingsSummary) setFieldValue('damageDescription', ai.findingsSummary);
                      toast.success(`${aiRows.length} damaged part(s) populated individually — edit or add missed parts below`);
                    }}
                  />
                </div>
              </Card>

              <Card
                title="4B. Itemized Damaged Parts (AI + Manual Add)"
                subtitle="Each damaged part is listed separately with its own angle, severity & Rs. estimate — add any missed/internal damage manually"
              >
                <div className="space-y-4">
                  {damagedItems.length === 0 ? (
                    <div className="p-4 rounded-lg border border-dashed border-slate-300 bg-slate-50 text-center text-xs text-slate-500">
                      No itemized parts yet. Click "Inspect with AI" → "Auto-Fill Inspection Form" above, or add parts manually below.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {damagedItems.map((item, idx) => (
                        <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-lg border border-slate-200 bg-white">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="w-6 h-6 rounded-full bg-slate-900 text-white text-xs font-black flex items-center justify-center shrink-0">
                              {idx + 1}
                            </span>
                            <div className="min-w-0">
                              <p className="text-xs font-extrabold text-slate-900">{item.partName}</p>
                              <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-50 text-blue-700">{item.angle}</span>
                                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-50 text-rose-700">{item.severity}</span>
                                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${item.source === 'MANUAL' ? 'bg-emerald-50 text-emerald-700' : 'bg-indigo-50 text-indigo-700'}`}>
                                  {item.source}
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              value={item.costRs}
                              onChange={(e) => {
                                const next = damagedItems.map((x) => (x.id === item.id ? { ...x, costRs: e.target.value } : x));
                                setDamagedItems(next);
                                setFieldValue('damagedParts', serializeItems(next));
                                const sum = next.reduce((s, r) => s + (Number(r.costRs) || 0), 0);
                                if (sum > 0) setFieldValue('estimatedRepairCost', String(sum));
                              }}
                              placeholder="Rs. Cost"
                              className="w-32 rounded-md border border-slate-300 px-2.5 py-1 text-xs font-bold text-slate-900"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const next = damagedItems.filter((x) => x.id !== item.id);
                                setDamagedItems(next);
                                setFieldValue('damagedParts', serializeItems(next));
                                const sum = next.reduce((s, r) => s + (Number(r.costRs) || 0), 0);
                                if (sum > 0) setFieldValue('estimatedRepairCost', String(sum));
                              }}
                              className="p-1.5 rounded-md bg-rose-50 text-rose-600 hover:bg-rose-100 cursor-pointer"
                              title="Remove part"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Manual Add Missed Damage Part */}
                  <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-3">
                    <p className="text-xs font-extrabold text-slate-800">+ Add Missed / Manual Damage Part</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                      <input
                        type="text"
                        value={manualPart.partName}
                        onChange={(e) => setManualPart((p) => ({ ...p, partName: e.target.value }))}
                        placeholder="Part name (e.g. Radiator Mount)"
                        className="lg:col-span-2 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs"
                      />
                      <select
                        value={manualPart.angle}
                        onChange={(e) => setManualPart((p) => ({ ...p, angle: e.target.value }))}
                        className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      >
                        <option value="FRONT">FRONT</option>
                        <option value="REAR">REAR</option>
                        <option value="LEFT">LEFT</option>
                        <option value="RIGHT">RIGHT</option>
                        <option value="INTERNAL">INTERNAL</option>
                      </select>
                      <select
                        value={manualPart.severity}
                        onChange={(e) => setManualPart((p) => ({ ...p, severity: e.target.value }))}
                        className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      >
                        {DAMAGE_SEVERITIES.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                      <input
                        type="number"
                        value={manualPart.costRs}
                        onChange={(e) => setManualPart((p) => ({ ...p, costRs: e.target.value }))}
                        placeholder="Cost (Rs.)"
                        className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        if (!manualPart.partName.trim()) {
                          toast.error('Please enter a damaged part name');
                          return;
                        }
                        const next = [
                          ...damagedItems,
                          {
                            id: `manual_${Date.now()}`,
                            partName: manualPart.partName.trim(),
                            angle: manualPart.angle,
                            severity: manualPart.severity,
                            costRs: manualPart.costRs,
                            source: 'MANUAL',
                          },
                        ];
                        setDamagedItems(next);
                        setFieldValue('damagedParts', serializeItems(next));
                        const sum = next.reduce((s, r) => s + (Number(r.costRs) || 0), 0);
                        if (sum > 0) setFieldValue('estimatedRepairCost', String(sum));
                        setManualPart({ partName: '', angle: manualPart.angle, severity: 'MODERATE', costRs: '' });
                        toast.success('Manual damaged part added');
                      }}
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Damaged Part
                    </Button>
                  </div>
                </div>
              </Card>

              <Card title="4C. Overall Damage Assessment & Valuation">
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <FormSelect label="Damage Severity" name="damageSeverity">
                      {DAMAGE_SEVERITIES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </FormSelect>
                    <FormInput label="Preliminary Repair Cost (Rs.)" name="estimatedRepairCost" type="number" placeholder="125000" />
                    <FormSelect label="Field Officer Recommendation" name="recommendation">
                      {ASSESSMENT_RECOMMENDATIONS.map((rec) => <option key={rec} value={rec}>{rec.replaceAll('_', ' ')}</option>)}
                    </FormSelect>
                  </div>
                  <FormInput
                    label="Damaged Parts / Panels"
                    name="damagedParts"
                    placeholder="e.g. Front bumper, left headlamp, bonnet, radiator grille"
                  />
                  <FormTextarea
                    label="Detailed Site Findings & Technical Assessment"
                    name="damageDescription"
                    rows={4}
                    placeholder="Describe physical damage observed, consistency with reported accident, and recommended repair scope..."
                  />
                  <FormTextarea label="Additional Notes (Optional)" name="notes" rows={2} placeholder="Any extra observations for the Claims Officer..." />
                </div>

                <div className="flex justify-end pt-4 mt-4 border-t border-slate-100">
                  <Button type="submit" loading={isSubmitting} size="lg">
                    <CheckCircle2 className="w-4 h-4" /> Submit On-Site Assessment Report
                  </Button>
                </div>
              </Card>
            </Form>
          )}
        </Formik>
      )}

      {/* Lightbox Modal for Photos */}
      <Modal open={Boolean(previewDoc)} onClose={() => setPreviewDoc(null)} title={previewDoc?.fileName || 'Photo Preview'} maxWidth="max-w-3xl">
        {previewDoc && (
          <img src={previewDoc.fileUrl} alt={previewDoc.fileName} className="w-full max-h-[65vh] object-contain rounded-lg bg-slate-900" />
        )}
      </Modal>

      {/* Flag Suspicious Modal */}
      <Modal open={flagOpen} onClose={() => setFlagOpen(false)} title="Flag Claim as Suspicious">
        <Formik
          initialValues={{ category: 'INCONSISTENT_DAMAGE', reason: '' }}
          validationSchema={flagSuspiciousSchema}
          onSubmit={async (values, { setSubmitting }) => {
            try {
              await suspiciousApi.flag(id, values);
              toast.success('Claim flagged for Claims Manager review');
              setFlagOpen(false);
              load();
            } catch (err) {
              toast.error(getErrorMessage(err));
            } finally {
              setSubmitting(false);
            }
          }}
        >
          {({ isSubmitting }) => (
            <Form className="space-y-4">
              <FormSelect label="Suspicious Category" name="category">
                {SUSPICIOUS_CATEGORIES.map((c) => <option key={c} value={c}>{c.replaceAll('_', ' ')}</option>)}
              </FormSelect>
              <FormTextarea label="Detailed Reason" name="reason" rows={4} placeholder="Describe why this claim appears suspicious..." />
              <div className="flex justify-end gap-2">
                <Button type="button" variant="secondary" onClick={() => setFlagOpen(false)}>Cancel</Button>
                <Button type="submit" variant="danger" loading={isSubmitting}>Flag Claim</Button>
              </div>
            </Form>
          )}
        </Formik>
      </Modal>
    </div>
  );
}
