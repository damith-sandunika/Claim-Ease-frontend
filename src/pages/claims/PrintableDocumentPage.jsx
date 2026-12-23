import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Printer, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminApi, claimApi, documentLayoutApi, policyApi, settingsApi } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { Button, Spinner } from '../../components/common/UI';
import DocumentRenderer, { buildDocumentContext } from '../../components/documents/DocumentRenderer';

export default function PrintableDocumentPage({ entityType = 'claim', defaultLayoutCode }) {
  const { id, code } = useParams();
  const { user } = useAuth();
  const layoutCode = (code || defaultLayoutCode || 'SETTLEMENT_VOUCHER').toUpperCase();

  const [layout, setLayout] = useState(null);
  const [claim, setClaim] = useState(null);
  const [policy, setPolicy] = useState(null);
  const [branding, setBranding] = useState({});
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setErrorMsg('');
      try {
        const [layoutRes, brandingRes] = await Promise.all([
          documentLayoutApi.getByCode(layoutCode),
          settingsApi.getBranding().catch(() => ({})),
        ]);
        setLayout(layoutRes);
        setBranding(brandingRes || {});

        if (entityType === 'policy') {
          const found = await policyApi.getById(id);
          setPolicy(found);
        } else {
          const claimData = await claimApi.getDetail(id);
          setClaim(claimData);
          if (
            layoutCode === 'AUDIT_DOSSIER' &&
            (!claimData.auditTrail || claimData.auditTrail.length === 0) &&
            ['ADMIN', 'CLAIMS_MANAGER'].includes(user?.role)
          ) {
            const logs = await adminApi.getAuditLogs().catch(() => []);
            setAuditLogs(
              (logs || []).filter(
                (l) => String(l.entityId) === String(id) && l.entityType?.toUpperCase().includes('CLAIM')
              )
            );
          }
        }
      } catch (err) {
        const msg = err?.response?.data?.message || err.message || 'Failed to load printable document';
        setErrorMsg(msg);
        toast.error(msg);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, layoutCode, entityType, user?.role]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-6">
        <Spinner text="Preparing official document preview..." />
      </div>
    );
  }

  if (errorMsg || !layout) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-6">
        <div className="bg-white border border-rose-200 rounded-lg p-6 max-w-md text-center space-y-3 shadow-sm">
          <h2 className="text-base font-bold text-rose-700">Unable to Load Document</h2>
          <p className="text-xs text-slate-600">{errorMsg || 'Document layout not found.'}</p>
          <Button variant="secondary" size="sm" onClick={() => window.close()}>
            Close Window
          </Button>
        </div>
      </div>
    );
  }

  const { context, tables } = buildDocumentContext({ claim, policy, branding, auditLogs });
  const refNo = entityType === 'policy' ? policy?.policyNumber : claim?.claimNumber;

  return (
    <div className="min-h-screen bg-slate-100/90 py-6 px-3 sm:px-6 print:bg-white print:p-0">
      {/* Minimal Print-Only Action Bar (No Sidebar, No Customize Link) */}
      <div className="print:hidden max-w-[820px] mx-auto mb-4 flex items-center justify-between gap-3 bg-white rounded-lg border border-slate-200 shadow-xs px-4 py-2.5">
        <div className="min-w-0">
          <h1 className="text-sm font-extrabold text-slate-900 truncate">{layout.name}</h1>
          {refNo && <p className="text-[11px] font-mono text-slate-500">{refNo}</p>}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button variant="primary" size="sm" onClick={() => window.print()}>
            <Printer className="w-4 h-4" /> Print
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => window.close()}
            title="Close Preview Window"
            aria-label="Close Preview Window"
            className="px-2.5"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Executive A4 Document Preview */}
      <div className="shadow-lg print:shadow-none rounded-lg print:rounded-none overflow-hidden bg-white max-w-[820px] mx-auto">
        <DocumentRenderer layout={layout} context={context} tables={tables} />
      </div>
    </div>
  );
}
