import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Form, Formik } from 'formik';
import toast from 'react-hot-toast';
import { masterDataApi, policyApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card, Spinner } from '../../components/common/UI';
import { FormInput, FormSelect } from '../../components/forms/FormikFields';
import PageTitleBanner from '../../components/layout/PageTitleBanner';
import { policySchema } from '../../validations/schemas';
import { POLICY_STATUSES } from '../../utils/constants';

export default function PolicyFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [initial, setInitial] = useState(null);
  const [vehicleTypes, setVehicleTypes] = useState([]);
  const [coverTypes, setCoverTypes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const reqs = [
      masterDataApi.getVehicleTypes(true),
      masterDataApi.getCoverTypes(true),
    ];
    if (isEdit) reqs.push(policyApi.getById(id));

    Promise.all(reqs)
      .then(([vTypes, cTypes, p]) => {
        setVehicleTypes(vTypes || []);
        setCoverTypes(cTypes || []);
        if (p) {
          setInitial({
            policyNumber: p.policyNumber || '',
            holderName: p.holderName || '',
            holderNic: p.holderNic || '',
            vehicleRegNo: p.vehicleRegNo || '',
            vehicleType: p.vehicleType || vTypes?.[0]?.code || '',
            vehicleMake: p.vehicleMake || '',
            vehicleModel: p.vehicleModel || '',
            vehicleYear: p.vehicleYear || 2022,
            coverType: p.coverType || cTypes?.[0]?.code || '',
            coverAmount: p.coverAmount || 0,
            excessAmount: p.excessAmount || 0,
            startDate: p.startDate || '',
            endDate: p.endDate || '',
            status: p.status || 'ACTIVE',
          });
        }
      })
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  if (loading) return <Spinner text="Loading policy form..." />;

  const defaultValues = initial || {
    policyNumber: `POL-2026-${Math.floor(100000 + Math.random() * 900000)}`,
    holderName: '',
    holderNic: '',
    vehicleRegNo: '',
    vehicleType: vehicleTypes[0]?.code || '',
    vehicleMake: '',
    vehicleModel: '',
    vehicleYear: 2022,
    coverType: coverTypes[0]?.code || '',
    coverAmount: 5000000,
    excessAmount: 25000,
    startDate: new Date().toISOString().slice(0, 10),
    endDate: new Date(Date.now() + 365 * 86400000).toISOString().slice(0, 10),
    status: 'ACTIVE',
  };

  return (
    <div className="space-y-5">
      <PageTitleBanner
        title={isEdit ? `Edit Policy — ${defaultValues.policyNumber}` : 'Create Vehicle Policy'}
        subtitle="Configure vehicle details, cover type, sum insured (Rs.), and validity dates"
        backHref="/admin/policies"
      />

      <div className="max-w-3xl mx-auto">
        <Card title="Policy & Vehicle Details">
          <Formik
            enableReinitialize
            initialValues={defaultValues}
            validationSchema={policySchema}
            onSubmit={async (values, { setSubmitting }) => {
              try {
                const payload = {
                  ...values,
                  vehicleYear: Number(values.vehicleYear),
                  coverAmount: Number(values.coverAmount),
                  excessAmount: Number(values.excessAmount),
                };
                if (isEdit) {
                  await policyApi.update(id, payload);
                  toast.success('Policy updated!');
                } else {
                  await policyApi.create(payload);
                  toast.success('Policy created!');
                }
                navigate('/admin/policies');
              } catch (err) {
                toast.error(getErrorMessage(err));
              } finally {
                setSubmitting(false);
              }
            }}
          >
            {({ isSubmitting }) => (
              <Form className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <FormInput label="Policy Number" name="policyNumber" disabled={isEdit} />
                  <FormInput label="Holder Name" name="holderName" />
                  <FormInput label="Holder NIC" name="holderNic" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <FormInput label="Vehicle Reg No" name="vehicleRegNo" placeholder="WP CAB-1234" />
                  <FormSelect label="Vehicle Type" name="vehicleType">
                    {vehicleTypes.map((v) => <option key={v.id} value={v.code}>{v.name}</option>)}
                  </FormSelect>
                  <FormInput label="Make" name="vehicleMake" placeholder="Toyota" />
                  <FormInput label="Model" name="vehicleModel" placeholder="Axio" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <FormInput label="Year" name="vehicleYear" type="number" />
                  <FormSelect label="Cover Type" name="coverType">
                    {coverTypes.map((c) => <option key={c.id} value={c.code}>{c.name}</option>)}
                  </FormSelect>
                  <FormInput label="Cover Amount (Rs.)" name="coverAmount" type="number" />
                  <FormInput label="Excess (Rs.)" name="excessAmount" type="number" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <FormInput label="Start Date" name="startDate" type="date" />
                  <FormInput label="End Date" name="endDate" type="date" />
                  <FormSelect label="Status" name="status">
                    {POLICY_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </FormSelect>
                </div>
                <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
                  <Button variant="secondary" onClick={() => navigate('/admin/policies')}>Cancel</Button>
                  <Button type="submit" loading={isSubmitting}>
                    {isEdit ? 'Save Policy Changes' : 'Create Policy'}
                  </Button>
                </div>
              </Form>
            )}
          </Formik>
        </Card>
      </div>
    </div>
  );
}
