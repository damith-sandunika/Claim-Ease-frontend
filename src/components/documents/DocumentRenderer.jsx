import claimEaseLogo from '../../assets/claimease-logo.png';
import { formatRs as formatCurrency } from '../../utils/formatCurrency';
import { formatDate, formatDateTime } from '../../utils/formatDate';

export const SAMPLE_CONTEXT = {
  companyName: 'ClaimEase Insurance (Pvt) Ltd',
  companyAddress: 'No. 42, Galle Road, Colombo 03, Sri Lanka',
  companyHotline: '+94 11 234 5678',
  todayDate: formatDate(new Date()),
  policyNumber: 'POL-2026-100001',
  policyStatus: 'ACTIVE',
  policyStartDate: '2026-01-01',
  policyEndDate: '2026-12-31',
  policyholderName: 'Kamal Perera',
  policyholderNic: '199012345678',
  policyholderPhone: '+94771234567',
  policyholderEmail: 'kamal.perera@example.lk',
  policyholderAddress: 'No. 18, Flower Road, Colombo 07',
  vehicleRegNo: 'WP CAB-4582',
  vehicleType: 'CAR',
  vehicleMake: 'Toyota',
  vehicleModel: 'Axio',
  vehicleYear: '2019',
  chassisNumber: 'NKE165-7012345',
  engineNumber: '1NZ-FE-882104',
  vehicleColor: 'Pearl White',
  fuelType: 'Hybrid',
  engineCapacityCc: '1500',
  coverType: 'COMPREHENSIVE',
  coverAmount: 'Rs. 6,500,000.00',
  excessAmount: 'Rs. 25,000.00',
  annualPremium: 'Rs. 92,500.00',
  noClaimBonusPercent: '20',
  specialConditions: 'Standard Sri Lanka Motor Traffic Act endorsement. Windscreen cover up to Rs. 150,000.00.',
  claimNumber: 'CLM-2026-10001',
  claimStatus: 'APPROVED',
  accidentDate: '2026-12-10 14:30',
  district: 'Colombo',
  locationAddress: 'Town Hall Junction, Colombo 07',
  policeReportNo: 'PR-CMB-2026-112',
  accidentDescription: 'Rear-end collision at traffic light causing rear bumper, boot lid, and tail light assembly damage.',
  policyCheckStatus: 'PASSED (Valid Cover)',
  suspiciousStatus: 'CLEAR',
  rejectionReason: 'Policy was not active on the reported date of accident.',
  assessorName: 'Ruwan Bandara',
  assessorPhone: '+94774455667',
  assessorSubmittedAt: '2026-12-11 10:15',
  assessorGps: '6.91470, 79.86310',
  damageSeverity: 'MODERATE',
  assessorEstimatedCost: 'Rs. 185,000.00',
  damageDescription: 'Rear bumper shell cracked beyond repair, left tail lamp shattered, minor dent on boot lid panel.',
  assessorRecommendations: 'Approve replacement of genuine rear bumper & tail lamp; tinker & repaint boot lid.',
  selectedGarageName: 'AutoCare Lanka Motors (Pvt) Ltd',
  selectedGarageAddress: 'No. 210, High Level Road, Nugegoda',
  selectedGaragePhone: '+94112855400',
  selectedEstimateAmount: 'Rs. 178,500.00',
  selectedEstimateDays: '5',
  finalBillAmount: 'Rs. 178,500.00',
  settlementAmount: 'Rs. 153,500.00',
  paidAmount: 'Rs. 153,500.00',
  paymentReference: 'TXN-CE-2026-88412',
  paymentMethod: 'BANK_TRANSFER',
  paymentStatus: 'COMPLETED',
  paidAt: '2026-12-18 16:00',
};

export const SAMPLE_TABLES = {
  ESTIMATE_ITEMS: [
    { category: 'PART', description: 'Genuine Rear Bumper Assembly', quantity: 1, unitPrice: 95000, lineTotal: 95000 },
    { category: 'PART', description: 'Left Tail Lamp Unit (OEM)', quantity: 1, unitPrice: 42500, lineTotal: 42500 },
    { category: 'LABOUR', description: 'Tinkering & Boot Lid Alignment', quantity: 1, unitPrice: 18000, lineTotal: 18000 },
    { category: 'PAINT', description: '2K Pearl White Spray Painting & Polish', quantity: 1, unitPrice: 23000, lineTotal: 23000 },
  ],
  DOCUMENTS: [
    { documentCategory: 'ACCIDENT_PHOTO', fileName: 'rear_damage_01.jpg', uploadedByName: 'Kamal Perera', uploadedAt: '2026-12-10' },
    { documentCategory: 'POLICE_REPORT', fileName: 'police_entry_112.pdf', uploadedByName: 'Kamal Perera', uploadedAt: '2026-12-10' },
    { documentCategory: 'ASSESSOR_PHOTO', fileName: 'site_inspection_01.jpg', uploadedByName: 'Ruwan Bandara', uploadedAt: '2026-12-11' },
  ],
  AUDIT_LOGS: [
    { createdAt: '2026-12-10 15:00', action: 'CREATED', actorName: 'Kamal Perera', reason: 'Accident reported via Policyholder portal' },
    { createdAt: '2026-12-11 10:15', action: 'ASSESSED', actorName: 'Ruwan Bandara', reason: 'Site inspection report & photos uploaded' },
    { createdAt: '2026-12-14 11:30', action: 'APPROVED', actorName: 'Nimal Silva', reason: 'Approved lowest fair garage estimate' },
  ],
  ASSESSOR_PHOTOS: [],
};

export function buildDocumentContext({ claim, policy, branding = {}, auditLogs = [] }) {
  const p = claim?.policy || policy || {};
  const holder = claim?.policyholder || p?.policyholder || {};
  const assessor = claim?.assignedAssessor || {};
  const report = claim?.assessorReport || {};
  const estimates = claim?.estimates || [];
  const selectedEst = estimates.find((e) => e.id === claim?.selectedEstimateId) || estimates[0] || null;
  const finalBill = claim?.finalBill || null;
  const payment = claim?.payment || null;

  const base = {
    companyName: branding.company_name || 'ClaimEase Insurance (Pvt) Ltd',
    companyAddress: branding.company_address || 'Colombo, Sri Lanka',
    companyHotline: branding.company_hotline || '+94 11 234 5678',
    todayDate: formatDate(new Date()),

    policyNumber: p.policyNumber || '—',
    policyStatus: p.status || 'ACTIVE',
    policyStartDate: p.startDate ? formatDate(p.startDate) : '—',
    policyEndDate: p.endDate ? formatDate(p.endDate) : '—',
    policyholderName: holder.fullName || p.holderName || '—',
    policyholderNic: holder.nicNumber || p.holderNic || '—',
    policyholderPhone: holder.phone || p.holderPhone || '—',
    policyholderEmail: holder.email || p.holderEmail || '—',
    policyholderAddress: holder.address || p.holderAddress || '—',

    vehicleRegNo: p.vehicleRegNo || '—',
    vehicleType: p.vehicleType || '—',
    vehicleMake: p.vehicleMake || '—',
    vehicleModel: p.vehicleModel || '—',
    vehicleYear: p.vehicleYear ? String(p.vehicleYear) : '—',
    chassisNumber: p.chassisNumber || '—',
    engineNumber: p.engineNumber || '—',
    vehicleColor: p.vehicleColor || '—',
    fuelType: p.fuelType || '—',
    engineCapacityCc: p.engineCapacityCc ? String(p.engineCapacityCc) : '—',
    coverType: p.coverType || '—',
    coverAmount: p.coverAmount != null ? formatCurrency(p.coverAmount) : '—',
    excessAmount: p.excessAmount != null ? formatCurrency(p.excessAmount) : 'Rs. 0.00',
    annualPremium: p.annualPremium != null ? formatCurrency(p.annualPremium) : '—',
    noClaimBonusPercent: p.noClaimBonusPercent != null ? String(p.noClaimBonusPercent) : '0',
    specialConditions: p.specialConditions || 'Standard Sri Lanka Motor Insurance Policy conditions apply.',

    claimNumber: claim?.claimNumber || '—',
    claimStatus: claim?.status ? claim.status.replaceAll('_', ' ') : '—',
    accidentDate: claim?.accidentDate ? formatDateTime(claim.accidentDate) : '—',
    district: claim?.district || '—',
    locationAddress: claim?.locationAddress || '—',
    policeReportNo: claim?.policeReportNo || 'Not Provided',
    accidentDescription: claim?.description || '—',
    policyCheckStatus: claim?.policyCheckPassed ? 'PASSED (Valid Cover)' : 'FAILED / REVIEW REQUIRED',
    suspiciousStatus: claim?.suspiciousStatus || 'CLEAR',
    rejectionReason: claim?.rejectionReason || 'No rejection reason recorded.',

    assessorName: assessor.fullName || 'Not Assigned',
    assessorPhone: assessor.phone || '—',
    assessorSubmittedAt: report.siteVisitTime ? formatDateTime(report.siteVisitTime) : report.submittedAt ? formatDateTime(report.submittedAt) : 'Pending',
    assessorGps: report.siteLat && report.siteLng ? `${Number(report.siteLat).toFixed(5)}, ${Number(report.siteLng).toFixed(5)}` : '—',
    damageSeverity: report.damageSeverity || 'Pending',
    assessorEstimatedCost: report.estimatedRepairCost != null ? formatCurrency(report.estimatedRepairCost) : '—',
    damageDescription: report.damageDescription || 'Assessor report not yet submitted.',
    assessorRecommendations: report.recommendation ? `${report.recommendation.replaceAll('_', ' ')}${report.notes ? ` — ${report.notes}` : ''}` : report.recommendations || 'None',

    selectedGarageName: selectedEst?.garageName || finalBill?.garageName || 'Pending Selection',
    selectedGarageAddress: selectedEst?.garageAddress || selectedEst?.garageDistrict || 'Approved Repair Network',
    selectedGaragePhone: selectedEst?.garagePhone || '—',
    selectedEstimateAmount: selectedEst?.totalAmount != null ? formatCurrency(selectedEst.totalAmount) : claim?.approvedAmount != null ? formatCurrency(claim.approvedAmount) : '—',
    selectedEstimateDays: selectedEst?.estimatedDays != null ? String(selectedEst.estimatedDays) : '—',

    finalBillAmount: finalBill?.finalAmount != null ? formatCurrency(finalBill.finalAmount) : 'Pending',
    settlementAmount:
      payment?.amount != null
        ? formatCurrency(payment.amount)
        : finalBill?.finalAmount != null
        ? formatCurrency(finalBill.finalAmount)
        : claim?.approvedAmount != null
        ? formatCurrency(claim.approvedAmount)
        : selectedEst?.totalAmount != null
        ? formatCurrency(selectedEst.totalAmount)
        : '—',
    paidAmount: payment?.amount != null ? formatCurrency(payment.amount) : 'Pending',
    paymentReference: payment?.referenceNumber || payment?.paymentReference || 'Pending',
    paymentMethod: payment?.paymentMethod ? payment.paymentMethod.replaceAll('_', ' ') : 'Pending',
    paymentStatus: payment?.status || (payment ? 'COMPLETED' : 'PENDING'),
    paidAt: payment?.paidAt ? formatDateTime(payment.paidAt) : 'Pending',
  };

  const rawAudit = (claim?.auditTrail && claim.auditTrail.length > 0 ? claim.auditTrail : auditLogs) || [];
  const normalizedAudit = rawAudit.map((a) => ({
    createdAt: a.createdAt,
    action: a.action,
    actorName: a.performedByName || a.actorName || 'System',
    reason: a.reason || a.newValue || '—',
  }));

  const tables = {
    ESTIMATE_ITEMS: selectedEst?.lineItems || [],
    DOCUMENTS: claim?.documents || [],
    ASSESSOR_PHOTOS: (claim?.documents || []).filter((d) => d.documentCategory === 'ASSESSOR_PHOTO'),
    AUDIT_LOGS: normalizedAudit,
  };

  return { context: base, tables };
}

export function resolvePlaceholders(text, context) {
  if (!text) return '';
  return String(text).replace(/\{\{(\w+)\}\}/g, (_, key) =>
    context[key] !== undefined && context[key] !== null ? String(context[key]) : `{{${key}}}`
  );
}

export default function DocumentRenderer({ layout, context = SAMPLE_CONTEXT, tables = SAMPLE_TABLES, compact = false }) {
  let blocks = [];
  try {
    blocks = typeof layout.blocksJson === 'string' ? JSON.parse(layout.blocksJson) : layout.blocksJson || [];
  } catch {
    blocks = [];
  }

  const accent = layout.accentColor || '#1d4ed8';

  return (
    <div
      className={`bg-white text-slate-900 mx-auto ${
        compact ? 'p-6 text-xs' : 'p-8 sm:p-10 print:p-6'
      } ${layout.showBorder ? 'border-2 border-slate-200 print:border-slate-300' : ''}`}
      style={{ maxWidth: '820px', fontFamily: "'Figtree', system-ui, sans-serif" }}
    >
      {/* Top accent bar */}
      <div className="h-1.5 w-full rounded-full mb-5" style={{ backgroundColor: accent }} />

      <div className="space-y-4">
        {blocks.map((block) => {
          if (block.type === 'HEADER') {
            const refValue =
              context.claimNumber && context.claimNumber !== '—'
                ? context.claimNumber
                : context.policyNumber && context.policyNumber !== '—'
                ? context.policyNumber
                : null;
            const refLabel =
              context.claimNumber && context.claimNumber !== '—' ? 'CLAIM REF' : 'POLICY REF';

            return (
              <div
                key={block.id}
                className="rounded-lg border border-slate-200/90 bg-slate-50/70 px-5 py-4 mb-2"
                style={{ borderLeftWidth: '4px', borderLeftColor: accent }}
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5 min-w-0 flex-1">
                    {layout.showLogo && (
                      <div className="w-14 h-14 rounded-lg bg-white border border-slate-200 p-1.5 flex items-center justify-center shrink-0 shadow-2xs">
                        <img src={claimEaseLogo} alt="Logo" className="w-full h-full object-contain" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1" style={{ textAlign: block.align || 'left' }}>
                      <p
                        className="text-[10px] font-extrabold uppercase tracking-widest mb-0.5"
                        style={{ color: accent }}
                      >
                        {resolvePlaceholders('{{companyName}}', context)}
                      </p>
                      <h1
                        className="tracking-tight"
                        style={{
                          fontSize: `${block.fontSize || 18}px`,
                          fontWeight: block.bold !== false ? 800 : 400,
                          fontStyle: block.italic ? 'italic' : 'normal',
                          color: block.color || '#0f172a',
                          lineHeight: 1.2,
                        }}
                      >
                        {resolvePlaceholders(block.text, context)}
                      </h1>
                      {block.subtitle && (
                        <p
                          className="mt-1 text-slate-500 leading-snug"
                          style={{ fontSize: `${Math.max((block.fontSize || 18) - 8, 9)}px` }}
                        >
                          {resolvePlaceholders(block.subtitle, context)}
                        </p>
                      )}
                    </div>
                  </div>

                  {refValue && (
                    <div className="text-right shrink-0 pl-3 border-l border-slate-200/90 hidden sm:block">
                      <span className="block text-[9px] font-extrabold uppercase tracking-widest text-slate-400">
                        {refLabel}
                      </span>
                      <span className="block text-xs font-black font-mono text-slate-900 mt-0.5">
                        {refValue}
                      </span>
                      <span className="block text-[10px] text-slate-500 mt-1">
                        {context.todayDate}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          }

          if (block.type === 'DIVIDER') {
            return <hr key={block.id} className="border-t-2 my-2" style={{ borderColor: `${accent}33` }} />;
          }

          if (block.type === 'HEADING') {
            return (
              <h2
                key={block.id}
                className="pt-2 pb-1 border-b border-slate-200 tracking-wide"
                style={{
                  fontSize: `${block.fontSize || 12}px`,
                  fontWeight: block.bold !== false ? 700 : 400,
                  fontStyle: block.italic ? 'italic' : 'normal',
                  textAlign: block.align || 'left',
                  color: block.color || accent,
                }}
              >
                {resolvePlaceholders(block.text, context)}
              </h2>
            );
          }

          if (block.type === 'PARAGRAPH') {
            return (
              <p
                key={block.id}
                className="leading-relaxed whitespace-pre-line"
                style={{
                  fontSize: `${block.fontSize || 11}px`,
                  fontWeight: block.bold ? 700 : 400,
                  fontStyle: block.italic ? 'italic' : 'normal',
                  textAlign: block.align || 'left',
                  color: block.color || '#1e293b',
                }}
              >
                {resolvePlaceholders(block.text, context)}
              </p>
            );
          }

          if (block.type === 'KEY_VALUE_GRID') {
            const cols = block.columns === 3 ? 'grid-cols-3' : 'grid-cols-2';
            return (
              <div key={block.id} className={`grid ${cols} gap-2.5`}>
                {(block.rows || []).map((row, idx) => (
                  <div key={idx} className="bg-slate-50/80 border border-slate-200/80 rounded-md px-3 py-2">
                    <div
                      className="uppercase tracking-wider text-slate-500"
                      style={{
                        fontSize: `${block.labelFontSize || 9}px`,
                        fontWeight: block.labelBold !== false ? 700 : 400,
                      }}
                    >
                      {resolvePlaceholders(row.label, context)}
                    </div>
                    <div
                      className="text-slate-900 mt-0.5 break-words"
                      style={{
                        fontSize: `${block.valueFontSize || 11}px`,
                        fontWeight: block.valueBold ? 700 : 500,
                      }}
                    >
                      {resolvePlaceholders(row.value, context)}
                    </div>
                  </div>
                ))}
              </div>
            );
          }

          if (block.type === 'TABLE') {
            const ds = block.dataSource || 'ESTIMATE_ITEMS';
            const items = tables[ds] || [];
            return (
              <div key={block.id} className="space-y-2 pt-1">
                {block.text && (
                  <h3
                    style={{
                      fontSize: `${block.fontSize || 11}px`,
                      fontWeight: block.bold !== false ? 700 : 400,
                      color: block.color || accent,
                    }}
                  >
                    {resolvePlaceholders(block.text, context)}
                  </h3>
                )}

                {ds === 'ESTIMATE_ITEMS' && (
                  <table className="w-full border-collapse text-xs border border-slate-200">
                    <thead>
                      <tr className="bg-slate-100 text-slate-700">
                        <th className="border border-slate-200 px-2.5 py-1.5 text-left">Category</th>
                        <th className="border border-slate-200 px-2.5 py-1.5 text-left">Description</th>
                        <th className="border border-slate-200 px-2.5 py-1.5 text-center">Qty</th>
                        <th className="border border-slate-200 px-2.5 py-1.5 text-right">Unit Price</th>
                        <th className="border border-slate-200 px-2.5 py-1.5 text-right">Line Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {items.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="border border-slate-200 px-3 py-3 text-center text-slate-400">
                            No itemized estimate entries recorded yet.
                          </td>
                        </tr>
                      ) : (
                        items.map((it, i) => (
                          <tr key={i}>
                            <td className="border border-slate-200 px-2.5 py-1.5 font-semibold">{it.category}</td>
                            <td className="border border-slate-200 px-2.5 py-1.5">{it.description}</td>
                            <td className="border border-slate-200 px-2.5 py-1.5 text-center">{it.quantity}</td>
                            <td className="border border-slate-200 px-2.5 py-1.5 text-right">{formatCurrency(it.unitPrice)}</td>
                            <td className="border border-slate-200 px-2.5 py-1.5 text-right font-semibold">{formatCurrency(it.lineTotal)}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                )}

                {ds === 'DOCUMENTS' && (
                  <table className="w-full border-collapse text-xs border border-slate-200">
                    <thead>
                      <tr className="bg-slate-100 text-slate-700">
                        <th className="border border-slate-200 px-2.5 py-1.5 text-left">Category</th>
                        <th className="border border-slate-200 px-2.5 py-1.5 text-left">File Name</th>
                        <th className="border border-slate-200 px-2.5 py-1.5 text-left">Uploaded By</th>
                        <th className="border border-slate-200 px-2.5 py-1.5 text-left">Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {items.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="border border-slate-200 px-3 py-3 text-center text-slate-400">
                            No documents uploaded yet.
                          </td>
                        </tr>
                      ) : (
                        items.map((d, i) => (
                          <tr key={i}>
                            <td className="border border-slate-200 px-2.5 py-1.5 font-semibold">{d.documentCategory}</td>
                            <td className="border border-slate-200 px-2.5 py-1.5">{d.fileName}</td>
                            <td className="border border-slate-200 px-2.5 py-1.5">{d.uploadedByName || '—'}</td>
                            <td className="border border-slate-200 px-2.5 py-1.5">{formatDate(d.uploadedAt)}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                )}

                {ds === 'AUDIT_LOGS' && (
                  <table className="w-full border-collapse text-xs border border-slate-200">
                    <thead>
                      <tr className="bg-slate-100 text-slate-700">
                        <th className="border border-slate-200 px-2.5 py-1.5 text-left">Timestamp</th>
                        <th className="border border-slate-200 px-2.5 py-1.5 text-left">Action</th>
                        <th className="border border-slate-200 px-2.5 py-1.5 text-left">Actor</th>
                        <th className="border border-slate-200 px-2.5 py-1.5 text-left">Details / Reason</th>
                      </tr>
                    </thead>
                    <tbody>
                      {items.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="border border-slate-200 px-3 py-3 text-center text-slate-400">
                            No audit entries recorded for this claim.
                          </td>
                        </tr>
                      ) : (
                        items.map((a, i) => (
                          <tr key={i}>
                            <td className="border border-slate-200 px-2.5 py-1.5 whitespace-nowrap">{formatDateTime(a.createdAt)}</td>
                            <td className="border border-slate-200 px-2.5 py-1.5 font-semibold">{a.action}</td>
                            <td className="border border-slate-200 px-2.5 py-1.5">{a.actorName || 'System'}</td>
                            <td className="border border-slate-200 px-2.5 py-1.5">{a.reason || a.newValue || '—'}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                )}

                {ds === 'ASSESSOR_PHOTOS' && (
                  items.length === 0 ? (
                    <div className="border border-dashed border-slate-300 rounded-md p-4 text-center text-xs text-slate-400">
                      On-site assessor inspection photographs appear here automatically when uploaded.
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-3">
                      {items.map((photo, i) => (
                        <div key={i} className="border border-slate-200 rounded-md overflow-hidden">
                          <img src={photo.fileUrl} alt={photo.fileName} className="w-full h-36 object-cover" />
                          <div className="px-2 py-1 bg-slate-50 text-[10px] text-slate-600 truncate">{photo.fileName}</div>
                        </div>
                      ))}
                    </div>
                  )
                )}
              </div>
            );
          }

          if (block.type === 'SIGNATURES') {
            const sigs = block.signatures || [];
            return (
              <div
                key={block.id}
                className={`grid gap-6 pt-8 ${sigs.length === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}
              >
                {sigs.map((sig, i) => (
                  <div key={i} className="text-center">
                    <div className="border-b border-slate-400 h-10 mb-1.5" />
                    <div
                      className="text-slate-800"
                      style={{
                        fontSize: `${block.labelFontSize || 10}px`,
                        fontWeight: block.labelBold !== false ? 700 : 400,
                      }}
                    >
                      {resolvePlaceholders(sig.role, context)}
                    </div>
                    {sig.subtext && (
                      <div className="text-[10px] text-slate-500 mt-0.5">
                        {resolvePlaceholders(sig.subtext, context)}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            );
          }

          return null;
        })}
      </div>

      {/* Footer */}
      {layout.footerText && (
        <div className="mt-8 pt-3 border-t border-slate-200 text-center text-[10px] text-slate-400">
          {resolvePlaceholders(layout.footerText, context)}
        </div>
      )}
    </div>
  );
}
