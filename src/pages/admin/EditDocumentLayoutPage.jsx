import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowUp,
  Bold,
  Copy,
  Eye,
  Italic,
  Plus,
  RotateCcw,
  Save,
  Trash2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { documentLayoutApi } from '../../api';
import PageTitleBanner from '../../components/layout/PageTitleBanner';
import { Button, Spinner } from '../../components/common/UI';
import DocumentRenderer, { SAMPLE_CONTEXT, SAMPLE_TABLES } from '../../components/documents/DocumentRenderer';

const PLACEHOLDERS = [
  '{{companyName}}',
  '{{companyAddress}}',
  '{{companyHotline}}',
  '{{todayDate}}',
  '{{claimNumber}}',
  '{{claimStatus}}',
  '{{policyNumber}}',
  '{{policyholderName}}',
  '{{policyholderNic}}',
  '{{policyholderPhone}}',
  '{{vehicleRegNo}}',
  '{{vehicleMake}}',
  '{{vehicleModel}}',
  '{{coverType}}',
  '{{coverAmount}}',
  '{{excessAmount}}',
  '{{accidentDate}}',
  '{{district}}',
  '{{assessorName}}',
  '{{damageSeverity}}',
  '{{selectedGarageName}}',
  '{{selectedEstimateAmount}}',
  '{{finalBillAmount}}',
  '{{settlementAmount}}',
  '{{paidAmount}}',
  '{{paymentReference}}',
  '{{rejectionReason}}',
];

const BLOCK_TEMPLATES = {
  HEADING: () => ({
    id: `hdg-${Date.now()}`,
    type: 'HEADING',
    text: 'NEW SECTION HEADING',
    fontSize: 12,
    bold: true,
    italic: false,
    align: 'left',
    color: '#1d4ed8',
  }),
  PARAGRAPH: () => ({
    id: `par-${Date.now()}`,
    type: 'PARAGRAPH',
    text: 'Enter customizable text here. You can use placeholders like {{claimNumber}} and {{policyholderName}}.',
    fontSize: 11,
    bold: false,
    italic: false,
    align: 'left',
    color: '#1e293b',
  }),
  KEY_VALUE_GRID: () => ({
    id: `kv-${Date.now()}`,
    type: 'KEY_VALUE_GRID',
    columns: 2,
    labelFontSize: 9,
    labelBold: true,
    valueFontSize: 11,
    valueBold: false,
    rows: [
      { label: 'Field Label 1', value: '{{claimNumber}}' },
      { label: 'Field Label 2', value: '{{policyholderName}}' },
    ],
  }),
  TABLE: () => ({
    id: `tbl-${Date.now()}`,
    type: 'TABLE',
    text: 'DYNAMIC DATA TABLE',
    dataSource: 'ESTIMATE_ITEMS',
    fontSize: 11,
    bold: true,
    color: '#1d4ed8',
  }),
  SIGNATURES: () => ({
    id: `sig-${Date.now()}`,
    type: 'SIGNATURES',
    labelFontSize: 10,
    labelBold: true,
    signatures: [
      { role: 'Authorized Officer', subtext: '{{companyName}}' },
      { role: 'Policyholder Signature', subtext: '{{policyholderName}}' },
    ],
  }),
  DIVIDER: () => ({
    id: `div-${Date.now()}`,
    type: 'DIVIDER',
  }),
};

export default function EditDocumentLayoutPage() {
  const { code } = useParams();
  const [layout, setLayout] = useState(null);
  const [blocks, setBlocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [showMobilePreview, setShowMobilePreview] = useState(false);

  const loadLayout = () => {
    setLoading(true);
    documentLayoutApi
      .getByCode(code)
      .then((data) => {
        setLayout(data);
        try {
          setBlocks(JSON.parse(data.blocksJson || '[]'));
        } catch {
          setBlocks([]);
        }
      })
      .catch(() => toast.error('Failed to load document layout'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadLayout();
  }, [code]);

  const updateBlock = (index, patch) => {
    setBlocks((prev) => prev.map((b, i) => (i === index ? { ...b, ...patch } : b)));
  };

  const moveBlock = (index, dir) => {
    const target = index + dir;
    if (target < 0 || target >= blocks.length) return;
    setBlocks((prev) => {
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const deleteBlock = (index) => {
    setBlocks((prev) => prev.filter((_, i) => i !== index));
  };

  const addBlock = (type) => {
    const factory = BLOCK_TEMPLATES[type];
    if (!factory) return;
    setBlocks((prev) => [...prev, factory()]);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const updated = await documentLayoutApi.update(code, {
        name: layout.name,
        description: layout.description,
        stageLabel: layout.stageLabel,
        pageSize: layout.pageSize,
        accentColor: layout.accentColor,
        showLogo: layout.showLogo,
        showBorder: layout.showBorder,
        footerText: layout.footerText,
        blocksJson: JSON.stringify(blocks),
        isActive: layout.isActive,
      });
      setLayout(updated);
      toast.success('Document layout saved! All new prints will use this layout.');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to save layout');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (!window.confirm('Reset this layout back to the factory default design?')) return;
    setResetting(true);
    try {
      const data = await documentLayoutApi.reset(code);
      setLayout(data);
      setBlocks(JSON.parse(data.blocksJson || '[]'));
      toast.success('Layout reset to default');
    } catch {
      toast.error('Failed to reset layout');
    } finally {
      setResetting(false);
    }
  };

  const copyPlaceholder = (token) => {
    navigator.clipboard?.writeText(token);
    toast.success(`Copied ${token}`);
  };

  if (loading || !layout) return <Spinner text="Loading layout studio..." />;

  const liveLayout = { ...layout, blocksJson: blocks };

  return (
    <div className="space-y-4 w-full">
      <PageTitleBanner
        title={`Edit Layout: ${layout.name}`}
        subtitle={`${layout.layoutCode} • ${layout.stageLabel || layout.category} • Edit any text, font size, bold/italic style, alignment, or section`}
        backHref="/admin/document-layouts"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              className="xl:hidden"
              onClick={() => setShowMobilePreview((v) => !v)}
            >
              <Eye className="w-3.5 h-3.5" /> {showMobilePreview ? 'Editor' : 'Live Preview'}
            </Button>
            <Button variant="secondary" size="sm" onClick={handleReset} disabled={resetting}>
              <RotateCcw className="w-3.5 h-3.5" /> {resetting ? 'Resetting...' : 'Reset Default'}
            </Button>
            <Button variant="primary" size="sm" onClick={handleSave} disabled={saving}>
              <Save className="w-3.5 h-3.5" /> {saving ? 'Saving...' : 'Save Layout'}
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* LEFT: Block & Typography Studio */}
        <div className={`xl:col-span-6 space-y-4 ${showMobilePreview ? 'hidden xl:block' : 'block'}`}>
          {/* Document Page Settings */}
          <div className="bg-white rounded-lg border border-slate-200 shadow-xs p-4 space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Document Styling & Page Settings
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Layout Name</label>
                <input
                  type="text"
                  value={layout.name || ''}
                  onChange={(e) => setLayout({ ...layout, name: e.target.value })}
                  className="w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-xs focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Stage Label</label>
                <input
                  type="text"
                  value={layout.stageLabel || ''}
                  onChange={(e) => setLayout({ ...layout, stageLabel: e.target.value })}
                  className="w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-xs focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <span>Accent Color:</span>
                <input
                  type="color"
                  value={layout.accentColor || '#1d4ed8'}
                  onChange={(e) => setLayout({ ...layout, accentColor: e.target.value })}
                  className="w-7 h-7 rounded cursor-pointer border border-slate-300"
                />
              </label>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(layout.showLogo)}
                  onChange={(e) => setLayout({ ...layout, showLogo: e.target.checked })}
                  className="rounded border-slate-300"
                />
                Show Company Logo
              </label>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(layout.showBorder)}
                  onChange={(e) => setLayout({ ...layout, showBorder: e.target.checked })}
                  className="rounded border-slate-300"
                />
                Show Page Border
              </label>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Footer Text</label>
              <input
                type="text"
                value={layout.footerText || ''}
                onChange={(e) => setLayout({ ...layout, footerText: e.target.value })}
                className="w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-xs focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="Footer note with {{claimNumber}} or {{todayDate}}"
              />
            </div>
          </div>

          {/* Clickable Placeholder Chips */}
          <div className="bg-white rounded-lg border border-slate-200 shadow-xs p-3.5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                Dynamic Data Placeholders (Click to Copy)
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto custom-scrollbar">
              {PLACEHOLDERS.map((token) => (
                <button
                  key={token}
                  type="button"
                  onClick={() => copyPlaceholder(token)}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-blue-50 hover:bg-blue-100 text-blue-700 font-mono text-[10px] font-semibold cursor-pointer border border-blue-100"
                >
                  <Copy className="w-2.5 h-2.5" /> {token}
                </button>
              ))}
            </div>
          </div>

          {/* Editable Blocks */}
          <div className="space-y-3">
            {blocks.map((block, idx) => (
              <div
                key={block.id || idx}
                className="bg-white rounded-lg border border-slate-200 shadow-xs p-3.5 space-y-2.5"
              >
                {/* Block Header Bar */}
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                    {idx + 1}. {block.type.replaceAll('_', ' ')}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveBlock(idx, -1)}
                      disabled={idx === 0}
                      className="p-1 rounded hover:bg-slate-100 text-slate-500 disabled:opacity-30 cursor-pointer"
                      title="Move Up"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveBlock(idx, 1)}
                      disabled={idx === blocks.length - 1}
                      className="p-1 rounded hover:bg-slate-100 text-slate-500 disabled:opacity-30 cursor-pointer"
                      title="Move Down"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteBlock(idx)}
                      className="p-1 rounded hover:bg-rose-50 text-rose-500 cursor-pointer"
                      title="Remove Block"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Typography Controls for HEADER, HEADING, PARAGRAPH, TABLE */}
                {['HEADER', 'HEADING', 'PARAGRAPH', 'TABLE'].includes(block.type) && (
                  <div className="flex flex-wrap items-center gap-2 bg-slate-50 p-2 rounded-md border border-slate-200/70">
                    <label className="flex items-center gap-1 text-[11px] font-semibold text-slate-600">
                      <span>Size:</span>
                      <select
                        value={block.fontSize || 12}
                        onChange={(e) => updateBlock(idx, { fontSize: Number(e.target.value) })}
                        className="rounded border border-slate-300 bg-white px-1.5 py-0.5 text-xs font-bold"
                      >
                        {[9, 10, 11, 12, 13, 14, 16, 18, 20, 22, 24, 28].map((sz) => (
                          <option key={sz} value={sz}>
                            {sz}px
                          </option>
                        ))}
                      </select>
                    </label>

                    <button
                      type="button"
                      onClick={() => updateBlock(idx, { bold: !block.bold })}
                      className={`p-1.5 rounded border text-xs cursor-pointer ${
                        block.bold
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-100'
                      }`}
                      title="Toggle Bold"
                    >
                      <Bold className="w-3.5 h-3.5" />
                    </button>

                    {block.type !== 'TABLE' && (
                      <>
                        <button
                          type="button"
                          onClick={() => updateBlock(idx, { italic: !block.italic })}
                          className={`p-1.5 rounded border text-xs cursor-pointer ${
                            block.italic
                              ? 'bg-blue-600 text-white border-blue-600'
                              : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-100'
                          }`}
                          title="Toggle Italic"
                        >
                          <Italic className="w-3.5 h-3.5" />
                        </button>

                        <div className="flex items-center border border-slate-300 rounded overflow-hidden bg-white">
                          {[
                            { val: 'left', Icon: AlignLeft },
                            { val: 'center', Icon: AlignCenter },
                            { val: 'right', Icon: AlignRight },
                          ].map(({ val, Icon }) => (
                            <button
                              key={val}
                              type="button"
                              onClick={() => updateBlock(idx, { align: val })}
                              className={`p-1.5 cursor-pointer ${
                                (block.align || 'left') === val
                                  ? 'bg-blue-600 text-white'
                                  : 'text-slate-600 hover:bg-slate-100'
                              }`}
                              title={`Align ${val}`}
                            >
                              <Icon className="w-3.5 h-3.5" />
                            </button>
                          ))}
                        </div>
                      </>
                    )}

                    <label className="flex items-center gap-1 text-[11px] font-semibold text-slate-600 ml-auto">
                      <span>Color:</span>
                      <input
                        type="color"
                        value={block.color || '#0f172a'}
                        onChange={(e) => updateBlock(idx, { color: e.target.value })}
                        className="w-6 h-6 rounded cursor-pointer border border-slate-300"
                      />
                    </label>
                  </div>
                )}

                {/* Block-Specific Editable Inputs */}
                {block.type === 'HEADER' && (
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={block.text || ''}
                      onChange={(e) => updateBlock(idx, { text: e.target.value })}
                      className="w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-xs font-semibold"
                      placeholder="Main Document Title"
                    />
                    <input
                      type="text"
                      value={block.subtitle || ''}
                      onChange={(e) => updateBlock(idx, { subtitle: e.target.value })}
                      className="w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-xs"
                      placeholder="Subtitle / Company Address / Hotline"
                    />
                  </div>
                )}

                {block.type === 'HEADING' && (
                  <input
                    type="text"
                    value={block.text || ''}
                    onChange={(e) => updateBlock(idx, { text: e.target.value })}
                    className="w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-xs font-semibold"
                    placeholder="Section heading text"
                  />
                )}

                {block.type === 'PARAGRAPH' && (
                  <textarea
                    rows={3}
                    value={block.text || ''}
                    onChange={(e) => updateBlock(idx, { text: e.target.value })}
                    className="w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-xs leading-relaxed"
                    placeholder="Paragraph content (supports {{placeholders}})"
                  />
                )}

                {block.type === 'TABLE' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={block.text || ''}
                      onChange={(e) => updateBlock(idx, { text: e.target.value })}
                      className="rounded-md border border-slate-300 px-2.5 py-1.5 text-xs font-semibold"
                      placeholder="Table Section Title"
                    />
                    <select
                      value={block.dataSource || 'ESTIMATE_ITEMS'}
                      onChange={(e) => updateBlock(idx, { dataSource: e.target.value })}
                      className="rounded-md border border-slate-300 px-2.5 py-1.5 text-xs font-semibold bg-white"
                    >
                      <option value="ESTIMATE_ITEMS">Garage Estimate Items Table</option>
                      <option value="ASSESSOR_PHOTOS">Assessor Inspection Photos Grid</option>
                      <option value="DOCUMENTS">Uploaded Documents Table</option>
                      <option value="AUDIT_LOGS">Immutable Audit Log Table</option>
                    </select>
                  </div>
                )}

                {block.type === 'KEY_VALUE_GRID' && (
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center gap-3 bg-slate-50 p-2 rounded-md border border-slate-200/70 text-[11px]">
                      <label className="flex items-center gap-1 font-semibold text-slate-600">
                        Cols:
                        <select
                          value={block.columns || 2}
                          onChange={(e) => updateBlock(idx, { columns: Number(e.target.value) })}
                          className="rounded border border-slate-300 bg-white px-1.5 py-0.5 text-xs"
                        >
                          <option value={2}>2</option>
                          <option value={3}>3</option>
                        </select>
                      </label>
                      <label className="flex items-center gap-1 font-semibold text-slate-600">
                        Label:
                        <select
                          value={block.labelFontSize || 9}
                          onChange={(e) => updateBlock(idx, { labelFontSize: Number(e.target.value) })}
                          className="rounded border border-slate-300 bg-white px-1 py-0.5 text-xs"
                        >
                          {[8, 9, 10, 11, 12].map((s) => (
                            <option key={s} value={s}>{s}px</option>
                          ))}
                        </select>
                      </label>
                      <button
                        type="button"
                        onClick={() => updateBlock(idx, { labelBold: !block.labelBold })}
                        className={`px-1.5 py-0.5 rounded border font-bold cursor-pointer ${
                          block.labelBold !== false ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-600 border-slate-300'
                        }`}
                      >
                        B
                      </button>
                      <label className="flex items-center gap-1 font-semibold text-slate-600">
                        Value:
                        <select
                          value={block.valueFontSize || 11}
                          onChange={(e) => updateBlock(idx, { valueFontSize: Number(e.target.value) })}
                          className="rounded border border-slate-300 bg-white px-1 py-0.5 text-xs"
                        >
                          {[9, 10, 11, 12, 13, 14].map((s) => (
                            <option key={s} value={s}>{s}px</option>
                          ))}
                        </select>
                      </label>
                      <button
                        type="button"
                        onClick={() => updateBlock(idx, { valueBold: !block.valueBold })}
                        className={`px-1.5 py-0.5 rounded border font-bold cursor-pointer ${
                          block.valueBold ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-600 border-slate-300'
                        }`}
                      >
                        B
                      </button>
                    </div>

                    <div className="space-y-1.5">
                      {(block.rows || []).map((row, rIdx) => (
                        <div key={rIdx} className="grid grid-cols-12 gap-1.5 items-center">
                          <input
                            type="text"
                            value={row.label}
                            onChange={(e) => {
                              const nextRows = block.rows.map((r, i) => (i === rIdx ? { ...r, label: e.target.value } : r));
                              updateBlock(idx, { rows: nextRows });
                            }}
                            className="col-span-5 rounded border border-slate-300 px-2 py-1 text-xs"
                            placeholder="Label"
                          />
                          <input
                            type="text"
                            value={row.value}
                            onChange={(e) => {
                              const nextRows = block.rows.map((r, i) => (i === rIdx ? { ...r, value: e.target.value } : r));
                              updateBlock(idx, { rows: nextRows });
                            }}
                            className="col-span-6 rounded border border-slate-300 px-2 py-1 text-xs font-mono"
                            placeholder="{{placeholder}} or text"
                          />
                          <button
                            type="button"
                            onClick={() => updateBlock(idx, { rows: block.rows.filter((_, i) => i !== rIdx) })}
                            className="col-span-1 p-1 text-rose-500 hover:bg-rose-50 rounded flex justify-center cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() =>
                          updateBlock(idx, { rows: [...(block.rows || []), { label: 'New Field', value: '' }] })
                        }
                        className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-800 pt-1 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Field Row
                      </button>
                    </div>
                  </div>
                )}

                {block.type === 'SIGNATURES' && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-3 bg-slate-50 p-2 rounded-md border border-slate-200/70 text-[11px]">
                      <label className="flex items-center gap-1 font-semibold text-slate-600">
                        Font Size:
                        <select
                          value={block.labelFontSize || 10}
                          onChange={(e) => updateBlock(idx, { labelFontSize: Number(e.target.value) })}
                          className="rounded border border-slate-300 bg-white px-1 py-0.5 text-xs"
                        >
                          {[9, 10, 11, 12, 13].map((s) => (
                            <option key={s} value={s}>{s}px</option>
                          ))}
                        </select>
                      </label>
                      <button
                        type="button"
                        onClick={() => updateBlock(idx, { labelBold: !block.labelBold })}
                        className={`px-1.5 py-0.5 rounded border font-bold cursor-pointer ${
                          block.labelBold !== false ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-600 border-slate-300'
                        }`}
                      >
                        B
                      </button>
                    </div>
                    {(block.signatures || []).map((sig, sIdx) => (
                      <div key={sIdx} className="grid grid-cols-12 gap-1.5 items-center">
                        <input
                          type="text"
                          value={sig.role}
                          onChange={(e) => {
                            const next = block.signatures.map((s, i) => (i === sIdx ? { ...s, role: e.target.value } : s));
                            updateBlock(idx, { signatures: next });
                          }}
                          className="col-span-5 rounded border border-slate-300 px-2 py-1 text-xs"
                          placeholder="Signatory Title"
                        />
                        <input
                          type="text"
                          value={sig.subtext || ''}
                          onChange={(e) => {
                            const next = block.signatures.map((s, i) => (i === sIdx ? { ...s, subtext: e.target.value } : s));
                            updateBlock(idx, { signatures: next });
                          }}
                          className="col-span-6 rounded border border-slate-300 px-2 py-1 text-xs"
                          placeholder="Subtext / {{placeholder}}"
                        />
                        <button
                          type="button"
                          onClick={() => updateBlock(idx, { signatures: block.signatures.filter((_, i) => i !== sIdx) })}
                          className="col-span-1 p-1 text-rose-500 hover:bg-rose-50 rounded flex justify-center cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                    {(block.signatures || []).length < 3 && (
                      <button
                        type="button"
                        onClick={() =>
                          updateBlock(idx, {
                            signatures: [...(block.signatures || []), { role: 'Signatory', subtext: '' }],
                          })
                        }
                        className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-800 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Signature Column
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Add Block Toolbar */}
          <div className="bg-white rounded-lg border border-dashed border-slate-300 p-3.5">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-2">
              + Add New Section Block
            </p>
            <div className="flex flex-wrap gap-2">
              {[
                { type: 'HEADING', label: '+ Heading' },
                { type: 'PARAGRAPH', label: '+ Paragraph' },
                { type: 'KEY_VALUE_GRID', label: '+ Info Grid' },
                { type: 'TABLE', label: '+ Data Table' },
                { type: 'SIGNATURES', label: '+ Signatures' },
                { type: 'DIVIDER', label: '+ Divider' },
              ].map((item) => (
                <button
                  key={item.type}
                  type="button"
                  onClick={() => addBlock(item.type)}
                  className="px-2.5 py-1.5 rounded-md bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-xs font-bold text-slate-700 transition-colors cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT: Sticky Live A4 Preview */}
        <div className={`xl:col-span-6 xl:sticky xl:top-20 ${showMobilePreview ? 'block' : 'hidden xl:block'}`}>
          <div className="bg-slate-200/70 rounded-lg border border-slate-300/80 p-3 sm:p-4">
            <div className="flex items-center justify-between mb-2.5 px-1">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
                Live A4 Document Preview (Sample Data)
              </span>
              <span className="text-[11px] font-semibold text-slate-500">Updates in real time</span>
            </div>
            <div className="shadow-lg rounded-md overflow-hidden bg-white max-h-[80vh] overflow-y-auto custom-scrollbar">
              <DocumentRenderer layout={liveLayout} context={SAMPLE_CONTEXT} tables={SAMPLE_TABLES} compact />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
