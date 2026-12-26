import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Form, Formik } from 'formik';
import { Camera, UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card } from '../../components/common/UI';
import { FormInput, FormSelect, FormTextarea } from '../../components/forms/FormikFields';
import PageTitleBanner from '../../components/layout/PageTitleBanner';
import { createStaffSchema } from '../../validations/schemas';
import { SRI_LANKA_DISTRICTS } from '../../utils/sriLankaDistricts';

const DEPARTMENTS = [
  'Administration',
  'Claims Operations',
  'Claims Management',
  'Field Assessment',
  'Underwriting & Policies',
  'Risk & Fraud Investigation',
  'Finance & Settlements',
  'Customer Support',
];

export default function CreateStaffPage() {
  const navigate = useNavigate();
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);

  return (
    <div className="space-y-5 w-full">
      <PageTitleBanner
        title="Create Staff Account"
        subtitle="Add a new Field Officer, Claims Officer, Claims Manager, or Admin with complete HR & contact details"
        backHref="/admin/users"
      />

      <Formik
        initialValues={{
          employeeCode: '',
          fullName: '',
          email: '',
          phone: '',
          nicNumber: '',
          dateOfBirth: '',
          address: '',
          emergencyContactName: '',
          emergencyContactPhone: '',
          department: 'Field Assessment',
          designation: '',
          branch: 'Colombo Head Office',
          joinedDate: new Date().toISOString().slice(0, 10),
          password: '',
          role: 'ASSESSOR',
          district: 'Colombo',
          currentLat: '',
          currentLng: '',
          staffNotes: '',
        }}
        validationSchema={createStaffSchema}
        onSubmit={async (values, { setSubmitting }) => {
          try {
            const payload = {
              ...values,
              dateOfBirth: values.dateOfBirth || null,
              joinedDate: values.joinedDate || null,
              currentLat: values.currentLat !== '' ? Number(values.currentLat) : null,
              currentLng: values.currentLng !== '' ? Number(values.currentLng) : null,
            };
            const created = await adminApi.createUser(payload);
            if (avatarFile && created?.id) {
              try {
                await adminApi.uploadUserAvatar(created.id, avatarFile);
              } catch {
                // ignore avatar error, user is created
              }
            }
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
          <Form className="space-y-5">
            <Card title="1. Personal & Contact Information">
              <div className="flex flex-wrap items-center gap-4 pb-4 mb-4 border-b border-slate-100">
                <div className="w-16 h-16 rounded-full bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center shrink-0">
                  {avatarPreview ? (
                    <img src={avatarPreview} alt="Staff Avatar" className="w-full h-full object-cover" />
                  ) : (
                    <Camera className="w-6 h-6 text-slate-400" />
                  )}
                </div>
                <div>
                  <p className="text-xs font-extrabold text-slate-800">Staff Profile Photo (Optional)</p>
                  <p className="text-[11px] text-slate-500 mb-1.5">Displayed across Web portal and Field Officer mobile app</p>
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
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <FormInput label="Full Name" name="fullName" placeholder="Saman Kumara" />
                <FormInput label="Email Address" name="email" type="email" placeholder="saman@claimease.lk" />
                <FormInput label="Phone Number" name="phone" placeholder="+94771234567" />
                <FormInput label="NIC Number" name="nicNumber" placeholder="199212345678" />
                <FormInput label="Date of Birth" name="dateOfBirth" type="date" />
                <FormInput label="Residential Address" name="address" placeholder="No. 14, Main Street, Kandy" />
                <FormInput label="Emergency Contact Name" name="emergencyContactName" placeholder="Next of kin" />
                <FormInput label="Emergency Contact Phone" name="emergencyContactPhone" placeholder="+94770000000" />
              </div>
            </Card>

            <Card title="2. Employment, Role & Login Credentials">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <FormInput label="Employee Code (Optional)" name="employeeCode" placeholder="Auto-generated (e.g. EMP-5)" />
                <FormSelect label="System Role" name="role">
                  <option value="ASSESSOR">FIELD OFFICER</option>
                  <option value="CLAIMS_OFFICER">CLAIMS OFFICER</option>
                  <option value="CLAIMS_MANAGER">CLAIMS MANAGER</option>
                  <option value="ADMIN">ADMIN</option>
                </FormSelect>
                <FormInput label="Initial Password" name="password" type="password" placeholder="Min 6 characters" />
                <FormSelect label="Department" name="department">
                  <option value="">Select Department</option>
                  {DEPARTMENTS.map((dep) => (
                    <option key={dep} value={dep}>{dep}</option>
                  ))}
                </FormSelect>
                <FormInput label="Designation / Job Title" name="designation" placeholder="e.g. Field Officer" />
                <FormInput label="Branch / Office" name="branch" placeholder="Colombo Head Office" />
                <FormInput label="Joined Date" name="joinedDate" type="date" />
              </div>
              <div className="mt-4">
                <FormTextarea label="HR / Staff Notes (Optional)" name="staffNotes" rows={2} placeholder="Certifications, skills, or notes..." />
              </div>
            </Card>

            {values.role === 'ASSESSOR' && (
              <Card title="3. Field Officer Dispatch Settings">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <FormSelect label="Base District" name="district">
                    {SRI_LANKA_DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
                  </FormSelect>
                  <FormInput label="Base Latitude (Optional)" name="currentLat" type="number" step="any" placeholder="6.9271" />
                  <FormInput label="Base Longitude (Optional)" name="currentLng" type="number" step="any" placeholder="79.8612" />
                </div>
              </Card>
            )}

            <div className="flex justify-end gap-2.5">
              <Button variant="secondary" onClick={() => navigate('/admin/users')}>Cancel</Button>
              <Button type="submit" loading={isSubmitting}>
                <UserPlus className="w-4 h-4" /> Create Staff User
              </Button>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
}
