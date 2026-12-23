import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Form, Formik } from 'formik';
import { AlertTriangle, CheckCircle2, CreditCard, History, Printer, ShieldAlert, UserCheck, Wrench, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { assessorApi, claimApi, estimateApi, garageApi, paymentApi, suspiciousApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card, Modal, Spinner } from '../../components/common/UI';
import { FormInput, FormSelect, FormTextarea } from '../../components/forms/FormikFields';
import { ClaimStatusBadge, ClaimTimeline, SuspiciousBadge } from '../../components/claims/ClaimBadges';
import PageTitleBanner from '../../components/layout/PageTitleBanner';
import { flagSuspiciousSchema, paymentSchema } from '../../validations/schemas';
import { PAYMENT_METHODS, RECIPIENT_TYPES, SUSPICIOUS_CATEGORIES } from '../../utils/constants';
import { formatRs } from '../../utils/formatCurrency';
import { formatDateTime } from '../../utils/formatDate';

export default function OfficerClaimReviewPage() {
  const { id } = useParams();
  const [claim, setClaim] = useState(null);
  const [comparison, setComparison] = useState(null);
  const [garages, setGarages] = useState([]);
  const [assessors, setAssessors] = useState([]);
  const [loading, setLoading] = useState(true);

  const [inviteOpen, setInviteOpen] = useState(false);
  const [selectedGarageIds, setSelectedGarageIds] = useState([]);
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
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [id]);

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

  return (
    <div className="space-y-5">
      <PageTitleBanner
        title={claim.claimNumber}
        subtitle={`${claim.policyholder.fullName} • ${claim.policy.vehicleRegNo} (${claim.policy.vehicleType}) • ${claim.district}`}
        actions={
          <div className="flex flex-wrap gap-2">
            <Link to={`/claims/${id}/voucher`}>
              <Button variant="secondary" size="sm">
                <Printer className="h-4 w-4" /> PDF Voucher
              </Button>
            </Link>
            {!isClosed && (
              <>
                <Button variant="secondary" size="sm" onClick={() => setAssignOpen(true)}>
                  <UserCheck className="h-4 w-4" /> Assign Assessor
                </Button>
                <Button variant="secondary" size="sm" onClick={() => setInviteOpen(true)}>
                  <Wrench className="h-4 w-4" /> Request Estimates
                </Button>
                {claim.suspiciousStatus !== 'FLAGGED' && (
                  <Button variant="warning" size="sm" onClick={() => setFlagOpen(true)}>
                    <AlertTriangle className="h-4 w-4" /> Flag Suspicious
                  </Button>
                )}
                {(claim.status === 'APPROVED' || claim.status === 'FINAL_BILL_SUBMITTED') && (
                  <Button variant="success" size="sm" onClick={() => setPaymentOpen(true)}>
                    <CreditCard className="h-4 w-4" /> Record Payment
                  </Button>
                )}
                <Button variant="danger" size="sm" onClick={() => setRejectOpen(true)}>
                  <XCircle className="h-4 w-4" /> Reject Claim
                </Button>
              </>
            )}
          </div>
        }
      />

      {/* Automated Fraud Risk Alerts */}
      {claim.automatedFraudAlerts && claim.automatedFraudAlerts.length > 0 && (
        <div className="p-4 rounded-lg bg-amber-50 border border-amber-300 space-y-1.5">
          <div className="flex items-center gap-2 text-amber-900 font-extrabold text-xs uppercase tracking-wider">
            <ShieldAlert className="h-4 w-4 text-amber-600" />
            Automated Risk & Fraud Alerts ({claim.automatedFraudAlerts.length})
          </div>
          <ul className="list-disc pl-5 text-xs text-amber-900 space-y-1">
            {claim.automatedFraudAlerts.map((alert, i) => (
              <li key={i}>{alert}</li>
            ))}
          </ul>
        </div>
      )}

      <Card><ClaimTimeline status={claim.status} /></Card>

      {/* Policy check + Assessor report */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Automated Policy Validation">
          <div className={`p-3.5 rounded-xl text-sm flex items-start gap-2.5 mb-4 ${
            claim.policyCheckPassed ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-rose-50 text-rose-800 border border-rose-200'
          }`}>
            {claim.policyCheckPassed ? <CheckCircle2 className="h-5 w-5 shrink-0" /> : <XCircle className="h-5 w-5 shrink-0" />}
            <div>
              <strong className="block">{claim.policyCheckPassed ? 'Policy Valid on Accident Date' : 'Policy Check Failed'}</strong>
              <span className="text-xs">{claim.policyCheckNotes}</span>
            </div>
          </div>
          <dl className="grid grid-cols-2 gap-3 text-xs">
            <div><dt className="text-slate-400">Policy #</dt><dd className="font-semibold text-slate-900">{claim.policy.policyNumber}</dd></div>
            <div><dt className="text-slate-400">Cover Type</dt><dd className="font-semibold">{claim.policy.coverType}</dd></div>
            <div><dt className="text-slate-400">Sum Insured</dt><dd className="font-bold text-indigo-700">{formatRs(claim.policy.coverAmount)}</dd></div>
            <div><dt className="text-slate-400">Excess</dt><dd className="font-semibold">{formatRs(claim.policy.excessAmount)}</dd></div>
          </dl>
        </Card>

        <Card title="Assessor Site Report">
          {claim.assessorReport ? (
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-slate-500">Assessor</dt><dd className="font-semibold">{claim.assessorReport.assessorName}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Severity</dt><dd className="font-semibold">{claim.assessorReport.damageSeverity}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Assessor Estimate</dt><dd className="font-bold text-indigo-700">{formatRs(claim.assessorReport.estimatedRepairCost)}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Recommendation</dt><dd className="font-semibold">{claim.assessorReport.recommendation}</dd></div>
              <div className="pt-2 border-t border-slate-100 text-xs text-slate-700">{claim.assessorReport.damageDescription}</div>
            </dl>
          ) : (
            <p className="text-sm text-slate-500">Awaiting assessor site inspection report ({claim.assignedAssessor?.fullName || 'Unassigned'}).</p>
          )}
        </Card>
      </div>

      {/* Side-by-side Garage Estimate Comparison */}
      <Card
        title="Garage Estimates — Side-by-Side Comparison"
        subtitle={
          comparison?.lowestQuote
            ? `Lowest Quote: ${formatRs(comparison.lowestQuote)} | Highest: ${formatRs(comparison.highestQuote)} | Assessor Est: ${comparison.assessorEstimate ? formatRs(comparison.assessorEstimate) : '—'}`
            : 'Invite approved garages to receive standardized quotes'
        }
      >
        {!comparison || comparison.estimates.length === 0 ? (
          <p className="text-sm text-slate-500">No garages invited yet. Click "Request Estimates" above.</p>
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
                      ? 'border-indigo-400 bg-indigo-50/30'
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
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">{est.status}</span>
                        {isLowest && <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">LOWEST</span>}
                      </div>
                    </div>

                    {est.totalAmount ? (
                      <div className="mt-3">
                        <p className="text-xl font-bold text-slate-900">{formatRs(est.totalAmount)}</p>
                        <p className="text-xs text-slate-500">Est. repair time: {est.estimatedDays} days</p>
                        {exceedsCover && (
                          <p className="text-xs font-semibold text-rose-600 mt-1">Exceeds policy sum insured!</p>
                        )}
                        <div className="mt-3 pt-3 border-t border-slate-200/70 space-y-1 text-xs">
                          {est.lineItems.map((li) => (
                            <div key={li.id} className="flex justify-between gap-2">
                              <span className="text-slate-600 truncate">[{li.category}] {li.description} x{li.quantity}</span>
                              <span className="font-medium shrink-0">{formatRs(li.lineTotal)}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-amber-600 mt-4">Waiting for garage to submit quote...</p>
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

      {/* Final Bill & Payment */}
      {claim.finalBill && (
        <Card title="Final Garage Bill">
          <div className="flex flex-wrap items-center justify-between gap-4 text-sm">
            <div>
              <span className="text-xs text-slate-500 block">Garage</span>
              <strong>{claim.finalBill.garageName}</strong>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">Final Amount</span>
              <strong className="text-lg text-indigo-700">{formatRs(claim.finalBill.finalAmount)}</strong>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">Status</span>
              <strong>{claim.finalBill.status}</strong>
            </div>
            <a href={claim.finalBill.invoiceUrl} target="_blank" rel="noreferrer">
              <Button variant="secondary" size="sm">View Invoice</Button>
            </a>
          </div>
        </Card>
      )}

      {/* Vehicle Past Claim History */}
      {claim.vehicleClaimHistory && claim.vehicleClaimHistory.length > 0 && (
        <Card title={`Vehicle Claim History (${claim.policy.vehicleRegNo})`} subtitle="Previous claims filed under this same vehicle policy">
          <div className="space-y-2">
            {claim.vehicleClaimHistory.map((h) => (
              <div key={h.id} className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-md bg-slate-50 border border-slate-200 text-xs">
                <div className="flex items-center gap-2.5">
                  <History className="w-4 h-4 text-slate-400" />
                  <div>
                    <span className="font-bold text-slate-900">{h.claimNumber}</span>
                    <span className="text-slate-500 ml-2">{h.district} • {formatDateTime(h.accidentDate)}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <ClaimStatusBadge status={h.status} />
                  <span className="font-bold text-slate-800">{h.approvedAmount ? formatRs(h.approvedAmount) : '—'}</span>
                  <Link to={`/officer/claims/${h.id}`}>
                    <Button variant="secondary" size="sm">View</Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Audit Trail */}
      <Card title="Claim Audit Trail" subtitle="Immutable history of every decision and status change">
        <div className="space-y-2.5">
          {claim.auditTrail.map((log) => (
            <div key={log.id} className="flex flex-wrap items-center justify-between gap-2 text-xs p-3 rounded-xl bg-slate-50 border border-slate-100">
              <div>
                <span className="font-bold text-slate-900">{log.action}</span>{' '}
                <span className="text-slate-500">by {log.performedByName} ({log.performedRole})</span>
                {log.newValue && <span className="text-indigo-700 font-medium"> → {log.newValue}</span>}
                {log.reason && <p className="text-slate-600 mt-0.5">Reason: {log.reason}</p>}
              </div>
              <span className="text-slate-400">{formatDateTime(log.createdAt)}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Modals */}
      <Modal open={inviteOpen} onClose={() => setInviteOpen(false)} title="Invite Approved Garages">
        <div className="space-y-3">
          {garages.map((g) => (
            <label key={g.id} className="flex items-center justify-between p-3 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-50">
              <div>
                <span className="font-semibold text-sm block">{g.name}</span>
                <span className="text-xs text-slate-500">{g.district} • {g.address}</span>
              </div>
              <input
                type="checkbox"
                checked={selectedGarageIds.includes(g.id)}
                onChange={(e) =>
                  setSelectedGarageIds((prev) =>
                    e.target.checked ? [...prev, g.id] : prev.filter((x) => x !== g.id)
                  )
                }
              />
            </label>
          ))}
          <div className="flex justify-end gap-2 pt-3">
            <Button variant="secondary" onClick={() => setInviteOpen(false)}>Cancel</Button>
            <Button onClick={handleInviteGarages}>Send Estimate Requests</Button>
          </div>
        </div>
      </Modal>

      <Modal open={Boolean(selectEstModal)} onClose={() => setSelectEstModal(null)} title="Select Estimate & Route for Approval">
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Selected garage: <strong>{selectEstModal?.garageName}</strong> ({formatRs(selectEstModal?.totalAmount)})
          </p>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Recommended Payout Amount (Rs.)</label>
            <input
              type="number"
              value={recommendedAmount}
              onChange={(e) => setRecommendedAmount(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Officer Notes</label>
            <textarea
              rows={3}
              value={selectNotes}
              onChange={(e) => setSelectNotes(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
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
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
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
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white"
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
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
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
