import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Form, Formik } from 'formik';
import * as Yup from 'yup';
import { Camera, Eye, EyeOff, KeyRound, Save, Wand2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card, Spinner } from '../../components/common/UI';
import { FormInput, FormSelect, FormTextarea } from '../../components/forms/FormikFields';
import PageTitleBanner from '../../components/layout/PageTitleBanner';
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

const editStaffSchema = Yup.object({
  fullName: Yup.string().min(2, 'Too short').required('Full name is required'),
  email: Yup.string().email('Valid email required').required('Email is required'),
  phone: Yup.string().min(9, 'Valid phone required').required('Phone is required'),
  role: Yup.string().required('Role is required'),
  newPassword: Yup.string().min(6, 'Minimum 6 characters').notRequired(),
  confirmPassword: Yup.string().when('newPassword', {
    is: (val) => Boolean(val && val.length > 0),
    then: (schema) =>
      schema.required('Please confirm the new password').oneOf([Yup.ref('newPassword')], 'Passwords do not match'),
    otherwise: (schema) => schema.notRequired(),
  }),
});

export default function EditStaffPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [staff, setStaff] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showPwd, setShowPwd] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  useEffect(() => {
    adminApi
      .getStaffDetail(id)
      .then(setStaff)
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Spinner text="Loading staff member..." />;
  if (!staff) return null;

  return (
    <div className="space-y-5 w-full">
      <PageTitleBanner
        title={`Edit Staff — ${staff.fullName}`}
        subtitle={`${staff.employeeCode ? `${staff.employeeCode} • ` : ''}${staff.email} • Manage complete personal, HR, contact, and role details`}
        backHref={`/admin/users/${id}`}
      />

      <Formik
        enableReinitialize
        initialValues={{
          employeeCode: staff.employeeCode || '',
          fullName: staff.fullName || '',
          email: staff.email || '',
          phone: staff.phone || '',
          nicNumber: staff.nicNumber || '',
          dateOfBirth: staff.dateOfBirth || '',
          address: staff.address || '',
          department: staff.department || '',
          designation: staff.designation || '',
          branch: staff.branch || 'Colombo Head Office',
          joinedDate: staff.joinedDate || '',
          emergencyContactName: staff.emergencyContactName || '',
          emergencyContactPhone: staff.emergencyContactPhone || '',
          staffNotes: staff.staffNotes || '',
          role: staff.role || 'ASSESSOR',
          isActive: Boolean(staff.isActive),
          newPassword: '',
          confirmPassword: '',
          district: staff.assessorProfile?.district || 'Colombo',
          currentLat: staff.assessorProfile?.currentLat ?? '',
          currentLng: staff.assessorProfile?.currentLng ?? '',
          availabilityStatus: staff.assessorProfile?.availabilityStatus || 'AVAILABLE',
        }}
        validationSchema={editStaffSchema}
        onSubmit={async (values, { setSubmitting }) => {
          try {
            const payload = {
              ...values,
              dateOfBirth: values.dateOfBirth || null,
              joinedDate: values.joinedDate || null,
              currentLat: values.currentLat !== '' ? Number(values.currentLat) : null,
              currentLng: values.currentLng !== '' ? Number(values.currentLng) : null,
            };
            await adminApi.updateStaff(id, payload);
            toast.success('Staff profile updated successfully!');
            navigate(`/admin/users/${id}`);
          } catch (err) {
            toast.error(getErrorMessage(err));
          } finally {
            setSubmitting(false);
          }
        }}
      >
        {({ values, setFieldValue, isSubmitting }) => (
          <Form className="space-y-5">
            {/* Section 1: Personal & Contact Information */}
            <Card title="1. Personal & Contact Information" subtitle="Identity, contact details, residential address, and emergency contact">
              <div className="flex flex-wrap items-center gap-4 pb-4 mb-4 border-b border-slate-100">
                {staff.profileImageUrl ? (
                  <img
                    src={staff.profileImageUrl}
                    alt={staff.fullName}
                    className="w-16 h-16 rounded-full object-cover border border-slate-200 shrink-0"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-blue-100 text-blue-700 font-black text-xl flex items-center justify-center shrink-0">
                    {staff.fullName?.charAt(0)?.toUpperCase() || 'S'}
                  </div>
                )}
                <div>
                  <p className="text-xs font-extrabold text-slate-800">Staff Profile Photo</p>
                  <p className="text-[11px] text-slate-500 mb-1.5">JPG, PNG, or WEBP (Max 10 MB)</p>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-bold cursor-pointer">
                    <Camera className="w-3.5 h-3.5" /> {uploadingAvatar ? 'Uploading...' : 'Change Profile Photo'}
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                      className="hidden"
                      disabled={uploadingAvatar}
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        e.target.value = '';
                        if (!file) return;
                        setUploadingAvatar(true);
                        try {
                          const updated = await adminApi.uploadUserAvatar(id, file);
                          setStaff((prev) => ({ ...prev, profileImageUrl: updated.profileImageUrl }));
                          toast.success('Profile photo updated!');
                        } catch (err) {
                          toast.error(getErrorMessage(err));
                        } finally {
                          setUploadingAvatar(false);
                        }
                      }}
                    />
                  </label>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <FormInput label="Full Name" name="fullName" placeholder="Kamal Perera" />
                <FormInput label="Email Address" name="email" type="email" placeholder="staff@claimease.lk" />
                <FormInput label="Phone Number" name="phone" placeholder="+94771234567" />
                <FormInput label="NIC Number" name="nicNumber" placeholder="199212345678 / 921234567V" />
                <FormInput label="Date of Birth" name="dateOfBirth" type="date" />
                <FormInput label="Residential Address" name="address" placeholder="No. 24, Galle Road, Colombo 03" />
                <FormInput label="Emergency Contact Name" name="emergencyContactName" placeholder="Spouse / Next of kin" />
                <FormInput label="Emergency Contact Phone" name="emergencyContactPhone" placeholder="+94779876543" />
              </div>
            </Card>

            {/* Section 2: Employment, Role & Security */}
            <Card title="2. Employment, Role & Access" subtitle="Employee code, department, branch, job title, and account security">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <FormInput label="Employee Code" name="employeeCode" placeholder="Auto (e.g. EMP-1)" />
                <FormSelect label="System Role" name="role">
                  <option value="ASSESSOR">FIELD OFFICER</option>
                  <option value="CLAIMS_OFFICER">CLAIMS OFFICER</option>
                  <option value="CLAIMS_MANAGER">CLAIMS MANAGER</option>
                  <option value="ADMIN">ADMIN</option>
                </FormSelect>
                <FormSelect label="Department" name="department">
                  <option value="">Select Department</option>
                  {DEPARTMENTS.map((dep) => (
                    <option key={dep} value={dep}>{dep}</option>
                  ))}
                </FormSelect>
                <FormInput label="Designation / Job Title" name="designation" placeholder="e.g. Senior Field Officer" />
                <FormInput label="Branch / Office Location" name="branch" placeholder="Colombo Head Office" />
                <FormInput label="Joined Date" name="joinedDate" type="date" />
              </div>
              <div className="mt-4">
                <FormTextarea
                  label="HR / Administrative Notes"
                  name="staffNotes"
                  rows={2}
                  placeholder="Optional remarks, certifications, or territory notes..."
                />
              </div>
            </Card>

            {/* Section 3: Account Security & Password Reset */}
            <Card
              title="3. Account Security & Password Reset"
              subtitle="Leave password fields blank to keep the current password, or set a new password below"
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
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-start">
                <div className="relative">
                  <FormInput
                    label="New Password"
                    name="newPassword"
                    type={showPwd ? 'text' : 'password'}
                    placeholder="Enter new password (min 6 chars)"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd((v) => !v)}
                    className="absolute right-2.5 top-[30px] p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                    title={showPwd ? 'Hide password' : 'Show password'}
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
                    title={showPwd ? 'Hide password' : 'Show password'}
                  >
                    {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                <div className="pt-6">
                  <label className="inline-flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 cursor-pointer w-full">
                    <input
                      type="checkbox"
                      checked={values.isActive}
                      onChange={(e) => setFieldValue('isActive', e.target.checked)}
                    />
                    <KeyRound className="w-3.5 h-3.5 text-blue-600" />
                    Account Active (Allow Login)
                  </label>
                </div>
              </div>
            </Card>

            {/* Section 4: Assessor Field Dispatch Profile */}
            {values.role === 'ASSESSOR' && (
              <Card title="4. Field Assessor Dispatch Profile" subtitle="District coverage, live availability, and base GPS coordinates">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <FormSelect label="Base District" name="district">
                    {SRI_LANKA_DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
                  </FormSelect>
                  <FormSelect label="Availability Status" name="availabilityStatus">
                    <option value="AVAILABLE">AVAILABLE</option>
                    <option value="BUSY">BUSY</option>
                    <option value="OFF_DUTY">OFF DUTY</option>
                  </FormSelect>
                  <FormInput label="Base Latitude (Optional)" name="currentLat" type="number" step="any" placeholder="6.9271" />
                  <FormInput label="Base Longitude (Optional)" name="currentLng" type="number" step="any" placeholder="79.8612" />
                </div>
              </Card>
            )}

            <div className="flex justify-end gap-2.5">
              <Button variant="secondary" onClick={() => navigate(`/admin/users/${id}`)}>Cancel</Button>
              <Button type="submit" loading={isSubmitting}>
                <Save className="w-4 h-4" /> Save Staff Profile
              </Button>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
}
