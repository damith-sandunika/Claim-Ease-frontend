import { useNavigate } from 'react-router-dom';
import { Form, Formik } from 'formik';
import toast from 'react-hot-toast';
import { adminApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card } from '../../components/common/UI';
import { FormInput, FormSelect } from '../../components/forms/FormikFields';
import PageTitleBanner from '../../components/layout/PageTitleBanner';
import { createStaffSchema } from '../../validations/schemas';
import { SRI_LANKA_DISTRICTS } from '../../utils/sriLankaDistricts';

export default function CreateStaffPage() {
  const navigate = useNavigate();

  return (
    <div className="space-y-5">
      <PageTitleBanner
        title="Create Staff Account"
        subtitle="Add a new Assessor, Claims Officer, Claims Manager, or Admin user"
        backHref="/admin/users"
      />

      <div className="max-w-2xl mx-auto">
        <Card title="Staff Account Information">
          <Formik
            initialValues={{ fullName: '', email: '', phone: '', password: '', role: 'ASSESSOR', district: 'Colombo' }}
            validationSchema={createStaffSchema}
            onSubmit={async (values, { setSubmitting }) => {
              try {
                await adminApi.createUser(values);
                toast.success('Staff account created!');
                navigate('/admin/users');
              } catch (err) {
                toast.error(getErrorMessage(err));
              } finally {
                setSubmitting(false);
              }
            }}
          >
            {({ values, isSubmitting }) => (
              <Form className="space-y-4">
                <FormInput label="Full Name" name="fullName" placeholder="Saman Kumara" />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormInput label="Email Address" name="email" type="email" placeholder="saman@claimease.lk" />
                  <FormInput label="Phone Number" name="phone" placeholder="+94771234567" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormSelect label="Role" name="role">
                    <option value="ASSESSOR">ASSESSOR</option>
                    <option value="CLAIMS_OFFICER">CLAIMS OFFICER</option>
                    <option value="CLAIMS_MANAGER">CLAIMS MANAGER</option>
                    <option value="ADMIN">ADMIN</option>
                  </FormSelect>
                  <FormInput label="Initial Password" name="password" type="password" placeholder="Min 6 characters" />
                </div>
                {values.role === 'ASSESSOR' && (
                  <FormSelect label="Assessor Base District" name="district">
                    {SRI_LANKA_DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
                  </FormSelect>
                )}
                <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
                  <Button variant="secondary" onClick={() => navigate('/admin/users')}>Cancel</Button>
                  <Button type="submit" loading={isSubmitting}>Create Staff User</Button>
                </div>
              </Form>
            )}
          </Formik>
        </Card>
      </div>
    </div>
  );
}
