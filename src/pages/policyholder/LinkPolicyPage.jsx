import { useNavigate } from 'react-router-dom';
import { Form, Formik } from 'formik';
import toast from 'react-hot-toast';
import { policyApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card } from '../../components/common/UI';
import { FormInput } from '../../components/forms/FormikFields';
import PageTitleBanner from '../../components/layout/PageTitleBanner';
import { linkPolicySchema } from '../../validations/schemas';

export default function LinkPolicyPage() {
  const navigate = useNavigate();

  return (
    <div className="space-y-4">
      <PageTitleBanner title="Link Vehicle Policy" subtitle="Connect your existing insurance policy to your ClaimEase account" />
      <div className="max-w-xl mx-auto">
      <Card title="Policy Verification Details">
        <Formik
          initialValues={{ policyNumber: '', vehicleRegNo: '', nicNumber: '' }}
          validationSchema={linkPolicySchema}
          onSubmit={async (values, { setSubmitting }) => {
            try {
              await policyApi.link(values);
              toast.success('Policy linked to your account!');
              navigate('/dashboard');
            } catch (err) {
              toast.error(getErrorMessage(err, 'Unable to link policy'));
            } finally {
              setSubmitting(false);
            }
          }}
        >
          {({ isSubmitting }) => (
            <Form className="space-y-4">
              <FormInput label="Policy Number" name="policyNumber" placeholder="POL-2026-000123" />
              <FormInput label="Vehicle Registration Number" name="vehicleRegNo" placeholder="WP CAB-1234" />
              <FormInput label="Policyholder NIC Number" name="nicNumber" placeholder="199512345678" />
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="secondary" onClick={() => navigate('/dashboard')}>Cancel</Button>
                <Button type="submit" loading={isSubmitting}>Link Policy</Button>
              </div>
            </Form>
          )}
        </Formik>
      </Card>
      </div>
    </div>
  );
}
