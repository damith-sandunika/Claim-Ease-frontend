import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Pencil, Printer, Shield, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import { documentLayoutApi } from '../../api';
import PageTitleBanner from '../../components/layout/PageTitleBanner';
import { Button, Spinner } from '../../components/common/UI';
import { formatDateTime } from '../../utils/formatDate';

export default function DocumentLayoutsPage() {
  const [layouts, setLayouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');

  useEffect(() => {
    documentLayoutApi
      .list()
      .then(setLayouts)
      .catch(() => toast.error('Failed to load document layouts'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner text="Loading document layouts..." />;

  const filtered = filter === 'ALL' ? layouts : layouts.filter((l) => l.category === filter);

  return (
    <div className="space-y-5 w-full">
      <PageTitleBanner
        title="Printable Document Layouts"
        subtitle="Customize every printable PDF document across all policy and claim stages — text, font sizes, bold/italic styling, colors, and sections."
        actions={
          <div className="flex items-center gap-1.5 bg-white/80 p-1 rounded-lg border border-slate-200">
            {['ALL', 'POLICY', 'CLAIM'].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer ${
                  filter === tab
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {tab === 'ALL' ? `All (${layouts.length})` : tab === 'POLICY' ? 'Policy Docs' : 'Claim Docs'}
              </button>
            ))}
          </div>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((layout) => {
          let blockCount = 0;
          try {
            blockCount = JSON.parse(layout.blocksJson || '[]').length;
          } catch {
            blockCount = 0;
          }

          return (
            <div
              key={layout.layoutCode}
              className="bg-white rounded-lg border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col overflow-hidden"
            >
              {/* Top color ribbon matching layout accent */}
              <div className="h-1.5 w-full" style={{ backgroundColor: layout.accentColor || '#1d4ed8' }} />

              <div className="p-4 flex-1 flex flex-col gap-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 text-white"
                      style={{ backgroundColor: layout.accentColor || '#1d4ed8' }}
                    >
                      {layout.category === 'POLICY' ? <Shield className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-slate-900 truncate">{layout.name}</h3>
                      <p className="text-[11px] font-mono text-slate-400 truncate">{layout.layoutCode}</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 shrink-0">
                    {layout.category}
                  </span>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed flex-1">
                  {layout.description || 'Customizable printable A4 document template.'}
                </p>

                <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 pt-2 border-t border-slate-100">
                  <span className="inline-flex items-center gap-1 bg-blue-50 text-blue-700 font-semibold px-2 py-0.5 rounded-md">
                    <Sparkles className="w-3 h-3" /> {layout.stageLabel || 'General'}
                  </span>
                  <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md font-medium">
                    {blockCount} Blocks
                  </span>
                  <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md font-medium">
                    {layout.pageSize || 'A4'}
                  </span>
                </div>

                {layout.updatedAt && (
                  <p className="text-[10px] text-slate-400">
                    Last updated: {formatDateTime(layout.updatedAt)}
                  </p>
                )}

                <div className="flex items-center gap-2 pt-1">
                  <Link to={`/admin/document-layouts/${layout.layoutCode}/edit`} className="flex-1">
                    <Button variant="primary" size="sm" className="w-full justify-center">
                      <Pencil className="w-3.5 h-3.5" /> Customize Layout
                    </Button>
                  </Link>
                  <Link to={`/admin/document-layouts/${layout.layoutCode}/edit?preview=1`}>
                    <Button variant="secondary" size="sm" title="Open Live Preview">
                      <Printer className="w-3.5 h-3.5" />
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
