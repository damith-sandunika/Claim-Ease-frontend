import { useState } from 'react';
import { AlertTriangle, CheckCircle2, ShieldCheck, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import { aiApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button } from './UI';
import { formatRs } from '../../utils/formatCurrency';

export default function AiAssistantPanel({ claimId, mode = 'damage', onApplyDamage = null }) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const meta = {
    damage: {
      title: 'AI Before-vs-After Damage Inspector',
      subtitle: 'Analyzes policy baseline & accident photos with DB-grounded Sri Lankan repair rates',
      btn: 'Run AI Damage Analysis',
    },
    fraud: {
      title: 'AI Fraud Risk & Executive Brief',
      subtitle: 'Cross-checks claim timing, history, story & quotes with PDPA Zero-PII redaction',
      btn: 'Run AI Fraud & Brief Audit',
    },
    quotes: {
      title: 'AI Garage Quote Fairness Auditor',
      subtitle: 'Benchmarks itemized garage quotes against assessor estimate & historical ClaimEase rates',
      btn: 'Run AI Quote Audit',
    },
  }[mode];

  const handleRun = async () => {
    setLoading(true);
    try {
      const data =
        mode === 'damage'
          ? await aiApi.analyzeDamage(claimId)
          : mode === 'fraud'
          ? await aiApi.auditFraud(claimId)
          : await aiApi.auditQuotes(claimId);
      setResult(data);
      toast.success('PDPA-safe AI analysis complete');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-lg border border-indigo-200 bg-gradient-to-br from-indigo-50/70 via-white to-blue-50/50 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-slate-900">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              {meta.title}
            </span>
            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
              <ShieldCheck className="w-3 h-3" /> PDPA-2022 Zero-PII
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">{meta.subtitle}</p>
        </div>

        <Button size="sm" loading={loading} onClick={handleRun}>
          <Sparkles className="w-3.5 h-3.5" /> {result ? 'Re-Run AI' : meta.btn}
        </Button>
      </div>

      {result && mode === 'damage' && (
        <div className="rounded-lg bg-white border border-slate-200 p-3.5 space-y-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2 py-0.5 rounded font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                Severity: {result.damageSeverity}
              </span>
              <span className="px-2 py-0.5 rounded font-bold bg-blue-50 text-blue-700 border border-blue-200">
                Est. Range: {formatRs(result.estimatedMinRs)} – {formatRs(result.estimatedMaxRs)}
              </span>
              <span className="px-2 py-0.5 rounded font-bold bg-slate-100 text-slate-700">
                Confidence: {result.confidence}
              </span>
            </div>
            {onApplyDamage && (
              <Button size="sm" variant="secondary" onClick={() => onApplyDamage(result)}>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Auto-Fill Inspection Form
              </Button>
            )}
          </div>

          {/* Visual Before vs After Comparison with Bounding-Box Damage Markers */}
          {(Object.keys(result.afterPhotosByAngle || {}).length > 0 ||
            Object.keys(result.beforePhotosByAngle || {}).length > 0) && (
            <div className="space-y-3 pt-1">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-700">
                Visual Before (Policy Original) vs After (Marked Damage Zones)
              </p>
              <div className="space-y-3">
                {Array.from(
                  new Set([
                    ...Object.keys(result.afterPhotosByAngle || {}),
                    ...Object.keys(result.beforePhotosByAngle || {}),
                  ])
                ).map((angle) => {
                  const beforeUrl = result.beforePhotosByAngle?.[angle];
                  const afterUrl = result.afterPhotosByAngle?.[angle];
                  const angleMarkers = (result.damageMarkers || []).filter(
                    (m) => (m.angle || '').toUpperCase() === angle.toUpperCase()
                  );
                  return (
                    <div key={angle} className="rounded-lg border border-slate-200 bg-slate-50/70 p-2.5 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-black uppercase tracking-wider text-blue-700">
                          {angle} View
                        </span>
                        <span className="text-[10px] font-bold text-rose-600">
                          {angleMarkers.length > 0 ? `${angleMarkers.length} damage zone(s) marked` : 'No markers on this view'}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div className="rounded-md overflow-hidden border border-slate-200 bg-white">
                          <div className="px-2 py-1 text-[10px] font-bold uppercase bg-emerald-50 text-emerald-700 border-b border-emerald-100">
                            Before (Policy Original)
                          </div>
                          {beforeUrl ? (
                            <img src={beforeUrl} alt={`${angle} before`} className="w-full h-44 object-cover" />
                          ) : (
                            <div className="h-44 flex items-center justify-center text-[11px] text-slate-400">
                              No baseline photo for {angle}
                            </div>
                          )}
                        </div>
                        <div className="rounded-md overflow-hidden border border-rose-200 bg-white">
                          <div className="px-2 py-1 text-[10px] font-bold uppercase bg-rose-50 text-rose-700 border-b border-rose-100">
                            After (AI Marked Damage)
                          </div>
                          {afterUrl ? (
                            <div className="relative w-full h-44 bg-slate-900">
                              <img src={afterUrl} alt={`${angle} after`} className="w-full h-full object-cover" />
                              {angleMarkers.map((m, idx) => (
                                <div
                                  key={idx}
                                  style={{
                                    left: `${Math.max(0, Math.min(88, m.xPercent ?? 20))}%`,
                                    top: `${Math.max(0, Math.min(85, m.yPercent ?? 25))}%`,
                                    width: `${Math.max(12, Math.min(80, m.wPercent ?? 30))}%`,
                                    height: `${Math.max(12, Math.min(75, m.hPercent ?? 25))}%`,
                                  }}
                                  className={`absolute rounded border-2 shadow-sm pointer-events-none ${
                                    m.severity === 'SEVERE' || m.severity === 'TOTAL_LOSS'
                                      ? 'border-rose-500 bg-rose-500/20'
                                      : 'border-amber-400 bg-amber-400/20'
                                  }`}
                                >
                                  <span
                                    className={`inline-block px-1.5 py-0.5 text-[9px] font-black text-white rounded-br leading-tight ${
                                      m.severity === 'SEVERE' || m.severity === 'TOTAL_LOSS'
                                        ? 'bg-rose-600'
                                        : 'bg-amber-600'
                                    }`}
                                  >
                                    #{idx + 1} {m.label}
                                  </span>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="h-44 flex items-center justify-center text-[11px] text-slate-400">
                              No accident photo for {angle}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {result.damageMarkers?.length > 0 && (
            <div className="rounded-md bg-rose-50/60 border border-rose-200/80 p-2.5 space-y-1">
              <p className="text-[11px] font-extrabold text-rose-800">Marked Damage Breakdown (Sri Lanka 2026 Rates):</p>
              {result.damageMarkers.map((m, idx) => (
                <div key={idx} className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-700">
                  <span>
                    <strong className="text-rose-700">#{idx + 1} [{m.angle}]</strong> {m.label} ({m.severity})
                  </span>
                  {m.estimatedPartCostRs != null && (
                    <strong className="text-slate-900">{formatRs(m.estimatedPartCostRs)}</strong>
                  )}
                </div>
              ))}
            </div>
          )}

          <p className="text-slate-700"><strong>Detected Damaged Parts:</strong> {result.damagedParts}</p>
          <p className="text-slate-700"><strong>Findings:</strong> {result.findingsSummary}</p>
          <p className="text-slate-600">
            <strong>Before/After Photo Check ({result.baselinePhotosCount} baseline vs {result.accidentPhotosCount} accident):</strong>{' '}
            {result.preExistingDamageNotes}
          </p>
          <p className="text-[11px] text-slate-500"><strong>Price Grounding:</strong> {result.groundingSource}</p>
        </div>
      )}

      {result && mode === 'fraud' && (
        <div className="rounded-lg bg-white border border-slate-200 p-3.5 space-y-2.5 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`px-2.5 py-0.5 rounded font-extrabold border ${
                result.riskLevel === 'HIGH'
                  ? 'bg-rose-50 text-rose-700 border-rose-200'
                  : result.riskLevel === 'MEDIUM'
                  ? 'bg-amber-50 text-amber-700 border-amber-200'
                  : 'bg-emerald-50 text-emerald-700 border-emerald-200'
              }`}
            >
              Risk Score: {result.riskScore}/100 ({result.riskLevel})
            </span>
            <span className="px-2 py-0.5 rounded font-bold bg-slate-100 text-slate-700">
              Action: {result.recommendedAction}
            </span>
          </div>

          <p className="text-slate-800"><strong>Manager Brief:</strong> {result.managerBrief}</p>
          <p className="text-slate-700"><strong>Formal Incident Summary:</strong> {result.formalEnglishSummary}</p>

          {result.redFlags?.length > 0 && (
            <div className="space-y-1 pt-1">
              <p className="font-bold text-slate-700 flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600" /> Audit Signals:
              </p>
              {result.redFlags.map((flag, i) => (
                <p key={i} className="text-slate-600 pl-4">• {flag}</p>
              ))}
            </div>
          )}
        </div>
      )}

      {result && mode === 'quotes' && (
        <div className="rounded-lg bg-white border border-slate-200 p-3.5 space-y-2.5 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            {result.recommendedGarageName && (
              <span className="px-2.5 py-0.5 rounded font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                Best Fair Quote: {result.recommendedGarageName}
              </span>
            )}
            {result.recommendedPayoutRs != null && (
              <span className="px-2.5 py-0.5 rounded font-extrabold bg-blue-50 text-blue-700 border border-blue-200">
                Suggested Net Payout: {formatRs(result.recommendedPayoutRs)}
              </span>
            )}
          </div>
          <p className="text-slate-700">{result.fairnessSummary}</p>
          {result.flaggedLineItems?.length > 0 && (
            <div className="space-y-1 pt-1">
              <p className="font-bold text-slate-700">Line-Item Fairness Checks:</p>
              {result.flaggedLineItems.map((item, i) => (
                <p key={i} className="text-slate-600 pl-3">• {item}</p>
              ))}
            </div>
          )}
          <p className="text-[11px] text-slate-500"><strong>Benchmark:</strong> {result.groundingSource}</p>
        </div>
      )}

      {result && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-500 pt-1 border-t border-indigo-100">
          <span>Model: <strong>{result.modelUsed}</strong></span>
          <span>Redacted PII: {result.redactedPiiFields?.join(', ')}</span>
        </div>
      )}
    </div>
  );
}
