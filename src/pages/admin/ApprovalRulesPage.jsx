import { useCallback, useEffect, useState } from 'react';
import { Form, Formik } from 'formik';
import { Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { approvalApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card, DataTable, Modal, Spinner } from '../../components/common/UI';
import { FormInput, FormSelect } from '../../components/forms/FormikFields';
import PageTitleBanner from '../../components/layout/PageTitleBanner';
import { approvalRuleSchema } from '../../validations/schemas';
import { formatRs } from '../../utils/formatCurrency';

export default function ApprovalRulesPage() {
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);

  const load = useCallback(async () => {
    try {
      setRules(await approvalApi.getRules());
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const deactivate = async (id) => {
    try {
      await approvalApi.deleteRule(id);
      toast.success('Rule deactivated');
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <Spinner text="Loading approval rules..." />;

  return (
    <div className="space-y-5">
      <PageTitleBanner
        title="Multi-Level Approval Rules"
        subtitle="Define Rs. thresholds that determine which role must approve a claim"
        actions={
          <Button size="sm" onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" /> Add Rule Tier
          </Button>
        }
      />

      <Card title="Configured Approval Thresholds" noPadding>
        <DataTable headers={['Level', 'Rule Name', 'Range (Rs.)', 'Required Role', 'Status', { label: 'Action', align: 'right' }]}>
          {rules.map((r) => (
            <tr key={r.id} className="hover:bg-blue-50/30 transition-colors">
              <td className="px-5 py-3.5 text-sm font-black text-blue-700">L{r.levelOrder}</td>
              <td className="px-5 py-3.5 text-sm font-bold text-slate-900">{r.ruleName}</td>
              <td className="px-5 py-3.5 text-sm text-slate-700">
                {formatRs(r.minAmount)} — {r.maxAmount ? formatRs(r.maxAmount) : 'Unlimited'}
              </td>
              <td className="px-5 py-3.5"><span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-blue-700">{r.requiredRole}</span></td>
              <td className="px-5 py-3.5">
                <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${r.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                  {r.isActive ? 'ACTIVE' : 'INACTIVE'}
                </span>
              </td>
              <td className="px-5 py-3.5 text-right">
                {r.isActive && (
                  <Button variant="secondary" size="sm" onClick={() => deactivate(r.id)}>Deactivate</Button>
                )}
              </td>
            </tr>
          ))}
        </DataTable>
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title="Add Approval Rule Tier">
        <Formik
          initialValues={{ ruleName: '', minAmount: 0, maxAmount: '', requiredRole: 'CLAIMS_MANAGER', levelOrder: rules.length + 1 }}
          validationSchema={approvalRuleSchema}
          onSubmit={async (values, { setSubmitting }) => {
            try {
              await approvalApi.createRule({
                ...values,
                minAmount: Number(values.minAmount),
                maxAmount: values.maxAmount === '' ? null : Number(values.maxAmount),
                levelOrder: Number(values.levelOrder),
                isActive: true,
              });
              toast.success('Approval rule created!');
              setOpen(false);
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
              <FormInput label="Rule Name" name="ruleName" placeholder="Tier 2 - Manager Approval" />
              <div className="grid grid-cols-2 gap-3">
                <FormInput label="Min Amount (Rs.)" name="minAmount" type="number" />
                <FormInput label="Max Amount (Rs., blank = unlimited)" name="maxAmount" type="number" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <FormSelect label="Required Role" name="requiredRole">
                  <option value="CLAIMS_OFFICER">CLAIMS OFFICER</option>
                  <option value="CLAIMS_MANAGER">CLAIMS MANAGER</option>
                  <option value="ADMIN">ADMIN</option>
                </FormSelect>
                <FormInput label="Level Order" name="levelOrder" type="number" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
                <Button type="submit" loading={isSubmitting}>Save Rule</Button>
              </div>
            </Form>
          )}
        </Formik>
      </Modal>
    </div>
  );
}
