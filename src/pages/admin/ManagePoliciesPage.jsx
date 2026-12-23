import { useCallback, useEffect, useState } from 'react';
import { Form, Formik } from 'formik';
import { Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { policyApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card, DataTable, Modal, Spinner } from '../../components/common/UI';
import { FormInput, FormSelect } from '../../components/forms/FormikFields';
import PageTitleBanner from '../../components/layout/PageTitleBanner';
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
    <div className="space-y-5">
      <PageTitleBanner
        title="Vehicle Insurance Policies"
        subtitle="Manage insured vehicles, cover types, cover amounts (Rs.), and validity dates"
        actions={
          <Button size="sm" onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" /> New Policy
          </Button>
        }
      />

      <Card title={`All Policies (${policies.length})`} noPadding>
        <div className="md:hidden divide-y divide-slate-100">
          {policies.map((p) => (
            <div key={p.id} className="p-4 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-blue-700">{p.policyNumber}</span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${p.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>{p.status}</span>
              </div>
              <p className="text-sm font-black text-slate-900">{p.vehicleRegNo} • {p.vehicleMake} {p.vehicleModel}</p>
              <p className="text-xs text-slate-500">{p.holderName} ({p.holderNic})</p>
              <p className="text-xs font-bold text-slate-800 pt-1">{formatRs(p.coverAmount)} • {p.coverType.replaceAll('_', ' ')}</p>
            </div>
          ))}
        </div>
        <div className="hidden md:block">
          <DataTable headers={['Policy #', 'Holder & NIC', 'Vehicle', 'Cover & Limit', 'Validity', 'Status']}>
            {policies.map((p) => (
              <tr key={p.id} className="hover:bg-blue-50/30 transition-colors">
                <td className="px-5 py-3.5 text-sm font-bold text-blue-700">{p.policyNumber}</td>
                <td className="px-5 py-3.5">
                  <span className="font-semibold text-sm block">{p.holderName}</span>
                  <span className="text-xs text-slate-500">{p.holderNic}</span>
                </td>
                <td className="px-5 py-3.5">
                  <span className="font-semibold text-sm block">{p.vehicleRegNo}</span>
                  <span className="text-xs text-slate-500">{p.vehicleMake} {p.vehicleModel} ({p.vehicleType})</span>
                </td>
                <td className="px-5 py-3.5">
                  <span className="font-bold text-sm block">{formatRs(p.coverAmount)}</span>
                  <span className="text-xs text-slate-500">{p.coverType.replaceAll('_', ' ')}</span>
                </td>
                <td className="px-5 py-3.5 text-xs text-slate-600">
                  {formatDate(p.startDate)} → {formatDate(p.endDate)}
                </td>
                <td className="px-5 py-3.5">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${p.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                    {p.status}
                  </span>
                </td>
              </tr>
            ))}
          </DataTable>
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
