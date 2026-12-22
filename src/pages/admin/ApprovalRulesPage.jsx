import { useCallback, useEffect, useState } from 'react';
import { Form, Formik } from 'formik';
import { Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { approvalApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card, Modal, Spinner } from '../../components/common/UI';
import { FormInput, FormSelect } from '../../components/forms/FormikFields';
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
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Multi-Level Approval Rules</h1>
          <p className="text-sm text-slate-500">Define Rs. thresholds that determine which role must approve a claim.</p>
        </div>
        <Button onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" /> Add Rule Tier
        </Button>
      </div>

      <Card title="Configured Approval Thresholds">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="pb-3 pr-4">Level</th>
                <th className="pb-3 pr-4">Rule Name</th>
                <th className="pb-3 pr-4">Range (Rs.)</th>
                <th className="pb-3 pr-4">Required Role</th>
                <th className="pb-3 pr-4">Status</th>
                <th className="pb-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rules.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50">
                  <td className="py-3.5 pr-4 font-bold text-indigo-700">L{r.levelOrder}</td>
                  <td className="py-3.5 pr-4 font-semibold text-slate-900">{r.ruleName}</td>
                  <td className="py-3.5 pr-4 text-slate-700">
                    {formatRs(r.minAmount)} — {r.maxAmount ? formatRs(r.maxAmount) : 'Unlimited'}
                  </td>
                  <td className="py-3.5 pr-4"><span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700">{r.requiredRole}</span></td>
                  <td className="py-3.5 pr-4">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${r.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                      {r.isActive ? 'ACTIVE' : 'INACTIVE'}
                    </span>
                  </td>
                  <td className="py-3.5 text-right">
                    {r.isActive && (
                      <Button variant="secondary" size="sm" onClick={() => deactivate(r.id)}>Deactivate</Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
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
