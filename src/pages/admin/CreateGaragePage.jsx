import { useNavigate } from 'react-router-dom';
import { Form, Formik } from 'formik';
import toast from 'react-hot-toast';
import { garageApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card } from '../../components/common/UI';
import { FormInput, FormSelect } from '../../components/forms/FormikFields';
import PageTitleBanner from '../../components/layout/PageTitleBanner';
import { createGarageSchema } from '../../validations/schemas';
import { SRI_LANKA_DISTRICTS } from '../../utils/sriLankaDistricts';

export default function CreateGaragePage() {
  const navigate = useNavigate();

  return (
    <div className="space-y-5">
      <PageTitleBanner
        title="Register Approved Garage"
        subtitle="Onboard a repair garage and create its Garage Portal login credentials"
        backHref="/admin/garages"
      />

      <div className="max-w-2xl mx-auto">
        <Card title="Garage Profile & Portal Account">
          <Formik
            initialValues={{ name: '', registrationNo: '', district: 'Colombo', address: '', contactPhone: '', email: '', password: '' }}
            validationSchema={createGarageSchema}
            onSubmit={async (values, { setSubmitting }) => {
              try {
                await garageApi.create(values);
                toast.success('Garage registered & approved!');
                navigate('/admin/garages');
              } catch (err) {
                toast.error(getErrorMessage(err));
              } finally {
                setSubmitting(false);
              }
            }}
          >
            {({ isSubmitting }) => (
              <Form className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormInput label="Garage Name" name="name" placeholder="Lanka Auto Care" />
                  <FormInput label="Business Reg No" name="registrationNo" placeholder="PV-002314" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormSelect label="District" name="district">
                    {SRI_LANKA_DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
                  </FormSelect>
                  <FormInput label="Contact Phone" name="contactPhone" placeholder="+94112345678" />
                </div>
                <FormInput label="Address" name="address" placeholder="No. 45, Baseline Road, Colombo 09" />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormInput label="Portal Login Email" name="email" type="email" />
                  <FormInput label="Portal Password" name="password" type="password" />
                </div>
                <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
                  <Button variant="secondary" onClick={() => navigate('/admin/garages')}>Cancel</Button>
                  <Button type="submit" loading={isSubmitting}>Register Garage</Button>
                </div>
              </Form>
            )}
          </Formik>
        </Card>
      </div>
    </div>
  );
}
