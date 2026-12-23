import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Form, Formik } from 'formik';
import * as Yup from 'yup';
import { Eye, EyeOff, KeyRound, Save, Wand2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { garageApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card, Spinner } from '../../components/common/UI';
import { FormInput, FormSelect } from '../../components/forms/FormikFields';
import PageTitleBanner from '../../components/layout/PageTitleBanner';
import { SRI_LANKA_DISTRICTS } from '../../utils/sriLankaDistricts';

const editGarageSchema = Yup.object({
  name: Yup.string().required('Garage name is required'),
  registrationNo: Yup.string().required('Registration number is required'),
  district: Yup.string().required('District is required'),
  address: Yup.string().required('Address is required'),
  contactPhone: Yup.string().required('Contact phone is required'),
  email: Yup.string().email('Valid email required').required('Login email is required'),
  newPassword: Yup.string().min(6, 'Minimum 6 characters').notRequired(),
  confirmPassword: Yup.string().when('newPassword', {
    is: (val) => Boolean(val && val.length > 0),
    then: (schema) =>
      schema.required('Please confirm new password').oneOf([Yup.ref('newPassword')], 'Passwords do not match'),
    otherwise: (schema) => schema.notRequired(),
  }),
});

export default function EditGaragePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [garage, setGarage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showPwd, setShowPwd] = useState(false);

  useEffect(() => {
    garageApi
      .getDetail(id)
      .then(setGarage)
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Spinner text="Loading garage details..." />;
  if (!garage) return null;

  return (
    <div className="space-y-5 w-full">
      <PageTitleBanner
        title={`Edit Garage — ${garage.name}`}
        subtitle={`Reg: ${garage.registrationNo} • Update garage profile, location, approval status, and portal login credentials`}
        backHref={`/admin/garages/${id}`}
      />

      <Formik
        enableReinitialize
        initialValues={{
          name: garage.name || '',
          registrationNo: garage.registrationNo || '',
          district: garage.district || 'Colombo',
          address: garage.address || '',
          contactPhone: garage.contactPhone || '',
          email: garage.email || '',
          latitude: garage.latitude ?? '',
          longitude: garage.longitude ?? '',
          isApproved: Boolean(garage.isApproved),
          accountActive: Boolean(garage.accountActive),
          newPassword: '',
          confirmPassword: '',
        }}
        validationSchema={editGarageSchema}
        onSubmit={async (values, { setSubmitting }) => {
          try {
            await garageApi.update(id, {
              name: values.name,
              registrationNo: values.registrationNo,
              district: values.district,
              address: values.address,
              contactPhone: values.contactPhone,
              email: values.email,
              latitude: values.latitude !== '' ? Number(values.latitude) : null,
              longitude: values.longitude !== '' ? Number(values.longitude) : null,
              isApproved: values.isApproved,
              accountActive: values.accountActive,
              newPassword: values.newPassword || null,
            });
            toast.success('Garage details & login settings updated!');
            navigate(`/admin/garages/${id}`);
          } catch (err) {
            toast.error(getErrorMessage(err));
          } finally {
            setSubmitting(false);
          }
        }}
      >
        {({ values, setFieldValue, isSubmitting }) => (
          <Form className="space-y-5">
            <Card title="1. Garage Business & Location Details">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <FormInput label="Garage Name" name="name" placeholder="AutoCare Lanka Motors" />
                <FormInput label="Business Registration No" name="registrationNo" placeholder="PV-12345" />
                <FormSelect label="District" name="district">
                  {SRI_LANKA_DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
                </FormSelect>
                <div className="sm:col-span-2">
                  <FormInput label="Address" name="address" placeholder="No. 210, High Level Road, Nugegoda" />
                </div>
                <FormInput label="Contact Phone" name="contactPhone" placeholder="+94112855400" />
                <FormInput label="Latitude (Optional)" name="latitude" type="number" step="any" placeholder="6.8649" />
                <FormInput label="Longitude (Optional)" name="longitude" type="number" step="any" placeholder="79.8997" />
                <div className="flex items-end pb-2">
                  <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={values.isApproved}
                      onChange={(e) => setFieldValue('isApproved', e.target.checked)}
                    />
                    Approved in Repair Network
                  </label>
                </div>
              </div>
            </Card>

            <Card
              title="2. Garage Portal Login & Password Reset"
              subtitle="Garages use this email and password to sign in to the Garage Portal, submit estimates, and upload final bills"
              action={
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789@#';
                    let pwd = '';
                    for (let i = 0; i < 10; i++) pwd += chars[Math.floor(Math.random() * chars.length)];
                    setFieldValue('newPassword', pwd);
                    setFieldValue('confirmPassword', pwd);
                    setShowPwd(true);
                    navigator.clipboard?.writeText(pwd);
                    toast.success('Strong password generated & copied!');
                  }}
                >
                  <Wand2 className="w-3.5 h-3.5" /> Generate Password
                </Button>
              }
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-start">
                <FormInput label="Garage Login Email" name="email" type="email" placeholder="garage@example.lk" />

                <div className="relative">
                  <FormInput
                    label="Reset Password (Optional)"
                    name="newPassword"
                    type={showPwd ? 'text' : 'password'}
                    placeholder="Leave blank to keep current"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd((v) => !v)}
                    className="absolute right-2.5 top-[30px] p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                <div className="relative">
                  <FormInput
                    label="Confirm New Password"
                    name="confirmPassword"
                    type={showPwd ? 'text' : 'password'}
                    placeholder="Re-enter new password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd((v) => !v)}
                    className="absolute right-2.5 top-[30px] p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                <div className="pt-6">
                  <label className="inline-flex items-center gap-2 px-3 py-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 cursor-pointer w-full">
                    <input
                      type="checkbox"
                      checked={values.accountActive}
                      onChange={(e) => setFieldValue('accountActive', e.target.checked)}
                    />
                    <KeyRound className="w-3.5 h-3.5 text-blue-600" />
                    Allow Garage Login
                  </label>
                </div>
              </div>
            </Card>

            <div className="flex justify-end gap-2.5">
              <Button type="button" variant="secondary" onClick={() => navigate(`/admin/garages/${id}`)}>Cancel</Button>
              <Button type="submit" loading={isSubmitting}>
                <Save className="w-4 h-4" /> Save Garage
              </Button>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
}
