import { useCallback, useEffect, useState } from 'react';
import { Form, Formik } from 'formik';
import { Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { policyApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card, Modal, Spinner } from '../../components/common/UI';
import { FormInput, FormSelect } from '../../components/forms/FormikFields';
import { policySchema } from '../../validations/schemas';
import { COVER_TYPES, POLICY_STATUSES, VEHICLE_TYPES } from '../../utils/constants';
import { formatRs } from '../../utils/formatCurrency';
import { formatDate } from '../../utils/formatDate';

export default function ManagePoliciesPage() {
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);

  const load = useCallback(async () => {
    try {
      setPolicies(await policyApi.getAll());
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <Spinner text="Loading policies..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Vehicle Insurance Policies</h1>
          <p className="text-sm text-slate-500">Manage insured vehicles, cover types, cover amounts (Rs.), and validity dates.</p>
        </div>
        <Button onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" /> New Policy
        </Button>
      </div>

      <Card title={`All Policies (${policies.length})`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="pb-3 pr-4">Policy #</th>
                <th className="pb-3 pr-4">Holder & NIC</th>
                <th className="pb-3 pr-4">Vehicle</th>
                <th className="pb-3 pr-4">Cover & Limit</th>
                <th className="pb-3 pr-4">Validity</th>
                <th className="pb-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {policies.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="py-3.5 pr-4 font-semibold text-indigo-700">{p.policyNumber}</td>
                  <td className="py-3.5 pr-4">
                    <span className="font-medium block">{p.holderName}</span>
                    <span className="text-xs text-slate-500">{p.holderNic}</span>
                  </td>
                  <td className="py-3.5 pr-4">
                    <span className="font-medium block">{p.vehicleRegNo}</span>
                    <span className="text-xs text-slate-500">{p.vehicleMake} {p.vehicleModel} ({p.vehicleType})</span>
                  </td>
                  <td className="py-3.5 pr-4">
                    <span className="font-semibold block">{formatRs(p.coverAmount)}</span>
                    <span className="text-xs text-slate-500">{p.coverType.replaceAll('_', ' ')}</span>
                  </td>
                  <td className="py-3.5 pr-4 text-xs text-slate-600">
                    {formatDate(p.startDate)} → {formatDate(p.endDate)}
                  </td>
                  <td className="py-3.5">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${p.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                      {p.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title="Create Vehicle Policy" maxWidth="max-w-2xl">
        <Formik
          initialValues={{
            policyNumber: `POL-2026-${Math.floor(100000 + Math.random() * 900000)}`,
            holderName: '',
            holderNic: '',
            vehicleRegNo: '',
            vehicleType: 'CAR',
            vehicleMake: '',
            vehicleModel: '',
            vehicleYear: 2022,
            coverType: 'COMPREHENSIVE',
            coverAmount: 5000000,
            excessAmount: 25000,
            startDate: new Date().toISOString().slice(0, 10),
            endDate: new Date(Date.now() + 365 * 86400000).toISOString().slice(0, 10),
            status: 'ACTIVE',
          }}
          validationSchema={policySchema}
          onSubmit={async (values, { setSubmitting }) => {
            try {
              await policyApi.create({
                ...values,
                vehicleYear: Number(values.vehicleYear),
                coverAmount: Number(values.coverAmount),
                excessAmount: Number(values.excessAmount),
              });
              toast.success('Policy created!');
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
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <FormInput label="Policy Number" name="policyNumber" />
                <FormInput label="Holder Name" name="holderName" />
                <FormInput label="Holder NIC" name="holderNic" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <FormInput label="Vehicle Reg No" name="vehicleRegNo" placeholder="WP CAB-1234" />
                <FormSelect label="Vehicle Type" name="vehicleType">
                  {VEHICLE_TYPES.map((v) => <option key={v} value={v}>{v}</option>)}
                </FormSelect>
                <FormInput label="Make" name="vehicleMake" placeholder="Toyota" />
                <FormInput label="Model" name="vehicleModel" placeholder="Axio" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <FormInput label="Year" name="vehicleYear" type="number" />
                <FormSelect label="Cover Type" name="coverType">
                  {COVER_TYPES.map((c) => <option key={c} value={c}>{c.replaceAll('_', ' ')}</option>)}
                </FormSelect>
                <FormInput label="Cover Amount (Rs.)" name="coverAmount" type="number" />
                <FormInput label="Excess (Rs.)" name="excessAmount" type="number" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <FormInput label="Start Date" name="startDate" type="date" />
                <FormInput label="End Date" name="endDate" type="date" />
                <FormSelect label="Status" name="status">
                  {POLICY_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </FormSelect>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
                <Button type="submit" loading={isSubmitting}>Create Policy</Button>
              </div>
            </Form>
          )}
        </Formik>
      </Modal>
    </div>
  );
}
