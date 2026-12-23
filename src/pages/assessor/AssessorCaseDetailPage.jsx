import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Form, Formik } from 'formik';
import { AlertTriangle, Printer, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import { claimApi, suspiciousApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card, Modal, Spinner } from '../../components/common/UI';
import { FormInput, FormSelect, FormTextarea } from '../../components/forms/FormikFields';
import { ClaimStatusBadge, SuspiciousBadge } from '../../components/claims/ClaimBadges';
import LocationPickerMap from '../../components/map/LocationPickerMap';
import PageTitleBanner from '../../components/layout/PageTitleBanner';
import { assessorReportSchema, flagSuspiciousSchema } from '../../validations/schemas';
import { ASSESSMENT_RECOMMENDATIONS, DAMAGE_SEVERITIES, SUSPICIOUS_CATEGORIES } from '../../utils/constants';
import { formatRs } from '../../utils/formatCurrency';
import { formatDateTime } from '../../utils/formatDate';

export default function AssessorCaseDetailPage() {
  const { id } = useParams();
  const [claim, setClaim] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [flagOpen, setFlagOpen] = useState(false);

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
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      await claimApi.uploadDocument(id, file, 'ASSESSOR_PHOTO');
      toast.success('Site photo uploaded to Cloudinary');
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  if (loading) return <Spinner text="Loading case..." />;
  if (!claim) return null;

  return (
    <div className="space-y-5">
      <PageTitleBanner
        title={claim.claimNumber}
        subtitle={`${claim.policy.vehicleRegNo} • ${claim.locationAddress}, ${claim.district}`}
        badges={
          <>
            <ClaimStatusBadge status={claim.status} />
            <SuspiciousBadge status={claim.suspiciousStatus} />
          </>
        }
        actions={
          <div className="flex items-center gap-2">
            {claim.assessorReport && (
              <a href={`/print/claim/${id}/ASSESSOR_REPORT`} target="_blank" rel="noopener noreferrer" title="Print Inspection Report">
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Accident Location">
          <LocationPickerMap lat={claim.accidentLat} lng={claim.accidentLng} readOnly height="240px" />
          <p className="text-xs text-slate-600 mt-3">{claim.description}</p>
        </Card>

        <Card
          title="Site Inspection Photos"
          action={
            <label>
              <Button variant="secondary" size="sm" loading={uploading} onClick={() => document.getElementById('assessor-photo')?.click()}>
                <Upload className="h-3.5 w-3.5" /> Upload Site Photo
              </Button>
              <input id="assessor-photo" type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
            </label>
          }
        >
          <div className="grid grid-cols-2 gap-2.5">
            {claim.documents.map((doc) => (
              <a key={doc.id} href={doc.fileUrl} target="_blank" rel="noreferrer" className="p-2.5 rounded-xl border border-slate-200 hover:border-indigo-400 text-xs">
                <span className="font-semibold text-indigo-600 block">{doc.documentCategory}</span>
                <span className="text-slate-600 truncate block">{doc.fileName}</span>
              </a>
            ))}
          </div>
        </Card>
      </div>

      <Card title="Assessor Field Report">
        {claim.assessorReport ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div><span className="text-xs text-slate-500 block">Site Visit Time</span><strong>{formatDateTime(claim.assessorReport.siteVisitTime)}</strong></div>
            <div><span className="text-xs text-slate-500 block">Damage Severity</span><strong>{claim.assessorReport.damageSeverity}</strong></div>
            <div><span className="text-xs text-slate-500 block">Preliminary Repair Estimate</span><strong className="text-indigo-700">{formatRs(claim.assessorReport.estimatedRepairCost)}</strong></div>
            <div><span className="text-xs text-slate-500 block">Recommendation</span><strong>{claim.assessorReport.recommendation}</strong></div>
            <div className="sm:col-span-2"><span className="text-xs text-slate-500 block">Findings</span><p className="mt-1">{claim.assessorReport.damageDescription}</p></div>
          </div>
        ) : (
          <Formik
            initialValues={{
              siteVisitTime: new Date().toISOString().slice(0, 16),
              damageSeverity: 'MODERATE',
              damageDescription: '',
              estimatedRepairCost: '',
              recommendation: 'PROCEED_WITH_REPAIR',
              notes: '',
            }}
            validationSchema={assessorReportSchema}
            onSubmit={async (values, { setSubmitting }) => {
              try {
                await claimApi.submitAssessment(id, {
                  ...values,
                  estimatedRepairCost: Number(values.estimatedRepairCost),
                });
                toast.success('Assessment report submitted!');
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
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormInput label="Site Visit Date & Time" name="siteVisitTime" type="datetime-local" />
                  <FormSelect label="Damage Severity" name="damageSeverity">
                    {DAMAGE_SEVERITIES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </FormSelect>
                  <FormInput label="Preliminary Repair Cost (Rs.)" name="estimatedRepairCost" type="number" placeholder="125000" />
                  <FormSelect label="Recommendation" name="recommendation">
                    {ASSESSMENT_RECOMMENDATIONS.map((r) => <option key={r} value={r}>{r.replaceAll('_', ' ')}</option>)}
                  </FormSelect>
                </div>
                <FormTextarea label="Damage Description & Site Findings" name="damageDescription" rows={4} />
                <FormTextarea label="Additional Notes (Optional)" name="notes" rows={2} />
                <Button type="submit" loading={isSubmitting} size="lg">Submit Assessment Report</Button>
              </Form>
            )}
          </Formik>
        )}
      </Card>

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
                <Button variant="secondary" onClick={() => setFlagOpen(false)}>Cancel</Button>
                <Button type="submit" variant="danger" loading={isSubmitting}>Flag Claim</Button>
              </div>
            </Form>
          )}
        </Formik>
      </Modal>
    </div>
  );
}
