import { useCallback, useEffect, useState } from 'react';
import { Form, Formik } from 'formik';
import { Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { garageApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card, Modal, Spinner } from '../../components/common/UI';
import { FormInput, FormSelect } from '../../components/forms/FormikFields';
import { createGarageSchema } from '../../validations/schemas';
import { SRI_LANKA_DISTRICTS } from '../../utils/sriLankaDistricts';

export default function ManageGaragesPage() {
  const [garages, setGarages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);

  const load = useCallback(async () => {
    try {
      setGarages(await garageApi.getAll());
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const toggleApproval = async (g) => {
    try {
      await garageApi.updateApproval(g.id, !g.isApproved);
      toast.success(`Garage ${g.isApproved ? 'suspended' : 'approved'}`);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <Spinner text="Loading garages..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Approved Garages Network</h1>
          <p className="text-sm text-slate-500">Register and approve repair garages to receive estimate requests.</p>
        </div>
        <Button onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" /> Register Garage
        </Button>
      </div>

      <Card title={`Registered Garages (${garages.length})`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="pb-3 pr-4">Garage</th>
                <th className="pb-3 pr-4">District & Address</th>
                <th className="pb-3 pr-4">Contact</th>
                <th className="pb-3 pr-4">Status</th>
                <th className="pb-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {garages.map((g) => (
                <tr key={g.id} className="hover:bg-slate-50">
                  <td className="py-3.5 pr-4">
                    <span className="font-semibold text-slate-900 block">{g.name}</span>
                    <span className="text-xs text-slate-500">Reg: {g.registrationNo}</span>
                  </td>
                  <td className="py-3.5 pr-4">
                    <span className="font-medium block">{g.district}</span>
                    <span className="text-xs text-slate-500">{g.address}</span>
                  </td>
                  <td className="py-3.5 pr-4 text-xs text-slate-600">
                    <div>{g.contactPhone}</div>
                    <div>{g.email}</div>
                  </td>
                  <td className="py-3.5 pr-4">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${g.isApproved ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                      {g.isApproved ? 'APPROVED' : 'SUSPENDED'}
                    </span>
                  </td>
                  <td className="py-3.5 text-right">
                    <Button variant="secondary" size="sm" onClick={() => toggleApproval(g)}>
                      {g.isApproved ? 'Suspend' : 'Approve'}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title="Register Approved Garage">
        <Formik
          initialValues={{ name: '', registrationNo: '', district: 'Colombo', address: '', contactPhone: '', email: '', password: '' }}
          validationSchema={createGarageSchema}
          onSubmit={async (values, { setSubmitting }) => {
            try {
              await garageApi.create(values);
              toast.success('Garage registered & approved!');
              setOpen(false);
              load();
            } catch (err) {
              toast.error(getErrorMessage(err));
            } finally {
              setSubmitting(false);
            }
          }}
        >
          {({ isSubmitting }) => (
            <Form className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <FormInput label="Garage Name" name="name" placeholder="Lanka Auto Care" />
                <FormInput label="Business Reg No" name="registrationNo" placeholder="PV-002314" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <FormSelect label="District" name="district">
                  {SRI_LANKA_DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
                </FormSelect>
                <FormInput label="Contact Phone" name="contactPhone" />
              </div>
              <FormInput label="Address" name="address" />
              <div className="grid grid-cols-2 gap-3">
                <FormInput label="Portal Login Email" name="email" type="email" />
                <FormInput label="Portal Password" name="password" type="password" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
                <Button type="submit" loading={isSubmitting}>Register Garage</Button>
              </div>
            </Form>
          )}
        </Formik>
      </Modal>
    </div>
  );
}
