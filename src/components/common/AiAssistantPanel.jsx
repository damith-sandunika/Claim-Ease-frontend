import { useState } from 'react';
import { AlertTriangle, CheckCircle2, ScanSearch, ShieldCheck, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import { aiApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button } from './UI';
import { formatRs } from '../../utils/formatCurrency';

/**
 * Exact natural-aspect-ratio image wrapper so AI percentage bounding boxes
 * align 1:1 with the real pixels of the damaged vehicle photo (no object-cover crop shift).
 */
function ExactMarkedPhoto({ src, alt, markers = [], selectedIdx, onSelect }) {
  return (
    <div className="relative w-full bg-slate-950 flex items-center justify-center overflow-hidden">
      <div className="relative inline-block w-full">
        <img src={src} alt={alt} className="block w-full h-auto max-h-[360px] object-contain" />
        {markers.map((m, idx) => {
          const severe = m.severity === 'SEVERE' || m.severity === 'TOTAL_LOSS';
          const isSel = selectedIdx === idx;
          const left = Math.max(1, Math.min(85, Number(m.xPercent ?? 18)));
          const top = Math.max(1, Math.min(83, Number(m.yPercent ?? 22)));
          const width = Math.max(12, Math.min(98 - left, Number(m.wPercent ?? 28)));
          const height = Math.max(12, Math.min(98 - top, Number(m.hPercent ?? 24)));
          return (
            <button
              key={idx}
              type="button"
              onClick={() => onSelect && onSelect(idx)}
              style={{
                left: `${left}%`,
                top: `${top}%`,
                width: `${width}%`,
                height: `${height}%`,
              }}
              className={`absolute rounded transition-all cursor-pointer ${
                severe
                  ? isSel
                    ? 'border-[3px] border-rose-500 bg-rose-500/35 shadow-lg'
                    : 'border-2 border-rose-500 bg-rose-500/20 hover:bg-rose-500/30'
                  : isSel
                  ? 'border-[3px] border-amber-400 bg-amber-400/35 shadow-lg'
                  : 'border-2 border-amber-400 bg-amber-400/20 hover:bg-amber-400/30'
              }`}
              title={`#${idx + 1} ${m.label} (${m.severity})`}
            >
              <span
                className={`absolute -top-2.5 -left-1 w-5 h-5 rounded-full text-[10px] font-black text-white flex items-center justify-center ring-2 ring-white shadow ${
                  severe ? 'bg-rose-600' : 'bg-amber-600'
                }`}
              >
                {idx + 1}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function AiAssistantPanel({
  claimId,
  mode = 'damage',
  photoCount = null,
  onApplyDamage = null,
}) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [selectedKey, setSelectedKey] = useState(null);

  const meta = {
    damage: {
      title: 'AI Before-vs-After Visual Damage Inspector',
      subtitle: 'Compares Policy Original (Before) vs Uploaded Accident (After) photos and marks exact damaged areas',
      btn: 'Inspect with AI',
    },
    fraud: {
      title: 'AI Fraud Risk & Executive Brief',
      subtitle: 'Cross-checks claim timing, history, story & quotes with PDPA Zero-PII redaction',
      btn: 'Run AI Fraud & Brief Audit',
    },
    quotes: {
      title: 'AI Garage Quote Fairness Auditor',
      subtitle: 'Benchmarks itemized garage quotes against Field Officer estimate & historical ClaimEase rates',
      btn: 'Run AI Quote Audit',
    },
  }[mode];

  const needsPhotos = mode === 'damage' && photoCount !== null && photoCount <= 0;

  const handleRun = async () => {
    if (needsPhotos) {
      toast.error('Please upload at least 1 damaged vehicle photo above before running Inspect with AI');
      return;
    }
    setLoading(true);
    try {
      const data =
        mode === 'damage'
          ? await aiApi.analyzeDamage(claimId)
          : mode === 'fraud'
          ? await aiApi.auditFraud(claimId)
          : await aiApi.auditQuotes(claimId);
      setResult(data);
      setSelectedKey(null);
      toast.success('AI Visual Inspection complete');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-xl border border-indigo-200 bg-gradient-to-br from-indigo-50/70 via-white to-blue-50/50 p-4 space-y-3.5">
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

        <Button size="sm" variant={needsPhotos ? 'secondary' : 'primary'} loading={loading} onClick={handleRun}>
          <ScanSearch className="w-4 h-4" /> {result ? 'Re-Inspect with AI' : meta.btn}
        </Button>
      </div>

      {needsPhotos && (
        <div className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs font-semibold text-amber-800">
          Upload at least 1 damaged vehicle photo above (Front, Rear, Left, or Right) to unlock Inspect with AI.
        </div>
      )}

      {result && mode === 'damage' && (
        <div className="rounded-xl bg-white border border-slate-200 p-4 space-y-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded font-extrabold bg-indigo-50 text-indigo-700 border border-indigo-200">
                Severity: {result.damageSeverity}
              </span>
              <span className="px-2.5 py-0.5 rounded font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                Est. Range: {formatRs(result.estimatedMinRs)} – {formatRs(result.estimatedMaxRs)}
              </span>
              <span className="px-2 py-0.5 rounded font-bold bg-slate-100 text-slate-700">
                {result.mode === 'LIVE_OPENAI' ? 'OpenAI Vision' : result.mode === 'LIVE_GEMINI' ? 'Gemini Vision' : 'Local Engine'}
              </span>
            </div>
            {onApplyDamage && (
              <Button size="sm" variant="secondary" onClick={() => onApplyDamage(result)}>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Auto-Fill Inspection Form
              </Button>
            )}
          </div>

          {/* Visual Before vs After Comparison with Exact Pixel-Aligned Damage Boxes */}
          {(Object.keys(result.afterPhotosByAngle || {}).length > 0 ||
            Object.keys(result.beforePhotosByAngle || {}).length > 0) && (
            <div className="space-y-4">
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
                  <div key={angle} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-900 text-white text-[10px] font-black uppercase tracking-wider">
                        {angle} View Comparison
                      </span>
                      <span className="text-[11px] font-extrabold text-rose-600">
                        {angleMarkers.length > 0
                          ? `${angleMarkers.length} Damaged Zone(s) Marked`
                          : 'Compared'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
                      <div className="rounded-lg overflow-hidden border border-emerald-200 bg-white">
                        <div className="px-3 py-1.5 text-[10px] font-extrabold uppercase bg-emerald-50 text-emerald-700 border-b border-emerald-100">
                          Before Accident (Policy Original)
                        </div>
                        {beforeUrl ? (
                          <div className="bg-slate-950 flex items-center justify-center">
                            <img src={beforeUrl} alt={`${angle} before`} className="w-full h-auto max-h-[360px] object-contain" />
                          </div>
                        ) : (
                          <div className="h-52 flex items-center justify-center text-xs text-slate-400">
                            No baseline photo for {angle}
                          </div>
                        )}
                      </div>

                      <div className="rounded-lg overflow-hidden border border-rose-300 bg-white">
                        <div className="px-3 py-1.5 text-[10px] font-extrabold uppercase bg-rose-50 text-rose-700 border-b border-rose-100">
                          After Accident (AI Marked Damage Zones)
                        </div>
                        {afterUrl ? (
                          <ExactMarkedPhoto
                            src={afterUrl}
                            alt={`${angle} after`}
                            markers={angleMarkers}
                            selectedIdx={
                              selectedKey?.startsWith(`${angle}-`)
                                ? Number(selectedKey.split('-')[1])
                                : null
                            }
                            onSelect={(idx) => setSelectedKey(`${angle}-${idx}`)}
                          />
                        ) : (
                          <div className="h-52 flex items-center justify-center text-xs text-slate-400">
                            No accident photo for {angle}
                          </div>
                        )}
                      </div>
                    </div>

                    {angleMarkers.length > 0 && (
                      <div className="rounded-lg bg-white border border-rose-200 divide-y divide-rose-100">
                        {angleMarkers.map((m, idx) => {
                          const severe = m.severity === 'SEVERE' || m.severity === 'TOTAL_LOSS';
                          const isSel = selectedKey === `${angle}-${idx}`;
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => setSelectedKey(`${angle}-${idx}`)}
                              className={`w-full flex items-center justify-between gap-3 px-3 py-2 text-left transition-colors cursor-pointer ${
                                isSel ? 'bg-rose-50' : 'hover:bg-slate-50'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <span
                                  className={`w-5 h-5 rounded-full text-[10px] font-black text-white flex items-center justify-center shrink-0 ${
                                    severe ? 'bg-rose-600' : 'bg-amber-600'
                                  }`}
                                >
                                  {idx + 1}
                                </span>
                                <span className="font-bold text-slate-900 truncate">{m.label}</span>
                                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                                  {m.severity}
                                </span>
                              </div>
                              {m.estimatedPartCostRs != null && (
                                <strong className="text-slate-900 shrink-0">{formatRs(m.estimatedPartCostRs)}</strong>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          <p className="text-slate-700"><strong>Detected Damaged Parts:</strong> {result.damagedParts}</p>
          <p className="text-slate-700"><strong>AI Findings:</strong> {result.findingsSummary}</p>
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
