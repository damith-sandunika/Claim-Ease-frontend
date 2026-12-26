import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Form, Formik } from 'formik';
import { Camera } from 'lucide-react';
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
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);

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
                const created = await adminApi.createUser({ ...values, role: 'POLICYHOLDER' });
                if (avatarFile && created?.id) {
                  try {
                    await adminApi.uploadUserAvatar(created.id, avatarFile);
                  } catch {
                    // user created even if photo upload fails
                  }
                }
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
                <div className="flex flex-wrap items-center gap-4 pb-3 border-b border-slate-100">
                  <div className="w-16 h-16 rounded-full bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center shrink-0">
                    {avatarPreview ? (
                      <img src={avatarPreview} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                      <Camera className="w-6 h-6 text-slate-400" />
                    )}
                  </div>
                  <div>
                    <p className="text-xs font-extrabold text-slate-800">Policyholder Profile Photo (Optional)</p>
                    <p className="text-[11px] text-slate-500 mb-1.5">Displayed on customer profile & mobile app</p>
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-bold cursor-pointer">
                      <Camera className="w-3.5 h-3.5" /> {avatarPreview ? 'Change Photo' : 'Upload Profile Photo'}
                      <input
                        type="file"
                        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          e.target.value = '';
                          if (!file) return;
                          if (file.size > 10 * 1024 * 1024) {
                            toast.error('Photo must be under 10 MB');
                            return;
                          }
                          setAvatarFile(file);
                          setAvatarPreview(URL.createObjectURL(file));
                        }}
                      />
                    </label>
                  </div>
                </div>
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
