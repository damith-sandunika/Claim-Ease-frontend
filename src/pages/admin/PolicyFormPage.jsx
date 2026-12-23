import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Form, Formik } from 'formik';
import { UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminApi, masterDataApi, policyApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card, Spinner } from '../../components/common/UI';
import { FormInput, FormSelect, FormTextarea } from '../../components/forms/FormikFields';
import PageTitleBanner from '../../components/layout/PageTitleBanner';
import { policySchema } from '../../validations/schemas';
import { POLICY_STATUSES } from '../../utils/constants';

const FUEL_TYPES = ['PETROL', 'DIESEL', 'HYBRID', 'ELECTRIC', 'OTHER'];

export default function PolicyFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [initial, setInitial] = useState(null);
  const [vehicleTypes, setVehicleTypes] = useState([]);
  const [coverTypes, setCoverTypes] = useState([]);
  const [policyholders, setPolicyholders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const reqs = [
      masterDataApi.getVehicleTypes(true),
      masterDataApi.getCoverTypes(true),
      adminApi.listPolicyholders(),
    ];
    if (isEdit) reqs.push(policyApi.getById(id));

    Promise.all(reqs)
      .then(([vTypes, cTypes, holders, p]) => {
        setVehicleTypes(vTypes || []);
        setCoverTypes(cTypes || []);
        setPolicyholders(holders || []);
        if (p) {
          setInitial({
            policyNumber: p.policyNumber || '',
            policyholderId: p.policyholderId ? String(p.policyholderId) : '',
            holderName: p.holderName || '',
            holderNic: p.holderNic || '',
            holderPhone: p.holderPhone || '',
            holderEmail: p.holderEmail || '',
            holderAddress: p.holderAddress || '',
            vehicleRegNo: p.vehicleRegNo || '',
            vehicleType: p.vehicleType || vTypes?.[0]?.code || '',
            vehicleMake: p.vehicleMake || '',
            vehicleModel: p.vehicleModel || '',
            vehicleYear: p.vehicleYear || 2022,
            chassisNumber: p.chassisNumber || '',
            engineNumber: p.engineNumber || '',
            vehicleColor: p.vehicleColor || '',
            fuelType: p.fuelType || 'PETROL',
            engineCapacityCc: p.engineCapacityCc || '',
            coverType: p.coverType || cTypes?.[0]?.code || '',
            coverAmount: p.coverAmount || 0,
            excessAmount: p.excessAmount || 0,
            annualPremium: p.annualPremium || '',
            noClaimBonusPercent: p.noClaimBonusPercent ?? 0,
            startDate: p.startDate || '',
            endDate: p.endDate || '',
            status: p.status || 'ACTIVE',
            specialConditions: p.specialConditions || '',
          });
        }
      })
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  if (loading) return <Spinner text="Loading policy form..." />;

  const defaultValues = initial || {
    policyNumber: `POL-2026-${Math.floor(100000 + Math.random() * 900000)}`,
    policyholderId: '',
    holderName: '',
    holderNic: '',
    holderPhone: '',
    holderEmail: '',
    holderAddress: '',
    vehicleRegNo: '',
    vehicleType: vehicleTypes[0]?.code || '',
    vehicleMake: '',
    vehicleModel: '',
    vehicleYear: 2022,
    chassisNumber: '',
    engineNumber: '',
    vehicleColor: '',
    fuelType: 'PETROL',
    engineCapacityCc: '',
    coverType: coverTypes[0]?.code || '',
    coverAmount: 5000000,
    excessAmount: 25000,
    annualPremium: '',
    noClaimBonusPercent: 0,
    startDate: new Date().toISOString().slice(0, 10),
    endDate: new Date(Date.now() + 365 * 86400000).toISOString().slice(0, 10),
    status: 'ACTIVE',
    specialConditions: '',
  };

  return (
    <div className="space-y-5 w-full">
      <PageTitleBanner
        title={isEdit ? `Edit Policy — ${defaultValues.policyNumber}` : 'Create Vehicle Policy'}
        subtitle="Complete Sri Lankan motor insurance policy details: Policyholder, RMV Vehicle Specs, Coverage & Premium"
        backHref="/admin/policies"
      />

      <Formik
        enableReinitialize
        initialValues={defaultValues}
        validationSchema={policySchema}
        onSubmit={async (values, { setSubmitting }) => {
          try {
            const payload = {
              ...values,
              policyholderId: values.policyholderId ? Number(values.policyholderId) : null,
              vehicleYear: Number(values.vehicleYear),
              engineCapacityCc: values.engineCapacityCc ? Number(values.engineCapacityCc) : null,
              coverAmount: Number(values.coverAmount),
              excessAmount: Number(values.excessAmount),
              annualPremium: values.annualPremium !== '' ? Number(values.annualPremium) : null,
              noClaimBonusPercent: values.noClaimBonusPercent !== '' ? Number(values.noClaimBonusPercent) : 0,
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
        {({ values, setFieldValue, isSubmitting }) => (
          <Form className="space-y-5 w-full">
            {/* Section 1: Policyholder Details */}
            <Card
              title="1. Policyholder & Account Linking"
              subtitle="Select an existing registered policyholder to auto-fill or create a new one"
              action={
                <Link to="/admin/policyholders/new?returnTo=/admin/policies/new">
                  <Button variant="secondary" size="sm">
                    <UserPlus className="w-3.5 h-3.5" /> New Policyholder
                  </Button>
                </Link>
              }
            >
              {policyholders.length === 0 && (
                <div className="mb-4 p-3.5 rounded-lg bg-amber-50 border border-amber-200 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs font-semibold text-amber-900">
                    No registered policyholders found in the system yet. Create a policyholder account first or enter holder details manually below.
                  </p>
                  <Link to="/admin/policyholders/new?returnTo=/admin/policies/new">
                    <Button size="sm">
                      <UserPlus className="w-3.5 h-3.5" /> Create Policyholder
                    </Button>
                  </Link>
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <FormInput label="Policy Number" name="policyNumber" disabled={isEdit} />
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                    Link Registered Policyholder (Optional)
                  </label>
                  <select
                    value={values.policyholderId}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFieldValue('policyholderId', val);
                      const found = policyholders.find((h) => String(h.id) === val);
                      if (found) {
                        setFieldValue('holderName', found.fullName || '');
                        setFieldValue('holderNic', found.nicNumber || '');
                        setFieldValue('holderPhone', found.phone || '');
                        setFieldValue('holderEmail', found.email || '');
                      }
                    }}
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-medium bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/15 outline-none"
                  >
                    <option value="">-- Manual / Link later by NIC --</option>
                    {policyholders.map((h) => (
                      <option key={h.id} value={h.id}>
                        {h.fullName} ({h.nicNumber || h.email})
                      </option>
                    ))}
                  </select>
                </div>
                <FormInput label="Policyholder Full Name" name="holderName" placeholder="Kamal Fernando" />
                <FormInput label="NIC / Business Reg No" name="holderNic" placeholder="199212345678" />
                <FormInput label="Phone Number" name="holderPhone" placeholder="+94771234567" />
                <FormInput label="Email Address" name="holderEmail" type="email" placeholder="kamal@example.com" />
                <div className="sm:col-span-2">
                  <FormInput label="Residential / Mailing Address" name="holderAddress" placeholder="No. 24, Galle Road, Colombo 03" />
                </div>
              </div>
            </Card>

            {/* Section 2: Vehicle Details (RMV / CR Book) */}
            <Card title="2. Vehicle Details (RMV / CR Book)" subtitle="Registration, chassis, engine, fuel, and technical specifications">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <FormInput label="Vehicle Registration No" name="vehicleRegNo" placeholder="WP CAB-1234" />
                <FormSelect label="Vehicle Type" name="vehicleType">
                  {vehicleTypes.map((v) => <option key={v.id} value={v.code}>{v.name}</option>)}
                </FormSelect>
                <FormInput label="Make / Manufacturer" name="vehicleMake" placeholder="Toyota" />
                <FormInput label="Model" name="vehicleModel" placeholder="Axio Hybrid" />
                <FormInput label="Year of Manufacture" name="vehicleYear" type="number" />
                <FormInput label="Chassis Number" name="chassisNumber" placeholder="NKE165-7012345" />
                <FormInput label="Engine Number" name="engineNumber" placeholder="1NZ-FE-884120" />
                <FormInput label="Vehicle Color" name="vehicleColor" placeholder="Pearl White" />
                <FormSelect label="Fuel Type" name="fuelType">
                  {FUEL_TYPES.map((f) => <option key={f} value={f}>{f}</option>)}
                </FormSelect>
                <FormInput label="Engine Capacity (CC)" name="engineCapacityCc" type="number" placeholder="1500" />
              </div>
            </Card>

            {/* Section 3: Coverage, Premium & Validity */}
            <Card title="3. Coverage, Premium & Validity Period" subtitle="Sum insured (Rs.), excess, annual premium, NCB %, and endorsements">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <FormSelect label="Cover Type" name="coverType">
                  {coverTypes.map((c) => <option key={c.id} value={c.code}>{c.name}</option>)}
                </FormSelect>
                <FormInput label="Sum Insured / Cover Limit (Rs.)" name="coverAmount" type="number" />
                <FormInput label="Policy Excess / Deductible (Rs.)" name="excessAmount" type="number" />
                <FormInput label="Annual Premium (Rs.)" name="annualPremium" type="number" placeholder="95000" />
                <FormInput label="No Claim Bonus — NCB (%)" name="noClaimBonusPercent" type="number" placeholder="20" />
                <FormInput label="Valid From (Start Date)" name="startDate" type="date" />
                <FormInput label="Valid To (Expiry Date)" name="endDate" type="date" />
                <FormSelect label="Policy Status" name="status">
                  {POLICY_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </FormSelect>
                <div className="sm:col-span-2 lg:col-span-4">
                  <FormTextarea
                    label="Special Conditions / Endorsements (Optional)"
                    name="specialConditions"
                    rows={2}
                    placeholder="e.g., Includes Windscreen Cover (Rs. 150,000), Natural Disaster / Flood Cover, SRCC & Terrorism..."
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-5 mt-5 border-t border-slate-100">
                <Button variant="secondary" onClick={() => navigate('/admin/policies')}>Cancel</Button>
                <Button type="submit" loading={isSubmitting} size="lg">
                  {isEdit ? 'Save Policy Changes' : 'Create Policy'}
                </Button>
              </div>
            </Card>
          </Form>
        )}
      </Formik>
    </div>
  );
}
