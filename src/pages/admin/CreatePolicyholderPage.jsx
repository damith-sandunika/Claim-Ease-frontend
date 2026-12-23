import { useNavigate, useSearchParams } from 'react-router-dom';
import { Form, Formik } from 'formik';
import toast from 'react-hot-toast';
import { adminApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card } from '../../components/common/UI';
import { FormInput } from '../../components/forms/FormikFields';
import PageTitleBanner from '../../components/layout/PageTitleBanner';
import { registerSchema } from '../../validations/schemas';

export default function CreatePolicyholderPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const returnTo = searchParams.get('returnTo') || '/admin/policyholders';

  return (
    <div className="space-y-5">
      <PageTitleBanner
        title="Add Policyholder"
        subtitle="Create a customer account with NIC details for policy linking & claim reporting"
        backHref={returnTo}
      />

      <div className="w-full">
        <Card title="Policyholder Information">
          <Formik
            initialValues={{ fullName: '', email: '', phone: '', nicNumber: '', address: '', password: '' }}
            validationSchema={registerSchema}
            onSubmit={async (values, { setSubmitting }) => {
              try {
                await adminApi.createUser({ ...values, role: 'POLICYHOLDER' });
                toast.success('Policyholder account created!');
                navigate(returnTo);
              } catch (err) {
                toast.error(getErrorMessage(err));
              } finally {
                setSubmitting(false);
              }
            }}
          >
            {({ isSubmitting }) => (
              <Form className="space-y-4">
                <FormInput label="Full Name" name="fullName" placeholder="Kamal Perera" />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormInput label="NIC / Business Reg No" name="nicNumber" placeholder="199512345678" />
                  <FormInput label="Phone Number" name="phone" placeholder="+94771234567" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormInput label="Email Address" name="email" type="email" />
                  <FormInput label="Initial Password" name="password" type="password" />
                </div>
                <FormInput label="Residential / Mailing Address" name="address" placeholder="No. 24, Galle Road, Colombo 03" />
                <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
                  <Button variant="secondary" onClick={() => navigate(returnTo)}>Cancel</Button>
                  <Button type="submit" loading={isSubmitting}>Create Policyholder</Button>
                </div>
              </Form>
            )}
          </Formik>
        </Card>
      </div>
    </div>
  );
}
