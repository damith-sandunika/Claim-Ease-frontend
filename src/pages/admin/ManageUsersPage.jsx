import { useCallback, useEffect, useState } from 'react';
import { Form, Formik } from 'formik';
import { UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card, Modal, Spinner } from '../../components/common/UI';
import { FormInput, FormSelect } from '../../components/forms/FormikFields';
import { createStaffSchema } from '../../validations/schemas';
import { SRI_LANKA_DISTRICTS } from '../../utils/sriLankaDistricts';

export default function ManageUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);

  const load = useCallback(async () => {
    try {
      setUsers(await adminApi.listUsers());
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const toggleStatus = async (u) => {
    try {
      await adminApi.updateUserStatus(u.id, !u.isActive);
      toast.success(`Account ${u.isActive ? 'deactivated' : 'activated'}`);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <Spinner text="Loading users..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Users & Staff Management</h1>
          <p className="text-sm text-slate-500">Create Assessors, Claims Officers, Claims Managers, and Admins.</p>
        </div>
        <Button onClick={() => setOpen(true)}>
          <UserPlus className="h-4 w-4" /> Create Staff Account
        </Button>
      </div>

      <Card title={`All System Users (${users.length})`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="pb-3 pr-4">Name</th>
                <th className="pb-3 pr-4">Email</th>
                <th className="pb-3 pr-4">Phone</th>
                <th className="pb-3 pr-4">Role</th>
                <th className="pb-3 pr-4">Status</th>
                <th className="pb-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50">
                  <td className="py-3.5 pr-4 font-semibold text-slate-900">{u.fullName}</td>
                  <td className="py-3.5 pr-4 text-slate-600">{u.email}</td>
                  <td className="py-3.5 pr-4 text-slate-600">{u.phone}</td>
                  <td className="py-3.5 pr-4"><span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700">{u.role}</span></td>
                  <td className="py-3.5 pr-4">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${u.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                      {u.isActive ? 'ACTIVE' : 'DISABLED'}
                    </span>
                  </td>
                  <td className="py-3.5 text-right">
                    <Button variant="secondary" size="sm" onClick={() => toggleStatus(u)}>
                      {u.isActive ? 'Deactivate' : 'Activate'}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title="Create Staff User">
        <Formik
          initialValues={{ fullName: '', email: '', phone: '', password: '', role: 'ASSESSOR', district: 'Colombo' }}
          validationSchema={createStaffSchema}
          onSubmit={async (values, { setSubmitting }) => {
            try {
              await adminApi.createUser(values);
              toast.success('Staff account created!');
              setOpen(false);
              load();
            } catch (err) {
              toast.error(getErrorMessage(err));
            } finally {
              setSubmitting(false);
            }
          }}
        >
          {({ values, isSubmitting }) => (
            <Form className="space-y-4">
              <FormInput label="Full Name" name="fullName" />
              <div className="grid grid-cols-2 gap-3">
                <FormInput label="Email" name="email" type="email" />
                <FormInput label="Phone" name="phone" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <FormSelect label="Role" name="role">
                  <option value="ASSESSOR">ASSESSOR</option>
                  <option value="CLAIMS_OFFICER">CLAIMS OFFICER</option>
                  <option value="CLAIMS_MANAGER">CLAIMS MANAGER</option>
                  <option value="ADMIN">ADMIN</option>
                </FormSelect>
                <FormInput label="Initial Password" name="password" type="password" />
              </div>
              {values.role === 'ASSESSOR' && (
                <FormSelect label="Assessor Base District" name="district">
                  {SRI_LANKA_DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
                </FormSelect>
              )}
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
                <Button type="submit" loading={isSubmitting}>Create User</Button>
              </div>
            </Form>
          )}
        </Formik>
      </Modal>
    </div>
  );
}
