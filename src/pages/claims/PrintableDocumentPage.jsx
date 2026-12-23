import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Pencil, Printer } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminApi, claimApi, documentLayoutApi, policyApi, settingsApi } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { Button, Spinner } from '../../components/common/UI';
import DocumentRenderer, { buildDocumentContext } from '../../components/documents/DocumentRenderer';

export default function PrintableDocumentPage({ entityType = 'claim', defaultLayoutCode }) {
  const { id, code } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const layoutCode = (code || defaultLayoutCode || 'SETTLEMENT_VOUCHER').toUpperCase();

  const [layout, setLayout] = useState(null);
  const [claim, setClaim] = useState(null);
  const [policy, setPolicy] = useState(null);
  const [branding, setBranding] = useState({});
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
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
          if (layoutCode === 'AUDIT_DOSSIER' && (!claimData.auditTrail || claimData.auditTrail.length === 0) && ['ADMIN', 'CLAIMS_MANAGER'].includes(user?.role)) {
            const logs = await adminApi.getAuditLogs().catch(() => []);
            setAuditLogs(
              (logs || []).filter(
                (l) => String(l.entityId) === String(id) && l.entityType?.toUpperCase().includes('CLAIM')
              )
            );
          }
        }
      } catch (err) {
        toast.error(err?.response?.data?.message || err.message || 'Failed to prepare printable document');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, layoutCode, entityType, user?.role]);

  if (loading) return <Spinner text="Preparing printable document..." />;
  if (!layout) return null;

  const { context, tables } = buildDocumentContext({ claim, policy, branding, auditLogs });

  return (
    <div className="space-y-4 w-full">
      {/* Non-printable action bar */}
      <div className="print:hidden flex flex-wrap items-center justify-between gap-3 bg-white rounded-lg border border-slate-200 shadow-xs px-4 py-3">
        <div className="flex items-center gap-3">
          <Button variant="secondary" size="sm" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-3.5 h-3.5" /> Back
          </Button>
          <div>
            <h1 className="text-sm font-bold text-slate-900">{layout.name}</h1>
            <p className="text-[11px] text-slate-500">
              {entityType === 'policy' ? policy?.policyNumber : claim?.claimNumber} • Dynamic Customizable Layout
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {user?.role === 'ADMIN' && (
            <Link to={`/admin/document-layouts/${layout.layoutCode}/edit`}>
              <Button variant="secondary" size="sm">
                <Pencil className="w-3.5 h-3.5" /> Customize Layout
              </Button>
            </Link>
          )}
          <Button variant="primary" size="sm" onClick={() => window.print()}>
            <Printer className="w-3.5 h-3.5" /> Print / Save PDF
          </Button>
        </div>
      </div>

      {/* Printable A4 Sheet */}
      <div className="shadow-md print:shadow-none rounded-lg print:rounded-none overflow-hidden bg-white max-w-[820px] mx-auto">
        <DocumentRenderer layout={layout} context={context} tables={tables} />
      </div>
    </div>
  );
}
