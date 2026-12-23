import { useCallback, useEffect, useState } from 'react';
import { Form, Formik } from 'formik';
import { Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { garageApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card, DataTable, Modal, Spinner } from '../../components/common/UI';
import { FormInput, FormSelect } from '../../components/forms/FormikFields';
import PageTitleBanner from '../../components/layout/PageTitleBanner';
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
    <div className="space-y-5">
      <PageTitleBanner
        title="Approved Garages Network"
        subtitle="Register and approve repair garages to receive estimate requests"
        actions={
          <Button size="sm" onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" /> Register Garage
          </Button>
        }
      />

      <Card title={`Registered Garages (${garages.length})`} noPadding>
        <DataTable headers={['Garage', 'District & Address', 'Contact', 'Status', { label: 'Action', align: 'right' }]}>
          {garages.map((g) => (
            <tr key={g.id} className="hover:bg-blue-50/30 transition-colors">
              <td className="px-5 py-3.5">
                <span className="font-bold text-sm text-slate-900 block">{g.name}</span>
                <span className="text-xs text-slate-500">Reg: {g.registrationNo}</span>
              </td>
              <td className="px-5 py-3.5">
                <span className="font-semibold text-sm block">{g.district}</span>
                <span className="text-xs text-slate-500">{g.address}</span>
              </td>
              <td className="px-5 py-3.5 text-xs text-slate-600">
                <div>{g.contactPhone}</div>
                <div>{g.email}</div>
              </td>
              <td className="px-5 py-3.5">
                <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${g.isApproved ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                  {g.isApproved ? 'APPROVED' : 'SUSPENDED'}
                </span>
              </td>
              <td className="px-5 py-3.5 text-right">
                <Button variant="secondary" size="sm" onClick={() => toggleApproval(g)}>
                  {g.isApproved ? 'Suspend' : 'Approve'}
                </Button>
              </td>
            </tr>
          ))}
        </DataTable>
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
