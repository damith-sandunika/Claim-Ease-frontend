import { useCallback, useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Form, Formik } from 'formik';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  ExternalLink,
  FileText,
  History,
  Image as ImageIcon,
  MapPin,
  Printer,
  Receipt,
  Search,
  ShieldAlert,
  ShieldCheck,
  User,
  UserCheck,
  Wrench,
  X,
  XCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { assessorApi, claimApi, estimateApi, garageApi, paymentApi, suspiciousApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card, EmptyState, Modal, Spinner } from '../../components/common/UI';
import AiAssistantPanel from '../../components/common/AiAssistantPanel';
import { FormInput, FormSelect, FormTextarea } from '../../components/forms/FormikFields';
import { ClaimStatusBadge, SuspiciousBadge } from '../../components/claims/ClaimBadges';
import LocationPickerMap from '../../components/map/LocationPickerMap';
import PageTitleBanner from '../../components/layout/PageTitleBanner';
import { flagSuspiciousSchema, paymentSchema } from '../../validations/schemas';
import { PAYMENT_METHODS, RECIPIENT_TYPES, SUSPICIOUS_CATEGORIES } from '../../utils/constants';
import { formatRs } from '../../utils/formatCurrency';
import { formatDate, formatDateTime } from '../../utils/formatDate';

const STEPS = [
  {
    key: 'accident',
    num: 1,
    label: 'Accident & Policy',
    desc: 'Verify policy validity, accident location, submitted photos, and past vehicle claim history.',
    icon: FileText,
  },
  {
    key: 'assessor',
    num: 2,
    label: 'Field Officer Inspection',
    desc: 'Assign a Field Officer and review the on-site damage inspection report and photos.',
    icon: UserCheck,
  },
  {
    key: 'estimates',
    num: 3,
    label: 'Garage Estimates',
    desc: 'Search and invite approved garages, compare itemized quotes, and select the best repair estimate.',
    icon: Wrench,
  },
  {
    key: 'approval',
    num: 4,
    label: 'Approval & Risk',
    desc: 'Track multi-level approval tiers, recommended vs. approved payout, and suspicious risk holds.',
    icon: ShieldCheck,
  },
  {
    key: 'final-bill',
    num: 5,
    label: 'Final Bill',
    desc: 'Review the final repair invoice submitted by the garage and compare any variance against approval.',
    icon: Receipt,
  },
  {
    key: 'payment',
    num: 6,
    label: 'Payment',
    desc: 'Record the settlement payout reference and print the official payment advice or voucher.',
    icon: CreditCard,
  },
  {
    key: 'audit',
    num: 7,
    label: 'Docs & Audit Log',
    desc: 'Inspect all uploaded documents and the immutable timeline of who changed each status and why.',
    icon: History,
  },
];

function isImageDoc(doc) {
  return doc?.contentType?.startsWith('image/') || /\.(jpg|jpeg|png|webp|gif)$/i.test(doc?.fileUrl || '');
}

function DocumentGallery({ docs, onPreview, emptyText = 'No photos or documents uploaded for this step.' }) {
  if (!docs || docs.length === 0) {
    return <p className="text-xs text-slate-500 py-4">{emptyText}</p>;
  }
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
      {docs.map((doc) => {
        const isImg = isImageDoc(doc);
        return (
          <div
            key={doc.id}
            className="group rounded-lg border border-slate-200 bg-white overflow-hidden hover:border-blue-400 transition-all shadow-xs flex flex-col"
          >
            {isImg ? (
              <button
                type="button"
                onClick={() => onPreview(doc)}
                className="relative aspect-4/3 bg-slate-100 overflow-hidden cursor-pointer"
              >
                <img
                  src={doc.fileUrl}
                  alt={doc.fileName}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                />
              </button>
            ) : (
              <a
                href={doc.fileUrl}
                target="_blank"
                rel="noreferrer"
                className="aspect-4/3 bg-slate-50 flex flex-col items-center justify-center text-slate-400 hover:text-blue-600"
              >
                <FileText className="w-8 h-8 mb-1" />
                <span className="text-[10px] font-bold uppercase">Open PDF / Doc</span>
              </a>
            )}
            <div className="p-2.5 text-xs border-t border-slate-100 flex-1 flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-extrabold text-blue-600 uppercase block">
                  {doc.documentCategory?.replaceAll('_', ' ')}
                </span>
                <p className="font-semibold text-slate-800 truncate mt-0.5">{doc.fileName}</p>
              </div>
              <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1.5">
                <span className="truncate">{doc.uploadedByName}</span>
                <a href={doc.fileUrl} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline shrink-0">
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function resolveCurrentStepKey(c) {
  if (!c) return 'accident';
  switch (c.status) {
    case 'REPORTED':
    case 'ASSESSOR_ASSIGNED':
      return 'assessor';
    case 'ASSESSMENT_SUBMITTED':
    case 'UNDER_REVIEW':
    case 'ESTIMATES_REQUESTED':
    case 'ESTIMATES_SUBMITTED':
      return 'estimates';
    case 'PENDING_APPROVAL':
    case 'REJECTED':
      return 'approval';
    case 'APPROVED':
      return 'final-bill';
    case 'FINAL_BILL_SUBMITTED':
    case 'PAID':
      return 'payment';
    default:
      return 'accident';
  }
}

export default function OfficerClaimReviewPage() {
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const [autoFocusedId, setAutoFocusedId] = useState(null);
  const activeStepKey = STEPS.some((s) => s.key === searchParams.get('step'))
    ? searchParams.get('step')
    : 'accident';
  const activeIdx = STEPS.findIndex((s) => s.key === activeStepKey);

  const [claim, setClaim] = useState(null);
  const [comparison, setComparison] = useState(null);
  const [garages, setGarages] = useState([]);
  const [assessors, setAssessors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [previewDoc, setPreviewDoc] = useState(null);

  const [inviteOpen, setInviteOpen] = useState(false);
  const [selectedGarageIds, setSelectedGarageIds] = useState([]);
  const [garageSearch, setGarageSearch] = useState('');
  const [selectEstModal, setSelectEstModal] = useState(null);
  const [recommendedAmount, setRecommendedAmount] = useState('');
  const [selectNotes, setSelectNotes] = useState('');
  const [flagOpen, setFlagOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [assignOpen, setAssignOpen] = useState(false);
  const [assessorId, setAssessorId] = useState('');
  const [assignReason, setAssignReason] = useState('');

  const goToStep = (key) => setSearchParams({ step: key });

  const load = useCallback(async () => {
    try {
      const [detail, comp, gList, aList] = await Promise.all([
        claimApi.getDetail(id),
        estimateApi.compare(id),
        garageApi.getAll({ approvedOnly: true }),
        assessorApi.getAll(),
      ]);
      setClaim(detail);
      setComparison(comp);
      setGarages(gList);
      setAssessors(aList);
      if (autoFocusedId !== String(id)) {
        setAutoFocusedId(String(id));
        const targetStep = resolveCurrentStepKey(detail);
        setSearchParams({ step: targetStep }, { replace: true });
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [id, autoFocusedId, setSearchParams]);

  useEffect(() => {
    load();
  }, [load]);

  const handleInviteGarages = async () => {
    if (selectedGarageIds.length === 0) return toast.error('Select at least one garage');
    try {
      await estimateApi.requestEstimates(id, selectedGarageIds);
      toast.success('Estimate requests sent to selected garages');
      setInviteOpen(false);
      setSelectedGarageIds([]);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleSelectEstimate = async () => {
    if (!recommendedAmount || Number(recommendedAmount) <= 0) {
      return toast.error('Enter a valid recommended amount');
    }
    try {
      await estimateApi.select(id, selectEstModal.id, {
        recommendedAmount: Number(recommendedAmount),
        notes: selectNotes,
      });
      toast.success('Estimate selected & routed for approval');
      setSelectEstModal(null);
      load();
      goToStep('approval');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) return toast.error('Rejection reason is required');
    try {
      await claimApi.updateStatus(id, { status: 'REJECTED', reason: rejectReason });
      toast.success('Claim rejected');
      setRejectOpen(false);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleAssignAssessor = async () => {
    if (!assessorId || !assignReason.trim()) return toast.error('Select assessor and provide a reason');
    try {
      await claimApi.assignAssessor(id, { assessorId: Number(assessorId), reason: assignReason });
      toast.success('Assessor assigned');
      setAssignOpen(false);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <Spinner text="Loading claim workspace..." />;
  if (!claim) return null;

  const isClosed = claim.status === 'PAID' || claim.status === 'REJECTED';
  const docs = claim.documents || [];
  const accidentDocs = docs.filter((d) => ['ACCIDENT_PHOTO', 'POLICE_REPORT', 'DRIVERS_LICENSE', 'OTHER'].includes(d.documentCategory));
  const assessorDocs = docs.filter((d) => d.documentCategory === 'ASSESSOR_PHOTO');

  const stepDone = {
    accident: true,
    assessor: Boolean(claim.assessorReport),
    estimates: Boolean(claim.selectedEstimateId),
    approval: claim.status === 'APPROVED' || claim.status === 'FINAL_BILL_SUBMITTED' || claim.status === 'PAID',
    'final-bill': Boolean(claim.finalBill),
    payment: Boolean(claim.payment),
    audit: true,
  };

  return (
    <div className="space-y-5 w-full">
      <PageTitleBanner
        title={claim.claimNumber}
        subtitle={`${claim.policyholder.fullName} • ${claim.policy.vehicleRegNo} (${claim.policy.vehicleType}) • ${claim.district}`}
        backHref="/officer/queue"
        badges={
          <>
            <ClaimStatusBadge status={claim.status} />
            <SuspiciousBadge status={claim.suspiciousStatus} />
          </>
        }
        actions={
          <div className="flex items-center gap-1.5">
            <a href={`/claims/${id}/voucher`} target="_blank" rel="noopener noreferrer" title="Print Settlement Voucher">
              <Button variant="secondary" size="sm" aria-label="Print Settlement Voucher" className="px-2.5">
                <Printer className="h-4 w-4" />
              </Button>
            </a>
            {!isClosed && claim.suspiciousStatus !== 'FLAGGED' && (
              <Button
                variant="warning"
                size="sm"
                onClick={() => setFlagOpen(true)}
                title="Flag Suspicious"
                aria-label="Flag Suspicious"
                className="px-2.5"
              >
                <AlertTriangle className="h-4 w-4" />
              </Button>
            )}
            {!isClosed && (
              <Button
                variant="danger"
                size="sm"
                onClick={() => setRejectOpen(true)}
                title="Reject Claim"
                aria-label="Reject Claim"
                className="px-2.5"
              >
                <XCircle className="h-4 w-4" />
              </Button>
            )}
          </div>
        }
      />

      {/* Interactive Linked 7-Step Icon-Only Navigation Bar (Centered) */}
      <div className="rounded-lg bg-white border border-slate-200/90 shadow-xs px-4 py-3">
        <div className="flex items-center justify-center flex-wrap gap-y-2">
          {STEPS.map((step, idx) => {
            const Icon = step.icon;
            const active = step.key === activeStepKey;
            const done = stepDone[step.key];
            return (
              <div key={step.key} className="flex items-center">
                <button
                  type="button"
                  onClick={() => goToStep(step.key)}
                  title={`${step.num}. ${step.label}`}
                  aria-label={`${step.num}. ${step.label}`}
                  className={`relative flex items-center justify-center w-11 h-11 rounded-lg transition-all cursor-pointer ${
                    active
                      ? 'bg-blue-600 text-white shadow-sm ring-2 ring-blue-200 scale-105'
                      : done
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                      : 'bg-slate-50 text-slate-500 border border-slate-200 hover:bg-slate-100 hover:text-slate-700'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {done && !active && (
                    <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center">
                      <CheckCircle2 className="w-2.5 h-2.5 text-white" />
                    </span>
                  )}
                </button>
                {idx < STEPS.length - 1 && (
                  <div
                    className={`w-4 sm:w-8 h-0.5 mx-1 sm:mx-1.5 rounded-full transition-colors ${
                      done ? 'bg-emerald-300' : 'bg-slate-200'
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>
        {/* Active Step Short Description */}
        {(() => {
          const current = STEPS[activeIdx] || STEPS[0];
          return (
            <div className="mt-2.5 pt-2.5 border-t border-slate-100 text-center">
              <span className="text-xs font-extrabold text-slate-900">
                Step {current.num}: {current.label}
              </span>
              <span className="text-xs text-slate-500 ml-2">— {current.desc}</span>
            </div>
          );
        })()}
      </div>

      {/* Rejection / Suspicious Global Alerts */}
      {claim.status === 'REJECTED' && claim.rejectionReason && (
        <div className="p-4 rounded-lg bg-rose-50 border border-rose-300 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="text-xs text-rose-900">
              <strong className="block text-sm">Claim Rejected</strong>
              <p className="mt-0.5">{claim.rejectionReason}</p>
            </div>
          </div>
          <a href={`/print/claim/${id}/CLAIM_REJECTION_LETTER`} target="_blank" rel="noopener noreferrer" title="Print Rejection Letter">
            <Button variant="danger" size="sm" className="px-2.5" aria-label="Print Rejection Letter">
              <Printer className="w-4 h-4" />
            </Button>
          </a>
        </div>
      )}

      {claim.suspiciousStatus === 'FLAGGED' && (
        <div className="p-4 rounded-lg bg-rose-50 border border-rose-300 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-3 text-xs text-rose-900">
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <strong className="block text-sm">Held — Manually Flagged Suspicious ({claim.suspiciousCategory})</strong>
              <p className="mt-0.5">Flagged by {claim.suspiciousFlaggedByName}: {claim.suspiciousReason}</p>
            </div>
          </div>
          <Link to="/manager/suspicious">
            <Button size="sm" variant="danger">Open Investigation Queue</Button>
          </Link>
        </div>
      )}

      {/* ==================== STEP 1: ACCIDENT & POLICY ==================== */}
      {activeStepKey === 'accident' && (
        <div className="space-y-5">
          {claim.automatedFraudAlerts?.length > 0 && (
            <div className="p-4 rounded-lg bg-amber-50 border border-amber-300 space-y-1.5">
              <div className="flex items-center gap-2 text-amber-900 font-extrabold text-xs uppercase tracking-wider">
                <ShieldAlert className="h-4 w-4 text-amber-600" />
                Automated Fraud & Risk Alerts ({claim.automatedFraudAlerts.length})
              </div>
              <ul className="list-disc pl-5 text-xs text-amber-900 space-y-1">
                {claim.automatedFraudAlerts.map((alert, i) => <li key={i}>{alert}</li>)}
              </ul>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <Card
              title="Policy & Automated Validity Check"
              action={
                <div className="flex items-center gap-1.5">
                  <a href={`/print/policy/${claim.policy.id}/POLICY_CERTIFICATE`} target="_blank" rel="noopener noreferrer" title="Print Policy Certificate">
                    <Button variant="secondary" size="sm" className="px-2.5" aria-label="Print Policy Certificate">
                      <FileText className="w-4 h-4" />
                    </Button>
                  </a>
                  <a href={`/print/claim/${id}/CLAIM_ACKNOWLEDGEMENT`} target="_blank" rel="noopener noreferrer" title="Print Claim Acknowledgement Receipt">
                    <Button variant="secondary" size="sm" className="px-2.5" aria-label="Print Claim Acknowledgement Receipt">
                      <Printer className="w-4 h-4" />
                    </Button>
                  </a>
                </div>
              }
            >
              <div className={`p-3.5 rounded-lg text-xs flex items-start gap-2.5 mb-4 ${
                claim.policyCheckPassed ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-rose-50 text-rose-800 border border-rose-200'
              }`}>
                {claim.policyCheckPassed ? <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" /> : <XCircle className="h-4 w-4 shrink-0 mt-0.5" />}
                <div>
                  <strong className="block text-sm">{claim.policyCheckPassed ? 'Policy Valid on Accident Date' : 'Policy Check Failed'}</strong>
                  <span>{claim.policyCheckNotes}</span>
                </div>
              </div>
              <dl className="grid grid-cols-2 gap-3 text-xs">
                <div><dt className="text-slate-400 font-bold uppercase text-[10px]">Policy Number</dt><dd className="font-bold text-blue-700">{claim.policy.policyNumber}</dd></div>
                <div><dt className="text-slate-400 font-bold uppercase text-[10px]">Policyholder</dt><dd className="font-bold text-slate-900">{claim.policyholder.fullName}</dd></div>
                <div><dt className="text-slate-400 font-bold uppercase text-[10px]">Vehicle</dt><dd className="font-bold">{claim.policy.vehicleRegNo} • {claim.policy.vehicleMake} {claim.policy.vehicleModel}</dd></div>
                <div><dt className="text-slate-400 font-bold uppercase text-[10px]">Cover Type</dt><dd className="font-bold">{claim.policy.coverType}</dd></div>
                <div><dt className="text-slate-400 font-bold uppercase text-[10px]">Sum Insured</dt><dd className="font-black text-blue-700">{formatRs(claim.policy.coverAmount)}</dd></div>
                <div><dt className="text-slate-400 font-bold uppercase text-[10px]">Excess</dt><dd className="font-bold">{formatRs(claim.policy.excessAmount)}</dd></div>
                <div className="col-span-2"><dt className="text-slate-400 font-bold uppercase text-[10px]">Policy Validity</dt><dd className="font-semibold">{formatDate(claim.policy.startDate)} → {formatDate(claim.policy.endDate)}</dd></div>
              </dl>
            </Card>

            <Card title="Accident Site & Map Location">
              <LocationPickerMap lat={claim.accidentLat} lng={claim.accidentLng} readOnly height="200px" />
              <div className="mt-3.5 space-y-1.5 text-xs">
                <p className="flex items-center gap-1.5 font-bold text-slate-900">
                  <MapPin className="w-3.5 h-3.5 text-blue-600" /> {claim.locationAddress}, {claim.district}
                </p>
                <p className="text-slate-500">Accident Time: <strong className="text-slate-800">{formatDateTime(claim.accidentDate)}</strong> {claim.policeReportNo ? `• Police Ref: ${claim.policeReportNo}` : ''}</p>
                <p className="p-3 rounded-md bg-slate-50 border border-slate-100 text-slate-700 mt-2">{claim.description}</p>
              </div>
            </Card>
          </div>

          <Card title={`Accident Photos & Submitted Documents (${accidentDocs.length})`} subtitle="Photos and documents uploaded by the policyholder">
            <DocumentGallery docs={accidentDocs} onPreview={setPreviewDoc} emptyText="No accident photos uploaded yet." />
          </Card>

          {claim.vehicleClaimHistory?.length > 0 && (
            <Card title={`Vehicle Past Claim History (${claim.policy.vehicleRegNo})`} subtitle="Previous claims recorded under this same vehicle policy">
              <div className="space-y-2">
                {claim.vehicleClaimHistory.map((h) => (
                  <div key={h.id} className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-md bg-slate-50 border border-slate-200 text-xs">
                    <div>
                      <span className="font-bold text-slate-900">{h.claimNumber}</span>
                      <span className="text-slate-500 ml-2">{h.district} • {formatDateTime(h.accidentDate)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <ClaimStatusBadge status={h.status} />
                      <span className="font-bold">{h.approvedAmount ? formatRs(h.approvedAmount) : '—'}</span>
                      <a href={`/officer/claims/${h.id}`} target="_blank" rel="noopener noreferrer" title="Open past claim in new window">
                        <Button size="sm" variant="secondary" className="px-2.5" aria-label="Open past claim in new window">
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Button>
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      )}

      {/* ==================== STEP 2: FIELD OFFICER INSPECTION ==================== */}
      {activeStepKey === 'assessor' && (
        <div className="space-y-5">
          {(claim.documents || []).length > 0 && <AiAssistantPanel claimId={id} mode="damage" />}
          <Card
            title="Assigned Field Officer"
            subtitle="Auto-dispatched via GPS proximity (Haversine) with Sri Lankan district fallback"
            action={
              !isClosed && (
                <Button variant="secondary" size="sm" onClick={() => setAssignOpen(true)}>
                  <UserCheck className="w-3.5 h-3.5" /> {claim.assignedAssessor ? 'Reassign Field Officer' : 'Assign Field Officer'}
                </Button>
              )
            }
          >
            {claim.assignedAssessor ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                <div><span className="text-slate-400 font-bold uppercase text-[10px] block">Assessor Name</span><strong className="text-sm text-slate-900">{claim.assignedAssessor.fullName}</strong></div>
                <div><span className="text-slate-400 font-bold uppercase text-[10px] block">Base District</span><strong className="text-blue-700">{claim.assignedAssessor.district}</strong></div>
                <div><span className="text-slate-400 font-bold uppercase text-[10px] block">Phone</span><strong>{claim.assignedAssessor.phone}</strong></div>
                <div><span className="text-slate-400 font-bold uppercase text-[10px] block">Status</span><strong>{claim.assignedAssessor.availabilityStatus}</strong></div>
              </div>
            ) : (
              <EmptyState icon={UserCheck} title="No assessor assigned yet" description="Assign an available assessor to inspect the accident scene." />
            )}
          </Card>

          <Card
            title="Assessor Site Inspection Report"
            action={
              <a href={`/print/claim/${id}/ASSESSOR_REPORT`} target="_blank" rel="noopener noreferrer" title="Print Assessor Inspection Report">
                <Button variant="secondary" size="sm" className="px-2.5" aria-label="Print Assessor Inspection Report">
                  <Printer className="w-4 h-4" />
                </Button>
              </a>
            }
          >
            {claim.assessorReport ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                  <div><span className="text-slate-400 uppercase font-bold text-[10px] block">Site Visit Time</span><strong className="text-slate-900">{formatDateTime(claim.assessorReport.siteVisitTime)}</strong></div>
                  <div><span className="text-slate-400 uppercase font-bold text-[10px] block">Damage Severity</span><strong className="text-rose-700">{claim.assessorReport.damageSeverity}</strong></div>
                  <div><span className="text-slate-400 uppercase font-bold text-[10px] block">Preliminary Repair Cost</span><strong className="text-sm text-blue-700">{formatRs(claim.assessorReport.estimatedRepairCost)}</strong></div>
                  <div><span className="text-slate-400 uppercase font-bold text-[10px] block">Recommendation</span><strong className="text-emerald-700">{claim.assessorReport.recommendation?.replaceAll('_', ' ')}</strong></div>
                </div>
                <div className="text-sm text-slate-700 space-y-2">
                  <p className="text-xs font-bold uppercase text-slate-500">Damage Description & Findings</p>
                  <p className="p-3.5 rounded-md bg-white border border-slate-200">{claim.assessorReport.damageDescription}</p>
                  {claim.assessorReport.notes && (
                    <p className="text-xs text-slate-500">Additional Notes: {claim.assessorReport.notes}</p>
                  )}
                </div>
              </div>
            ) : (
              <EmptyState icon={ClipboardCheck} title="Awaiting Assessor Report" description="The assigned assessor has not submitted the site inspection report yet." />
            )}
          </Card>

          <Card title={`Assessor Site Photos (${assessorDocs.length})`} subtitle="Inspection photos captured on-site by the assessor">
            <DocumentGallery docs={assessorDocs} onPreview={setPreviewDoc} emptyText="No assessor site photos uploaded yet." />
          </Card>
        </div>
      )}

      {/* ==================== STEP 3: GARAGE ESTIMATES ==================== */}
      {activeStepKey === 'estimates' && (
        <div className="space-y-5">
          {comparison?.estimates?.some((e) => e.totalAmount != null) && (
            <AiAssistantPanel claimId={id} mode="quotes" />
          )}
          <Card
            title="Garage Estimates — Side-by-Side Comparison"
            subtitle={
              comparison?.lowestQuote
                ? `Lowest Quote: ${formatRs(comparison.lowestQuote)} | Highest: ${formatRs(comparison.highestQuote)} | Assessor Est: ${comparison.assessorEstimate ? formatRs(comparison.assessorEstimate) : '—'}`
                : 'Invite approved garages to submit standardized itemized estimates'
            }
            action={
              <div className="flex items-center gap-1.5">
                <a href={`/print/claim/${id}/GARAGE_WORK_ORDER`} target="_blank" rel="noopener noreferrer" title="Print Garage Work Order">
                  <Button variant="secondary" size="sm" className="px-2.5" aria-label="Print Garage Work Order">
                    <Printer className="w-4 h-4" />
                  </Button>
                </a>
                {!isClosed && (
                  <Button size="sm" onClick={() => setInviteOpen(true)} title="Invite Approved Garages">
                    <Wrench className="w-3.5 h-3.5" /> Invite
                  </Button>
                )}
              </div>
            }
          >
            {!comparison || comparison.estimates.length === 0 ? (
              <EmptyState icon={Wrench} title="No garages invited yet" description="Click 'Request Estimates' to invite approved garages for competitive quotes." />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {comparison.estimates.map((est) => {
                  const isLowest = comparison.lowestEstimateId === est.id;
                  const exceedsCover = est.totalAmount && Number(est.totalAmount) > Number(comparison.policyCoverAmount);
                  return (
                    <div
                      key={est.id}
                      className={`p-4 rounded-lg border flex flex-col justify-between ${
                        est.status === 'SELECTED'
                          ? 'border-emerald-400 bg-emerald-50/40'
                          : isLowest
                          ? 'border-blue-400 bg-blue-50/30'
                          : 'border-slate-200 bg-white'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="font-bold text-slate-900">{est.garageName}</h3>
                            <p className="text-xs text-slate-500">{est.garageDistrict}</p>
                          </div>
                          <div className="flex flex-col items-end gap-1">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">{est.status}</span>
                            {isLowest && <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800">LOWEST</span>}
                          </div>
                        </div>

                        {est.totalAmount ? (
                          <div className="mt-3">
                            <p className="text-xl font-black text-slate-900">{formatRs(est.totalAmount)}</p>
                            <p className="text-xs text-slate-500">Est. repair time: {est.estimatedDays} days</p>
                            {exceedsCover && <p className="text-xs font-bold text-rose-600 mt-1">Exceeds policy sum insured!</p>}
                            <div className="mt-3 pt-3 border-t border-slate-200/70 space-y-1 text-xs">
                              {est.lineItems.map((li) => (
                                <div key={li.id} className="flex justify-between gap-2">
                                  <span className="text-slate-600 truncate">[{li.category}] {li.description} x{li.quantity}</span>
                                  <span className="font-bold shrink-0">{formatRs(li.lineTotal)}</span>
                                </div>
                              ))}
                            </div>
                            {est.attachmentUrl && (
                              <a href={est.attachmentUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 mt-2.5 hover:underline">
                                <ExternalLink className="w-3 h-3" /> View Supporting Quote Doc
                              </a>
                            )}
                          </div>
                        ) : (
                          <p className="text-xs text-amber-600 font-semibold mt-4">Waiting for garage to submit quote...</p>
                        )}
                      </div>

                      {est.status === 'SUBMITTED' && !isClosed && (
                        <Button
                          size="sm"
                          className="w-full mt-4"
                          onClick={() => {
                            setSelectEstModal(est);
                            const net = Math.max(0, Number(est.totalAmount) - Number(claim.policy.excessAmount || 0));
                            setRecommendedAmount(String(Math.min(net, Number(claim.policy.coverAmount))));
                          }}
                        >
                          Select & Route for Approval
                        </Button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
      )}

      {/* ==================== STEP 4: MULTI-LEVEL APPROVAL ==================== */}
      {activeStepKey === 'approval' && (
        <div className="space-y-5">
          {(claim.approvals?.length > 0 || claim.status === 'PENDING_APPROVAL' || claim.suspiciousStatus === 'FLAGGED') && (
            <AiAssistantPanel claimId={id} mode="fraud" />
          )}
          <Card
            title="Multi-Level Approval Chain"
            subtitle="Approval tiers automatically matched based on recommended payout (Rs.)"
            action={
              <div className="flex items-center gap-1.5">
                <a href={`/print/claim/${id}/GARAGE_WORK_ORDER`} target="_blank" rel="noopener noreferrer" title="Print Garage Work Order">
                  <Button variant="secondary" size="sm" className="px-2.5" aria-label="Print Garage Work Order">
                    <Printer className="w-4 h-4" />
                  </Button>
                </a>
                <Link to="/manager/approvals" title="Open Approval Queue">
                  <Button variant="secondary" size="sm" className="px-2.5" aria-label="Open Approval Queue">
                    <ExternalLink className="w-4 h-4" />
                  </Button>
                </Link>
              </div>
            }
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5 p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs">
              <div><span className="text-slate-400 uppercase font-bold text-[10px] block">Recommended Amount</span><strong className="text-base text-slate-900">{claim.recommendedAmount ? formatRs(claim.recommendedAmount) : 'Not set'}</strong></div>
              <div><span className="text-slate-400 uppercase font-bold text-[10px] block">Approved Amount</span><strong className="text-base text-emerald-700">{claim.approvedAmount ? formatRs(claim.approvedAmount) : 'Pending'}</strong></div>
              <div><span className="text-slate-400 uppercase font-bold text-[10px] block">Suspicious Hold</span><strong className="text-base">{claim.suspiciousStatus}</strong></div>
            </div>

            {claim.approvals?.length === 0 ? (
              <EmptyState icon={ShieldCheck} title="Not routed for approval yet" description="Select a garage estimate in Step 3 to automatically route this claim through approval rules." />
            ) : (
              <div className="space-y-2.5">
                {claim.approvals.map((a) => (
                  <div key={a.id} className="p-4 rounded-lg border border-slate-200 bg-white flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div>
                      <span className="font-black text-slate-900 text-sm block">Level {a.levelOrder}: {a.ruleName || a.requiredRole}</span>
                      <span className="text-slate-500">Required Role: <strong>{a.requiredRole}</strong>{a.approverName ? ` • Decided by ${a.approverName}` : ''}</span>
                      {a.comments && <p className="text-slate-700 mt-1">Comments: {a.comments}</p>}
                    </div>
                    <div className="text-right">
                      <span className={`px-2.5 py-1 rounded-md font-bold ${
                        a.decision === 'APPROVED' ? 'bg-emerald-100 text-emerald-700'
                        : a.decision === 'REJECTED' ? 'bg-rose-100 text-rose-700'
                        : 'bg-amber-100 text-amber-700'
                      }`}>{a.decision}</span>
                      {a.decidedAt && <p className="text-[10px] text-slate-400 mt-1">{formatDateTime(a.decidedAt)}</p>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}

      {/* ==================== STEP 5: FINAL BILL ==================== */}
      {activeStepKey === 'final-bill' && (
        <Card
          title="Final Repair Bill & Invoice"
          action={
            <a href={`/print/claim/${id}/SETTLEMENT_VOUCHER`} target="_blank" rel="noopener noreferrer" title="Print Settlement Voucher">
              <Button variant="secondary" size="sm" className="px-2.5" aria-label="Print Settlement Voucher">
                <Printer className="w-4 h-4" />
              </Button>
            </a>
          }
        >
          {claim.finalBill ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                <div><span className="text-slate-400 uppercase font-bold text-[10px] block">Repair Garage</span><strong className="text-sm text-slate-900">{claim.finalBill.garageName}</strong></div>
                <div><span className="text-slate-400 uppercase font-bold text-[10px] block">Approved Estimate</span><strong className="text-sm">{claim.approvedAmount ? formatRs(claim.approvedAmount) : '—'}</strong></div>
                <div><span className="text-slate-400 uppercase font-bold text-[10px] block">Final Bill Amount</span><strong className="text-base text-blue-700">{formatRs(claim.finalBill.finalAmount)}</strong></div>
                <div><span className="text-slate-400 uppercase font-bold text-[10px] block">Bill Status</span><strong className="text-emerald-700">{claim.finalBill.status}</strong></div>
              </div>
              {claim.finalBill.varianceNotes && (
                <p className="text-xs p-3 rounded-md bg-amber-50 border border-amber-200 text-amber-900">
                  <strong>Variance Notes:</strong> {claim.finalBill.varianceNotes}
                </p>
              )}
              <div>
                <a href={claim.finalBill.invoiceUrl} target="_blank" rel="noreferrer">
                  <Button variant="secondary" size="sm"><ExternalLink className="w-3.5 h-3.5" /> Open Final Garage Invoice</Button>
                </a>
              </div>
            </div>
          ) : (
            <EmptyState icon={Receipt} title="No final bill submitted yet" description="Once the claim is APPROVED and repairs are completed, the selected garage submits the final invoice here." />
          )}
        </Card>
      )}

      {/* ==================== STEP 6: PAYMENT & SETTLEMENT ==================== */}
      {activeStepKey === 'payment' && (
        <Card
          title="Claim Settlement & Payout"
          action={
            !claim.payment && (claim.status === 'APPROVED' || claim.status === 'FINAL_BILL_SUBMITTED') && (
              <Button variant="success" size="sm" onClick={() => setPaymentOpen(true)}>
                <CreditCard className="w-3.5 h-3.5" /> Record Payment
              </Button>
            )
          }
        >
          {claim.payment ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4 rounded-lg bg-emerald-50/70 border border-emerald-200 text-xs">
                <div><span className="text-emerald-700 uppercase font-bold text-[10px] block">Settled Amount</span><strong className="text-xl text-emerald-900">{formatRs(claim.payment.amount)}</strong></div>
                <div><span className="text-emerald-700 uppercase font-bold text-[10px] block">Paid To</span><strong className="text-sm text-emerald-900">{claim.payment.recipientName} ({claim.payment.recipientType})</strong></div>
                <div><span className="text-emerald-700 uppercase font-bold text-[10px] block">Method & Ref</span><strong className="text-sm text-emerald-900">{claim.payment.paymentMethod} • {claim.payment.referenceNumber}</strong></div>
                <div><span className="text-emerald-700 uppercase font-bold text-[10px] block">Paid By & Date</span><strong className="text-emerald-900">{claim.payment.paidByName} • {formatDateTime(claim.payment.paidAt)}</strong></div>
              </div>
              <div className="flex flex-wrap gap-2">
                <a href={`/print/claim/${id}/PAYMENT_ADVICE`} target="_blank" rel="noopener noreferrer" title="Print Payment Advice">
                  <Button size="sm"><Printer className="w-3.5 h-3.5" /> Payment Advice</Button>
                </a>
                <a href={`/print/claim/${id}/SETTLEMENT_VOUCHER`} target="_blank" rel="noopener noreferrer" title="Print Settlement Voucher">
                  <Button variant="secondary" size="sm" className="px-2.5" aria-label="Print Settlement Voucher"><FileText className="w-4 h-4" /></Button>
                </a>
                {claim.payment.receiptUrl && (
                  <a href={claim.payment.receiptUrl} target="_blank" rel="noreferrer">
                    <Button variant="secondary" size="sm"><ExternalLink className="w-3.5 h-3.5" /> View Payment Receipt</Button>
                  </a>
                )}
              </div>
            </div>
          ) : (
            <EmptyState
              icon={CreditCard}
              title="Payment not recorded yet"
              description="Once the claim is approved (and final bill verified), record the simulated payout reference here to settle the claim."
              action={
                (claim.status === 'APPROVED' || claim.status === 'FINAL_BILL_SUBMITTED') && (
                  <Button variant="success" size="sm" onClick={() => setPaymentOpen(true)}>
                    <CreditCard className="w-3.5 h-3.5" /> Record Simulated Payment
                  </Button>
                )
              }
            />
          )}
        </Card>
      )}

      {/* ==================== STEP 7: ALL DOCS & AUDIT LOG ==================== */}
      {activeStepKey === 'audit' && (
        <div className="space-y-5">
          <Card title={`All Uploaded Photos & Documents (${docs.length})`} subtitle="Click any image to zoom full-size">
            <DocumentGallery docs={docs} onPreview={setPreviewDoc} />
          </Card>

          <Card
            title={`Immutable Claim Audit Trail (${claim.auditTrail?.length || 0})`}
            subtitle="Every status change, approval, flag, and action with who performed it, when, and why"
            action={
              <a href={`/print/claim/${id}/AUDIT_DOSSIER`} target="_blank" rel="noopener noreferrer" title="Print Audit Dossier">
                <Button variant="secondary" size="sm" className="px-2.5" aria-label="Print Audit Dossier">
                  <Printer className="w-4 h-4" />
                </Button>
              </a>
            }
          >
            {!claim.auditTrail || claim.auditTrail.length === 0 ? (
              <EmptyState icon={History} title="No audit logs yet" description="Actions and status changes on this claim will be logged automatically." />
            ) : (
              <div className="space-y-2.5">
                {claim.auditTrail.map((log) => (
                  <div key={log.id} className="p-3.5 rounded-lg bg-slate-50/90 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2 py-0.5 rounded-md bg-blue-100 text-blue-800 font-extrabold text-[10px] uppercase">
                          {log.action?.replaceAll('_', ' ')}
                        </span>
                        {log.oldValue && (
                          <span className="px-2 py-0.5 rounded bg-slate-200/80 text-slate-700 font-semibold text-[10px]">
                            {log.oldValue}
                          </span>
                        )}
                        {log.oldValue && log.newValue && <span className="text-slate-400 font-bold">→</span>}
                        {log.newValue && (
                          <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                            {log.newValue}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-slate-700">
                        <span className="inline-flex items-center gap-1 font-bold text-slate-900">
                          <User className="w-3.5 h-3.5 text-blue-600" />
                          {log.performedByName || 'System'}
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-white border border-slate-200 text-[10px] font-bold text-slate-600">
                          {log.performedRole?.replaceAll('_', ' ') || 'SYSTEM'}
                        </span>
                      </div>
                      {log.reason && <p className="text-slate-600">{log.reason}</p>}
                    </div>
                    <span className="text-[11px] font-medium text-slate-400 shrink-0">{formatDateTime(log.createdAt)}</span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}

      {/* Linked Step Footer Navigation (Icon-Only Previous / Next Step) */}
      <div className="flex items-center justify-between pt-2">
        <div>
          {activeIdx > 0 && (
            <Button
              variant="secondary"
              size="sm"
              className="px-3"
              onClick={() => goToStep(STEPS[activeIdx - 1].key)}
              title={`Previous: ${STEPS[activeIdx - 1].label}`}
              aria-label={`Previous: ${STEPS[activeIdx - 1].label}`}
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
          )}
        </div>
        <div>
          {activeIdx < STEPS.length - 1 && (
            <Button
              size="sm"
              className="px-3"
              onClick={() => goToStep(STEPS[activeIdx + 1].key)}
              title={`Next: ${STEPS[activeIdx + 1].label}`}
              aria-label={`Next: ${STEPS[activeIdx + 1].label}`}
            >
              <ArrowRight className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>

      {/* Image Lightbox Modal */}
      <Modal open={Boolean(previewDoc)} onClose={() => setPreviewDoc(null)} title={previewDoc?.fileName || 'Image Preview'} maxWidth="max-w-3xl">
        {previewDoc && (
          <div className="space-y-3">
            <img src={previewDoc.fileUrl} alt={previewDoc.fileName} className="w-full max-h-[65vh] object-contain rounded-lg bg-slate-900" />
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>{previewDoc.documentCategory?.replaceAll('_', ' ')} • Uploaded by {previewDoc.uploadedByName}</span>
              <a href={previewDoc.fileUrl} target="_blank" rel="noreferrer" className="font-bold text-blue-600 hover:underline inline-flex items-center gap-1">
                <ImageIcon className="w-3.5 h-3.5" /> Open Original
              </a>
            </div>
          </div>
        )}
      </Modal>

      {/* Action Modals */}
      <Modal
        open={inviteOpen}
        onClose={() => {
          setInviteOpen(false);
          setGarageSearch('');
        }}
        title="Invite Approved Garages"
      >
        <div className="space-y-3.5">
          {/* Selected Garages Chips */}
          {selectedGarageIds.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Selected Garages ({selectedGarageIds.length})
              </p>
              <div className="flex flex-wrap gap-1.5">
                {selectedGarageIds.map((gid) => {
                  const g = garages.find((item) => item.id === gid);
                  if (!g) return null;
                  return (
                    <span
                      key={gid}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-50 border border-blue-200 text-xs font-bold text-blue-800"
                    >
                      {g.name} ({g.district})
                      <button
                        type="button"
                        onClick={() => setSelectedGarageIds((prev) => prev.filter((x) => x !== gid))}
                        className="text-blue-500 hover:text-rose-600 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  );
                })}
              </div>
            </div>
          )}

          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={garageSearch}
              onChange={(e) => setGarageSearch(e.target.value)}
              placeholder="Search approved garage by name, district, or address..."
              className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              autoFocus
            />
          </div>

          {/* Search Results (only shown when user searches) */}
          {garageSearch.trim().length === 0 ? (
            <p className="text-xs text-slate-500 text-center py-5 bg-slate-50 rounded-lg border border-dashed border-slate-200">
              Type a garage name or district (e.g. Colombo, Kandy) to search and select garages.
            </p>
          ) : (
            <div className="max-h-56 overflow-y-auto space-y-1.5 custom-scrollbar">
              {(() => {
                const q = garageSearch.trim().toLowerCase();
                const matches = garages.filter(
                  (g) =>
                    g.name?.toLowerCase().includes(q) ||
                    g.district?.toLowerCase().includes(q) ||
                    g.address?.toLowerCase().includes(q)
                );
                if (matches.length === 0) {
                  return <p className="text-xs text-slate-500 text-center py-4">No matching approved garages found.</p>;
                }
                return matches.map((g) => {
                  const checked = selectedGarageIds.includes(g.id);
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() =>
                        setSelectedGarageIds((prev) =>
                          checked ? prev.filter((x) => x !== g.id) : [...prev, g.id]
                        )
                      }
                      className={`w-full text-left flex items-center justify-between p-2.5 rounded-lg border transition-all cursor-pointer ${
                        checked
                          ? 'border-blue-400 bg-blue-50/70'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <div>
                        <span className="font-bold text-sm text-slate-900 block">{g.name}</span>
                        <span className="text-xs text-slate-500">{g.district} • {g.address}</span>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          checked ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {checked ? 'Selected' : '+ Select'}
                      </span>
                    </button>
                  );
                });
              })()}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <Button variant="secondary" onClick={() => setInviteOpen(false)}>Cancel</Button>
            <Button onClick={handleInviteGarages} disabled={selectedGarageIds.length === 0}>
              Send Request ({selectedGarageIds.length})
            </Button>
          </div>
        </div>
      </Modal>

      <Modal open={Boolean(selectEstModal)} onClose={() => setSelectEstModal(null)} title="Select Estimate & Route for Approval">
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Selected garage: <strong>{selectEstModal?.garageName}</strong> ({formatRs(selectEstModal?.totalAmount)})
          </p>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Recommended Payout Amount (Rs.)</label>
            <input
              type="number"
              value={recommendedAmount}
              onChange={(e) => setRecommendedAmount(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Officer Notes</label>
            <textarea
              rows={3}
              value={selectNotes}
              onChange={(e) => setSelectNotes(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setSelectEstModal(null)}>Cancel</Button>
            <Button onClick={handleSelectEstimate}>Confirm & Route</Button>
          </div>
        </div>
      </Modal>

      <Modal open={flagOpen} onClose={() => setFlagOpen(false)} title="Flag Claim as Suspicious">
        <Formik
          initialValues={{ category: 'INFLATED_ESTIMATE', reason: '' }}
          validationSchema={flagSuspiciousSchema}
          onSubmit={async (values, { setSubmitting }) => {
            try {
              await suspiciousApi.flag(id, values);
              toast.success('Claim flagged for Claims Manager investigation');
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
              <FormSelect label="Category" name="category">
                {SUSPICIOUS_CATEGORIES.map((c) => <option key={c} value={c}>{c.replaceAll('_', ' ')}</option>)}
              </FormSelect>
              <FormTextarea label="Reason" name="reason" rows={4} />
              <div className="flex justify-end gap-2">
                <Button variant="secondary" onClick={() => setFlagOpen(false)}>Cancel</Button>
                <Button type="submit" variant="danger" loading={isSubmitting}>Flag Claim</Button>
              </div>
            </Form>
          )}
        </Formik>
      </Modal>

      <Modal open={rejectOpen} onClose={() => setRejectOpen(false)} title="Reject Claim">
        <div className="space-y-4">
          <p className="text-xs text-slate-500">This rejection reason will be visible to the policyholder.</p>
          <textarea
            rows={4}
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="State the exact reason for rejection..."
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setRejectOpen(false)}>Cancel</Button>
            <Button variant="danger" onClick={handleReject}>Confirm Rejection</Button>
          </div>
        </div>
      </Modal>

      <Modal open={assignOpen} onClose={() => setAssignOpen(false)} title="Assign / Reassign Assessor">
        <div className="space-y-4">
          <select
            value={assessorId}
            onChange={(e) => setAssessorId(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm bg-white"
          >
            <option value="">Select assessor...</option>
            {assessors.map((a) => (
              <option key={a.id} value={a.id}>
                {a.fullName} — {a.district} ({a.availabilityStatus}, {a.activeCases} active)
              </option>
            ))}
          </select>
          <textarea
            rows={3}
            value={assignReason}
            onChange={(e) => setAssignReason(e.target.value)}
            placeholder="Reason for assignment/reassignment..."
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setAssignOpen(false)}>Cancel</Button>
            <Button onClick={handleAssignAssessor}>Assign</Button>
          </div>
        </div>
      </Modal>

      <Modal open={paymentOpen} onClose={() => setPaymentOpen(false)} title="Record Simulated Claim Payment">
        <Formik
          initialValues={{
            recipientType: 'GARAGE',
            recipientName: claim.finalBill?.garageName || '',
            paymentMethod: 'BANK_TRANSFER',
            referenceNumber: `PAY-${Date.now().toString().slice(-6)}`,
            amount: claim.finalBill?.finalAmount || claim.approvedAmount || '',
            receiptUrl: '',
          }}
          validationSchema={paymentSchema}
          onSubmit={async (values, { setSubmitting }) => {
            try {
              await paymentApi.record(id, { ...values, amount: Number(values.amount) });
              toast.success('Payment recorded and claim settled!');
              setPaymentOpen(false);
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
              <div className="grid grid-cols-2 gap-3">
                <FormSelect label="Recipient Type" name="recipientType">
                  {RECIPIENT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </FormSelect>
                <FormSelect label="Payment Method" name="paymentMethod">
                  {PAYMENT_METHODS.map((m) => <option key={m} value={m}>{m.replaceAll('_', ' ')}</option>)}
                </FormSelect>
              </div>
              <FormInput label="Recipient Name" name="recipientName" />
              <div className="grid grid-cols-2 gap-3">
                <FormInput label="Reference Number" name="referenceNumber" />
                <FormInput label="Amount (Rs.)" name="amount" type="number" />
              </div>
              <FormInput label="Receipt URL (Optional)" name="receiptUrl" />
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="secondary" onClick={() => setPaymentOpen(false)}>Cancel</Button>
                <Button type="submit" variant="success" loading={isSubmitting}>Record Settlement</Button>
              </div>
            </Form>
          )}
        </Formik>
      </Modal>
    </div>
  );
}
