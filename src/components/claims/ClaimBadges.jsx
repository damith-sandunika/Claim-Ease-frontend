import { AlertTriangle, CheckCircle2, Clock, XCircle } from 'lucide-react';

const STATUS_STYLES = {
  REPORTED: 'bg-slate-100 text-slate-700 border-slate-200',
  ASSESSOR_ASSIGNED: 'bg-sky-50 text-sky-700 border-sky-200',
  ASSESSMENT_SUBMITTED: 'bg-cyan-50 text-cyan-700 border-cyan-200',
  UNDER_REVIEW: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  ESTIMATES_REQUESTED: 'bg-violet-50 text-violet-700 border-violet-200',
  ESTIMATES_SUBMITTED: 'bg-purple-50 text-purple-700 border-purple-200',
  PENDING_APPROVAL: 'bg-amber-50 text-amber-700 border-amber-200',
  APPROVED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  FINAL_BILL_SUBMITTED: 'bg-teal-50 text-teal-700 border-teal-200',
  PAID: 'bg-green-100 text-green-800 border-green-300',
  REJECTED: 'bg-rose-50 text-rose-700 border-rose-200',
};

export function ClaimStatusBadge({ status }) {
  const style = STATUS_STYLES[status] || STATUS_STYLES.REPORTED;
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${style}`}>
      {status?.replaceAll('_', ' ')}
    </span>
  );
}

export function SuspiciousBadge({ status }) {
  if (!status || status === 'NONE') return null;
  const styles = {
    FLAGGED: 'bg-rose-100 text-rose-800 border-rose-300',
    CLEARED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    CONFIRMED_FRAUD: 'bg-red-600 text-white border-red-700',
  };
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${styles[status]}`}>
      <AlertTriangle className="h-3.5 w-3.5" />
      {status.replaceAll('_', ' ')}
    </span>
  );
}

const STEPS = [
  { key: 'REPORTED', label: 'Reported' },
  { key: 'ASSESSOR_ASSIGNED', label: 'Assessor Assigned' },
  { key: 'ASSESSMENT_SUBMITTED', label: 'Assessed' },
  { key: 'UNDER_REVIEW', label: 'Officer Review' },
  { key: 'ESTIMATES_SUBMITTED', label: 'Estimates' },
  { key: 'PENDING_APPROVAL', label: 'Approval' },
  { key: 'APPROVED', label: 'Approved' },
  { key: 'FINAL_BILL_SUBMITTED', label: 'Final Bill' },
  { key: 'PAID', label: 'Paid' },
];

const ORDER = {
  REPORTED: 0,
  ASSESSOR_ASSIGNED: 1,
  ASSESSMENT_SUBMITTED: 2,
  UNDER_REVIEW: 3,
  ESTIMATES_REQUESTED: 4,
  ESTIMATES_SUBMITTED: 4,
  PENDING_APPROVAL: 5,
  APPROVED: 6,
  FINAL_BILL_SUBMITTED: 7,
  PAID: 8,
  REJECTED: -1,
};

export function ClaimTimeline({ status }) {
  const currentIdx = ORDER[status] ?? 0;
  if (status === 'REJECTED') {
    return (
      <div className="flex items-center gap-3 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800">
        <XCircle className="h-5 w-5 shrink-0" />
        <span className="text-sm font-semibold">This claim has been rejected.</span>
      </div>
    );
  }
  return (
    <div className="grid grid-cols-3 sm:grid-cols-9 gap-2">
      {STEPS.map((step, idx) => {
        const done = idx <= currentIdx;
        const current = idx === currentIdx;
        return (
          <div key={step.key} className="flex flex-col items-center text-center">
            <div
              className={`h-8 w-8 rounded-full flex items-center justify-center border-2 transition-colors ${
                done
                  ? 'bg-indigo-600 border-indigo-600 text-white'
                  : 'bg-white border-slate-200 text-slate-400'
              } ${current ? 'ring-4 ring-indigo-100' : ''}`}
            >
              {done ? <CheckCircle2 className="h-4 w-4" /> : <Clock className="h-3.5 w-3.5" />}
            </div>
            <span className={`text-[11px] mt-1.5 font-medium ${done ? 'text-slate-900' : 'text-slate-400'}`}>
              {step.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
