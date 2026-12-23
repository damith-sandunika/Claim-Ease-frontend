import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Form, Formik } from 'formik';
import * as Yup from 'yup';
import toast from 'react-hot-toast';
import { adminApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card, Spinner } from '../../components/common/UI';
import { FormInput, FormSelect } from '../../components/forms/FormikFields';
import PageTitleBanner from '../../components/layout/PageTitleBanner';
import { SRI_LANKA_DISTRICTS } from '../../utils/sriLankaDistricts';

const editStaffSchema = Yup.object({
  fullName: Yup.string().min(2, 'Too short').required('Full name is required'),
  phone: Yup.string().min(9, 'Valid phone required').required('Phone is required'),
  role: Yup.string().required('Role is required'),
  newPassword: Yup.string().min(6, 'Minimum 6 characters').notRequired(),
});

export default function EditStaffPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [staff, setStaff] = useState(null);
  const [loading, setLoading] = useState(true);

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
        subtitle={`${staff.email} • Update role, contact details, password, or assessor assignment`}
        backHref={`/admin/users/${id}`}
      />

      <Card title="Staff Profile Settings">
        <Formik
          enableReinitialize
          initialValues={{
            fullName: staff.fullName || '',
            phone: staff.phone || '',
            nicNumber: staff.nicNumber || '',
            role: staff.role || 'ASSESSOR',
            isActive: Boolean(staff.isActive),
            newPassword: '',
            district: staff.assessorProfile?.district || 'Colombo',
            availabilityStatus: staff.assessorProfile?.availabilityStatus || 'AVAILABLE',
          }}
          validationSchema={editStaffSchema}
          onSubmit={async (values, { setSubmitting }) => {
            try {
              await adminApi.updateStaff(id, values);
              toast.success('Staff member updated!');
              navigate(`/admin/users/${id}`);
            } catch (err) {
              toast.error(getErrorMessage(err));
            } finally {
              setSubmitting(false);
            }
          }}
        >
          {({ values, setFieldValue, isSubmitting }) => (
            <Form className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <FormInput label="Full Name" name="fullName" />
                <FormInput label="Phone Number" name="phone" />
                <FormInput label="NIC Number (Optional)" name="nicNumber" />
                <FormSelect label="Role" name="role">
                  <option value="ASSESSOR">ASSESSOR</option>
                  <option value="CLAIMS_OFFICER">CLAIMS OFFICER</option>
                  <option value="CLAIMS_MANAGER">CLAIMS MANAGER</option>
                  <option value="ADMIN">ADMIN</option>
                </FormSelect>
                <FormInput
                  label="Reset Password (Optional)"
                  name="newPassword"
                  type="password"
                  placeholder="Leave blank to keep existing"
                />
                <div className="flex items-end pb-2">
                  <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={values.isActive}
                      onChange={(e) => setFieldValue('isActive', e.target.checked)}
                    />
                    Account Active
                  </label>
                </div>
              </div>

              {values.role === 'ASSESSOR' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-100">
                  <FormSelect label="Assessor Base District" name="district">
                    {SRI_LANKA_DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
                  </FormSelect>
                  <FormSelect label="Availability Status" name="availabilityStatus">
                    <option value="AVAILABLE">AVAILABLE</option>
                    <option value="BUSY">BUSY</option>
                    <option value="OFF_DUTY">OFF DUTY</option>
                  </FormSelect>
                </div>
              )}

              <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-100">
                <Button variant="secondary" onClick={() => navigate(`/admin/users/${id}`)}>Cancel</Button>
                <Button type="submit" loading={isSubmitting}>Save Changes</Button>
              </div>
            </Form>
          )}
        </Formik>
      </Card>
    </div>
  );
}
