import { useCallback, useEffect, useState } from 'react';
import { Form, Formik } from 'formik';
import { UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card, DataTable, Modal, Spinner } from '../../components/common/UI';
import { FormInput, FormSelect } from '../../components/forms/FormikFields';
import PageTitleBanner from '../../components/layout/PageTitleBanner';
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
    <div className="space-y-5">
      <PageTitleBanner
        title="Users & Staff Management"
        subtitle="Create Assessors, Claims Officers, Claims Managers, and Admins"
        hideBack
        actions={
          <Button size="sm" onClick={() => setOpen(true)}>
            <UserPlus className="h-4 w-4" /> Create Staff
          </Button>
        }
      />

      <Card title={`All System Users (${users.length})`} noPadding>
        <div className="md:hidden divide-y divide-slate-100">
          {users.map((u) => (
            <div key={u.id} className="p-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-900 truncate">{u.fullName}</p>
                <p className="text-xs text-slate-500 truncate">{u.email}</p>
                <div className="flex gap-1.5 mt-1.5">
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700">{u.role}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${u.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                    {u.isActive ? 'ACTIVE' : 'DISABLED'}
                  </span>
                </div>
              </div>
              <Button variant="secondary" size="sm" onClick={() => toggleStatus(u)}>
                {u.isActive ? 'Disable' : 'Enable'}
              </Button>
            </div>
          ))}
        </div>
        <div className="hidden md:block">
          <DataTable headers={['Name', 'Email', 'Phone', 'Role', 'Status', { label: 'Action', align: 'right' }]}>
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-blue-50/30 transition-colors">
                <td className="px-5 py-3.5 text-sm font-bold text-slate-900">{u.fullName}</td>
                <td className="px-5 py-3.5 text-sm text-slate-600">{u.email}</td>
                <td className="px-5 py-3.5 text-sm text-slate-600">{u.phone}</td>
                <td className="px-5 py-3.5"><span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-blue-700">{u.role}</span></td>
                <td className="px-5 py-3.5">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${u.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                    {u.isActive ? 'ACTIVE' : 'DISABLED'}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-right">
                  <Button variant="secondary" size="sm" onClick={() => toggleStatus(u)}>
                    {u.isActive ? 'Deactivate' : 'Activate'}
                  </Button>
                </td>
              </tr>
            ))}
          </DataTable>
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
