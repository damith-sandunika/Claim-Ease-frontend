import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Form, Formik } from 'formik';
import toast from 'react-hot-toast';
import { approvalApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card, Spinner } from '../../components/common/UI';
import { FormInput, FormSelect } from '../../components/forms/FormikFields';
import PageTitleBanner from '../../components/layout/PageTitleBanner';
import { approvalRuleSchema } from '../../validations/schemas';

export default function ApprovalRuleFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [initial, setInitial] = useState(null);
  const [loading, setLoading] = useState(isEdit);

  useEffect(() => {
    if (!isEdit) return;
    approvalApi
      .getRules()
      .then((rules) => {
        const found = rules.find((r) => String(r.id) === String(id));
        if (found) {
          setInitial({
            ruleName: found.ruleName,
            minAmount: found.minAmount,
            maxAmount: found.maxAmount ?? '',
            requiredRole: found.requiredRole,
            levelOrder: found.levelOrder,
            isActive: Boolean(found.isActive),
          });
        }
      })
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  if (loading) return <Spinner text="Loading rule..." />;

  const defaultValues = initial || {
    ruleName: '',
    minAmount: 0,
    maxAmount: '',
    requiredRole: 'CLAIMS_MANAGER',
    levelOrder: 1,
    isActive: true,
  };

  return (
    <div className="space-y-5">
      <PageTitleBanner
        title={isEdit ? 'Edit Approval Rule Tier' : 'Create Approval Rule Tier'}
        subtitle="Set Rs. amount thresholds and required approver role"
        backHref="/admin/approval-rules"
      />

      <div className="max-w-2xl mx-auto">
        <Card title="Approval Tier Configuration">
          <Formik
            enableReinitialize
            initialValues={defaultValues}
            validationSchema={approvalRuleSchema}
            onSubmit={async (values, { setSubmitting }) => {
              try {
                const payload = {
                  ...values,
                  minAmount: Number(values.minAmount),
                  maxAmount: values.maxAmount === '' ? null : Number(values.maxAmount),
                  levelOrder: Number(values.levelOrder),
                  isActive: Boolean(values.isActive),
                };
                if (isEdit) {
                  await approvalApi.updateRule(id, payload);
                  toast.success('Approval rule updated!');
                } else {
                  await approvalApi.createRule(payload);
                  toast.success('Approval rule created!');
                }
                navigate('/admin/approval-rules');
              } catch (err) {
                toast.error(getErrorMessage(err));
              } finally {
                setSubmitting(false);
              }
            }}
          >
            {({ isSubmitting }) => (
              <Form className="space-y-4">
                <FormInput label="Rule Name" name="ruleName" placeholder="Tier 2 - High Value Claims" />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormInput label="Min Amount (Rs.)" name="minAmount" type="number" />
                  <FormInput label="Max Amount (Rs., blank = unlimited)" name="maxAmount" type="number" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormSelect label="Required Role" name="requiredRole">
                    <option value="CLAIMS_OFFICER">CLAIMS OFFICER</option>
                    <option value="CLAIMS_MANAGER">CLAIMS MANAGER</option>
                    <option value="ADMIN">ADMIN</option>
                  </FormSelect>
                  <FormInput label="Level Order" name="levelOrder" type="number" />
                </div>
                <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
                  <Button variant="secondary" onClick={() => navigate('/admin/approval-rules')}>Cancel</Button>
                  <Button type="submit" loading={isSubmitting}>
                    {isEdit ? 'Save Rule Changes' : 'Create Rule'}
                  </Button>
                </div>
              </Form>
            )}
          </Formik>
        </Card>
      </div>
    </div>
  );
}
