import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Form, Formik } from 'formik';
import { Camera, Mail, MapPin, Phone, Trash2, UserCheck, UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminApi, masterDataApi, policyApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card, Modal, Spinner } from '../../components/common/UI';
import { FormInput, FormSelect, FormTextarea } from '../../components/forms/FormikFields';
import PageTitleBanner from '../../components/layout/PageTitleBanner';
import { policySchema, registerSchema } from '../../validations/schemas';
import { POLICY_STATUSES } from '../../utils/constants';

const FUEL_TYPES = ['PETROL', 'DIESEL', 'HYBRID', 'ELECTRIC', 'OTHER'];
const VEHICLE_ANGLES = [
  { key: 'FRONT', label: 'Front View', hint: 'Front bumper, grille & windscreen' },
  { key: 'REAR', label: 'Rear View', hint: 'Rear bumper, boot & tail lamps' },
  { key: 'LEFT', label: 'Left Side', hint: 'Left fenders, doors & mirror' },
  { key: 'RIGHT', label: 'Right Side', hint: 'Right fenders, doors & mirror' },
];

export default function PolicyFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [initial, setInitial] = useState(null);
  const [vehicleTypes, setVehicleTypes] = useState([]);
  const [coverTypes, setCoverTypes] = useState([]);
  const [policyholders, setPolicyholders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [createHolderOpen, setCreateHolderOpen] = useState(false);
  const [baselinePhotos, setBaselinePhotos] = useState([]);
  const [baselineByAngle, setBaselineByAngle] = useState({});
  const [pendingAngleFiles, setPendingAngleFiles] = useState({});
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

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
          setBaselinePhotos(p.vehiclePhotoUrls || []);
          setBaselineByAngle(p.baselinePhotosByAngle || {});
        }
      })
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  if (loading) return <Spinner text="Loading policy form..." />;

  const defaultValues = initial || {
    policyNumber: '',
    policyholderId: '',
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
        subtitle="Select or quick-create a Policyholder, then enter RMV Vehicle Specs, Coverage & Premium"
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
              policyNumber: values.policyNumber?.trim() || null,
              policyholderId: Number(values.policyholderId),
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
              const created = await policyApi.create(payload);
              const queuedEntries = Object.entries(pendingAngleFiles).filter(([, item]) => item?.file);
              if (queuedEntries.length > 0 && created?.id) {
                for (const [angle, item] of queuedEntries) {
                  try {
                    await policyApi.uploadPhoto(created.id, item.file, angle);
                  } catch {
                    // keep going for remaining angles
                  }
                }
                toast.success(`Policy created with ${queuedEntries.length} baseline vehicle photo(s)!`);
              } else {
                toast.success('Policy created!');
              }
            }
            navigate('/admin/policies');
          } catch (err) {
            toast.error(getErrorMessage(err));
          } finally {
            setSubmitting(false);
          }
        }}
      >
        {({ values, setFieldValue, isSubmitting }) => {
          const selectedHolder = policyholders.find((h) => String(h.id) === String(values.policyholderId));
          return (
            <>
              <Form className="space-y-5 w-full">
                {/* Section 1: Policyholder Selection (Details pulled directly from Policyholder) */}
                <Card
                  title="1. Policyholder Selection"
                  subtitle="Pick an existing policyholder or quick-create one right here — their contact details are linked automatically"
                  action={
                    <Button variant="secondary" size="sm" onClick={() => setCreateHolderOpen(true)}>
                      <UserPlus className="w-3.5 h-3.5" /> Quick Create Policyholder
                    </Button>
                  }
                >
                  {policyholders.length === 0 && (
                    <div className="mb-4 p-3.5 rounded-lg bg-amber-50 border border-amber-200 flex flex-wrap items-center justify-between gap-3">
                      <p className="text-xs font-semibold text-amber-900">
                        No policyholders exist in the system yet. Create one now to assign this policy.
                      </p>
                      <Button size="sm" onClick={() => setCreateHolderOpen(true)}>
                        <UserPlus className="w-3.5 h-3.5" /> Create Policyholder
                      </Button>
                    </div>
                  )}

                  <div className={`grid grid-cols-1 ${isEdit ? 'sm:grid-cols-2 lg:grid-cols-3' : ''} gap-4`}>
                    {isEdit && (
                      <FormInput label="Policy Number" name="policyNumber" disabled />
                    )}
                    <div className={isEdit ? 'sm:col-span-2' : 'w-full'}>
                      <FormSelect label="Select Policyholder" name="policyholderId">
                        <option value="">-- Choose a registered policyholder --</option>
                        {policyholders.map((h) => (
                          <option key={h.id} value={h.id}>
                            {h.fullName} — NIC: {h.nicNumber || 'N/A'} ({h.phone})
                          </option>
                        ))}
                      </FormSelect>
                    </div>
                  </div>

                  {/* Auto-populated read-only policyholder details preview */}
                  {selectedHolder && (
                    <div className="mt-4 p-4 rounded-lg bg-blue-50/60 border border-blue-200/80 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                      <div className="flex items-start gap-2">
                        <UserCheck className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                        <div>
                          <span className="text-[10px] font-bold uppercase text-slate-500 block">Policyholder & NIC</span>
                          <strong className="text-slate-900 block">{selectedHolder.fullName}</strong>
                          <span className="font-mono text-slate-600">{selectedHolder.nicNumber || '—'}</span>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <Phone className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                        <div>
                          <span className="text-[10px] font-bold uppercase text-slate-500 block">Phone</span>
                          <strong className="text-slate-900">{selectedHolder.phone || '—'}</strong>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <Mail className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                        <div>
                          <span className="text-[10px] font-bold uppercase text-slate-500 block">Email</span>
                          <strong className="text-slate-900 break-all">{selectedHolder.email || '—'}</strong>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <MapPin className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                        <div>
                          <span className="text-[10px] font-bold uppercase text-slate-500 block">Address</span>
                          <strong className="text-slate-900">{selectedHolder.address || 'Not provided'}</strong>
                        </div>
                      </div>
                    </div>
                  )}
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
                <Card
                  title="3. Coverage, Premium & Validity Period"
                  subtitle="Define insurance cover type, vehicle value, customer excess, yearly premium, and active dates"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <FormSelect
                      label="Cover Type"
                      name="coverType"
                      helper="Full insurance (Comprehensive) or Third-Party only"
                    >
                      {coverTypes.map((c) => <option key={c.id} value={c.code}>{c.name}</option>)}
                    </FormSelect>
                    <FormInput
                      label="Vehicle Insured Value (Rs.)"
                      name="coverAmount"
                      type="number"
                      placeholder="5000000"
                      helper="Market value — max payout on total loss or theft"
                    />
                    <FormInput
                      label="Customer Excess / Deductible (Rs.)"
                      name="excessAmount"
                      type="number"
                      placeholder="25000"
                      helper="Amount the customer pays out-of-pocket per claim"
                    />
                    <FormInput
                      label="Annual Premium (Rs.)"
                      name="annualPremium"
                      type="number"
                      placeholder="95000"
                      helper="Total yearly insurance fee paid by the customer"
                    />
                    <FormInput
                      label="No Claim Bonus — NCB (%)"
                      name="noClaimBonusPercent"
                      type="number"
                      placeholder="0"
                      helper="Renewal discount % for claim-free years (0% if new)"
                    />
                    <FormInput
                      label="Valid From (Start Date)"
                      name="startDate"
                      type="date"
                      helper="Date this policy coverage begins"
                    />
                    <FormInput
                      label="Valid To (Expiry Date)"
                      name="endDate"
                      type="date"
                      helper="Date this policy expires (usually 1 year later)"
                    />
                    <FormSelect
                      label="Policy Status"
                      name="status"
                      helper="Only ACTIVE policies can submit new claims"
                    >
                      {POLICY_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </FormSelect>
                    <div className="sm:col-span-2 lg:col-span-4">
                      <FormTextarea
                        label="Extra Covers / Special Conditions (Optional)"
                        name="specialConditions"
                        rows={2}
                        placeholder="e.g., Includes Windscreen Cover (Rs. 150,000), Natural Disaster / Flood Cover, SRCC & Terrorism..."
                        helper="List any optional add-on covers or special policy terms included with this policy"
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

                {/* Section 4: Pre-Inspection Vehicle Baseline Photos (Works on BOTH Create & Edit!) */}
                <Card
                  title="4. Vehicle Original Baseline Photos (Front, Rear, Left & Right)"
                  subtitle="Upload original vehicle photos during policy creation or editing so AI Vision can compare Before vs After accident damage"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {VEHICLE_ANGLES.map(({ key, label, hint }) => {
                      const existingUrl = baselineByAngle[key];
                      const pendingItem = pendingAngleFiles[key];
                      const previewUrl = pendingItem?.previewUrl || existingUrl;
                      return (
                        <div key={key} className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 flex flex-col justify-between gap-2.5">
                          <div>
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-extrabold text-slate-900">{label}</span>
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                                {key}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500 mt-0.5">{hint}</p>
                          </div>

                          {previewUrl ? (
                            <div className="relative rounded-md overflow-hidden border border-slate-200 bg-white">
                              <img src={previewUrl} alt={label} className="w-full h-32 object-cover" />
                              <button
                                type="button"
                                onClick={async () => {
                                  if (pendingItem) {
                                    setPendingAngleFiles((prev) => {
                                      const next = { ...prev };
                                      delete next[key];
                                      return next;
                                    });
                                    return;
                                  }
                                  if (isEdit && existingUrl) {
                                    try {
                                      const updated = await policyApi.removePhoto(id, existingUrl);
                                      setBaselinePhotos(updated.vehiclePhotoUrls || []);
                                      setBaselineByAngle(updated.baselinePhotosByAngle || {});
                                      toast.success(`${label} photo removed`);
                                    } catch (err) {
                                      toast.error(getErrorMessage(err));
                                    }
                                  }
                                }}
                                className="absolute top-1.5 right-1.5 p-1.5 rounded-md bg-rose-600 text-white opacity-90 hover:opacity-100 cursor-pointer"
                                title="Remove photo"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <div className="h-32 rounded-md border border-dashed border-slate-300 bg-white flex flex-col items-center justify-center text-slate-400 text-[11px]">
                              <Camera className="w-5 h-5 mb-1 text-slate-400" />
                              No {label}
                            </div>
                          )}

                          <label className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-bold cursor-pointer transition-colors">
                            <Camera className="w-3.5 h-3.5" />
                            {uploadingPhoto ? 'Uploading...' : previewUrl ? `Replace ${label}` : `Upload ${label}`}
                            <input
                              type="file"
                              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                              className="hidden"
                              disabled={uploadingPhoto}
                              onChange={async (e) => {
                                const file = e.target.files?.[0];
                                e.target.value = '';
                                if (!file) return;
                                if (file.size > 10 * 1024 * 1024) {
                                  toast.error('Photo must be under 10 MB');
                                  return;
                                }
                                if (isEdit) {
                                  setUploadingPhoto(true);
                                  try {
                                    const updated = await policyApi.uploadPhoto(id, file, key);
                                    setBaselinePhotos(updated.vehiclePhotoUrls || []);
                                    setBaselineByAngle(updated.baselinePhotosByAngle || {});
                                    toast.success(`${label} baseline photo uploaded`);
                                  } catch (err) {
                                    toast.error(getErrorMessage(err));
                                  } finally {
                                    setUploadingPhoto(false);
                                  }
                                } else {
                                  const preview = URL.createObjectURL(file);
                                  setPendingAngleFiles((prev) => ({
                                    ...prev,
                                    [key]: { file, previewUrl: preview },
                                  }));
                                  toast.success(`${label} ready — will upload on Create Policy`);
                                }
                              }}
                            />
                          </label>
                        </div>
                      );
                    })}
                  </div>
                </Card>
              </Form>

              {/* Inline Quick Create Policyholder Popup Modal */}
              <Modal
                open={createHolderOpen}
                onClose={() => setCreateHolderOpen(false)}
                title="Quick Create Policyholder"
                maxWidth="max-w-xl"
              >
                <Formik
                  initialValues={{ fullName: '', nicNumber: '', phone: '', email: '', address: '', password: '' }}
                  validationSchema={registerSchema}
                  onSubmit={async (holderValues, { setSubmitting }) => {
                    try {
                      const created = await adminApi.createUser({ ...holderValues, role: 'POLICYHOLDER' });
                      const updatedList = await adminApi.listPolicyholders();
                      setPolicyholders(updatedList || []);
                      setFieldValue('policyholderId', String(created.id));
                      toast.success(`Policyholder "${created.fullName}" created and selected!`);
                      setCreateHolderOpen(false);
                    } catch (err) {
                      toast.error(getErrorMessage(err));
                    } finally {
                      setSubmitting(false);
                    }
                  }}
                >
                  {({ isSubmitting: creating }) => (
                    <Form className="space-y-3.5">
                      <FormInput label="Policyholder Full Name" name="fullName" placeholder="Kamal Fernando" />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <FormInput label="NIC / Business Reg No" name="nicNumber" placeholder="199212345678" />
                        <FormInput label="Phone Number" name="phone" placeholder="+94771234567" />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <FormInput label="Email Address" name="email" type="email" placeholder="kamal@example.com" />
                        <FormInput label="Portal Password" name="password" type="password" placeholder="Min 6 characters" />
                      </div>
                      <FormInput label="Residential / Mailing Address" name="address" placeholder="No. 24, Galle Road, Colombo 03" />
                      <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                        <Button variant="secondary" onClick={() => setCreateHolderOpen(false)}>Cancel</Button>
                        <Button type="submit" loading={creating}>Create & Select Policyholder</Button>
                      </div>
                    </Form>
                  )}
                </Formik>
              </Modal>
            </>
          );
        }}
      </Formik>
    </div>
  );
}
