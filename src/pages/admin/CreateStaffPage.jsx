import { useNavigate } from 'react-router-dom';
import { Form, Formik } from 'formik';
import { UserPlus } from 'lucide-react';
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

  return (
    <div className="space-y-5 w-full">
      <PageTitleBanner
        title="Create Staff Account"
        subtitle="Add a new Assessor, Claims Officer, Claims Manager, or Admin with complete HR & contact details"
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
            await adminApi.createUser(payload);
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
                  <option value="ASSESSOR">ASSESSOR</option>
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
                <FormInput label="Designation / Job Title" name="designation" placeholder="e.g. Field Assessor" />
                <FormInput label="Branch / Office" name="branch" placeholder="Colombo Head Office" />
                <FormInput label="Joined Date" name="joinedDate" type="date" />
              </div>
              <div className="mt-4">
                <FormTextarea label="HR / Staff Notes (Optional)" name="staffNotes" rows={2} placeholder="Certifications, skills, or notes..." />
              </div>
            </Card>

            {values.role === 'ASSESSOR' && (
              <Card title="3. Field Assessor Dispatch Settings">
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
