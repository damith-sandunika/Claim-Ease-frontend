import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Form, Formik } from 'formik';
import { AlertCircle, Crosshair, Image as ImageIcon, Trash2, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import { claimApi, policyApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { useAuth } from '../../context/AuthContext';
import { Button, Card, Spinner } from '../../components/common/UI';
import { FormInput, FormSelect, FormTextarea } from '../../components/forms/FormikFields';
import LocationPickerMap from '../../components/map/LocationPickerMap';
import PageTitleBanner from '../../components/layout/PageTitleBanner';
import { createClaimSchema } from '../../validations/schemas';
import { SRI_LANKA_DISTRICTS } from '../../utils/sriLankaDistricts';

const ACCIDENT_TYPES = [
  'Collision with Another Vehicle',
  'Single Vehicle / Stationary Object',
  'Hit & Run',
  'Windscreen / Glass Damage',
  'Fire / Natural Disaster',
  'Theft / Attempted Theft',
  'Other',
];

const WEATHER_CONDITIONS = [
  'Clear / Dry',
  'Rainy / Wet Road',
  'Night / Low Visibility',
  'Foggy / Mist',
];

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);
const ALLOWED_EXT_REGEX = /\.(jpg|jpeg|png|webp)$/i;
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

function formatFileSize(bytes) {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function ReportAccidentPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [photoItems, setPhotoItems] = useState([]); // [{ id, file, previewUrl }]
  const [photoErrors, setPhotoErrors] = useState([]);

  useEffect(() => {
    policyApi
      .getMy()
      .then(setPolicies)
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  // Clean up object URLs on unmount
  useEffect(() => {
    return () => {
      photoItems.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    };
  }, [photoItems]);

  const handlePhotoSelect = (e) => {
    const selected = Array.from(e.target.files || []);
    e.target.value = ''; // allow re-selecting same file later
    if (selected.length === 0) return;

    const errors = [];
    const accepted = [];

    for (const file of selected) {
      const mimeOk = ALLOWED_MIME_TYPES.has((file.type || '').toLowerCase());
      const extOk = ALLOWED_EXT_REGEX.test(file.name || '');

      if (!mimeOk || !extOk) {
        errors.push(`"${file.name}" rejected: Only JPG, JPEG, PNG, and WEBP images are allowed.`);
        continue;
      }

      if (file.size > MAX_FILE_SIZE_BYTES) {
        errors.push(`"${file.name}" (${formatFileSize(file.size)}) rejected: Maximum allowed size is 10 MB.`);
        continue;
      }

      accepted.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        file,
        previewUrl: URL.createObjectURL(file),
      });
    }

    setPhotoErrors(errors);
    if (errors.length > 0) {
      toast.error(errors[0]);
    }
    if (accepted.length > 0) {
      setPhotoItems((prev) => [...prev, ...accepted]);
    }
  };

  const removePhoto = (itemId) => {
    setPhotoItems((prev) => {
      const target = prev.find((p) => p.id === itemId);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((p) => p.id !== itemId);
    });
  };

  if (loading) return <Spinner text="Loading your vehicles..." />;

  const localNow = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16);

  return (
    <div className="space-y-5 w-full">
      <PageTitleBanner
        title="Report an Accident"
        subtitle="Provide incident, driver, location, and photo details — the nearest available assessor will be dispatched automatically"
      />

      <Formik
        initialValues={{
          policyId: policies[0]?.id ? String(policies[0].id) : '',
          accidentDate: localNow,
          accidentType: ACCIDENT_TYPES[0],
          weatherCondition: WEATHER_CONDITIONS[0],
          driverName: user?.fullName || '',
          driverLicenseNo: '',
          driverPhone: user?.phone || '',
          vehicleDrivable: 'true',
          accidentLat: 6.9271,
          accidentLng: 79.8612,
          district: 'Colombo',
          locationAddress: '',
          policeStation: '',
          policeReportNo: '',
          injuriesReported: 'false',
          injuryDetails: '',
          thirdPartyInvolved: 'false',
          thirdPartyDetails: '',
          description: '',
        }}
        validationSchema={createClaimSchema}
        onSubmit={async (values, { setSubmitting }) => {
          try {
            const payload = {
              policyId: Number(values.policyId),
              accidentDate: values.accidentDate,
              accidentLat: values.accidentLat,
              accidentLng: values.accidentLng,
              district: values.district,
              locationAddress: values.locationAddress,
              description: values.description,
              policeReportNo: values.policeReportNo || null,
              policeStation: values.policeStation || null,
              accidentType: values.accidentType || null,
              weatherCondition: values.weatherCondition || null,
              driverName: values.driverName || null,
              driverLicenseNo: values.driverLicenseNo || null,
              driverPhone: values.driverPhone || null,
              vehicleDrivable: values.vehicleDrivable === 'true',
              injuriesReported: values.injuriesReported === 'true',
              injuryDetails: values.injuriesReported === 'true' ? values.injuryDetails || null : null,
              thirdPartyInvolved: values.thirdPartyInvolved === 'true',
              thirdPartyDetails: values.thirdPartyInvolved === 'true' ? values.thirdPartyDetails || null : null,
            };

            const claim = await claimApi.create(payload);

            for (const item of photoItems) {
              try {
                await claimApi.uploadDocument(claim.id, item.file, 'ACCIDENT_PHOTO');
              } catch (uploadErr) {
                toast.error(`Photo "${item.file.name}" upload failed: ${getErrorMessage(uploadErr)}`);
              }
            }

            toast.success(`Claim ${claim.claimNumber} submitted successfully!`);
            navigate(`/claims/${claim.id}`);
          } catch (err) {
            toast.error(getErrorMessage(err, 'Failed to submit claim'));
          } finally {
            setSubmitting(false);
          }
        }}
      >
        {({ values, setFieldValue, isSubmitting }) => (
          <Form className="space-y-5 w-full">
            {/* Section 1: Vehicle & Incident Overview */}
            <Card title="1. Vehicle & Incident Details" subtitle="Select the insured vehicle and when/how the accident occurred">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="sm:col-span-2">
                  <FormSelect label="Insured Vehicle / Policy" name="policyId">
                    <option value="">Select vehicle policy...</option>
                    {policies.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.vehicleRegNo} — {p.policyNumber} ({p.status})
                      </option>
                    ))}
                  </FormSelect>
                </div>
                <FormInput label="Accident Date & Time" name="accidentDate" type="datetime-local" />
                <FormSelect label="Weather / Road Condition" name="weatherCondition">
                  {WEATHER_CONDITIONS.map((w) => (
                    <option key={w} value={w}>{w}</option>
                  ))}
                </FormSelect>
                <div className="sm:col-span-2">
                  <FormSelect label="Type of Accident" name="accidentType">
                    {ACCIDENT_TYPES.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </FormSelect>
                </div>
                <div className="sm:col-span-2">
                  <FormSelect label="Is the Vehicle Drivable?" name="vehicleDrivable">
                    <option value="true">Yes — Vehicle can be driven safely</option>
                    <option value="false">No — Immobilized / Needs towing</option>
                  </FormSelect>
                </div>
              </div>
            </Card>

            {/* Section 2: Driver Details */}
            <Card title="2. Driver Details at Time of Accident" subtitle="Details of the person who was driving when the incident occurred">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <FormInput label="Driver's Full Name" name="driverName" placeholder="Full name of driver" />
                <FormInput label="Driving License Number" name="driverLicenseNo" placeholder="e.g. B1234567" />
                <FormInput label="Driver Contact Phone" name="driverPhone" placeholder="+94771234567" />
              </div>
            </Card>

            {/* Section 3: Location & Map */}
            <Card title="3. Accident Location & GPS Pin" subtitle="Select the district, enter the nearest landmark, and pin the exact spot">
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <FormSelect label="District (Sri Lanka)" name="district">
                    {SRI_LANKA_DISTRICTS.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </FormSelect>
                  <div className="sm:col-span-2">
                    <FormInput
                      label="Exact Location / Landmark"
                      name="locationAddress"
                      placeholder="Near Galle Face Roundabout, Colombo 03"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="text-xs font-semibold text-slate-700">
                      Pin Accident Location on Map (Lat: {values.accidentLat}, Lng: {values.accidentLng})
                    </label>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        if (!navigator.geolocation) {
                          toast.error('Geolocation not supported by your browser');
                          return;
                        }
                        navigator.geolocation.getCurrentPosition(
                          (pos) => {
                            setFieldValue('accidentLat', Number(pos.coords.latitude.toFixed(6)));
                            setFieldValue('accidentLng', Number(pos.coords.longitude.toFixed(6)));
                            toast.success('GPS coordinates captured');
                          },
                          () => toast.error('Unable to fetch current GPS location')
                        );
                      }}
                    >
                      <Crosshair className="h-3.5 w-3.5" /> Use My GPS
                    </Button>
                  </div>
                  <LocationPickerMap
                    lat={values.accidentLat}
                    lng={values.accidentLng}
                    onChange={(lat, lng) => {
                      setFieldValue('accidentLat', lat);
                      setFieldValue('accidentLng', lng);
                    }}
                  />
                </div>
              </div>
            </Card>

            {/* Section 4: Police, Injuries, Third-Party & Description */}
            <Card title="4. Police Report, Injuries & Incident Description" subtitle="Additional details required for motor insurance claim assessment">
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <FormInput label="Police Station (Optional)" name="policeStation" placeholder="e.g. Fort Police Station" />
                  <FormInput label="Police Entry / Report No (Optional)" name="policeReportNo" placeholder="e.g. CIB 112/2026" />
                  <FormSelect label="Was Anyone Injured?" name="injuriesReported">
                    <option value="false">No Injuries</option>
                    <option value="true">Yes — Injuries Reported</option>
                  </FormSelect>
                  <FormSelect label="Third-Party Vehicle / Property Involved?" name="thirdPartyInvolved">
                    <option value="false">No Third Party</option>
                    <option value="true">Yes — Third Party Involved</option>
                  </FormSelect>
                </div>

                {values.injuriesReported === 'true' && (
                  <FormTextarea
                    label="Injury Details"
                    name="injuryDetails"
                    rows={2}
                    placeholder="Briefly describe who was injured and whether hospital treatment was required..."
                  />
                )}

                {values.thirdPartyInvolved === 'true' && (
                  <FormTextarea
                    label="Third-Party Vehicle / Property Details"
                    name="thirdPartyDetails"
                    rows={2}
                    placeholder="Third-party vehicle registration number, owner name/contact, or damaged property..."
                  />
                )}

                <FormTextarea
                  label="Detailed Description of What Happened"
                  name="description"
                  rows={4}
                  placeholder="Explain clearly how the accident happened and which parts of your vehicle are damaged..."
                />
              </div>
            </Card>

            {/* Section 5: Accident Photos with Strict Validation, Previews & Delete */}
            <Card
              title="5. Accident Scene & Damage Photos"
              subtitle="Attach clear photos of the damaged vehicle and accident scene (JPG, JPEG, PNG, WEBP only • Max 10 MB per image)"
            >
              <div className="space-y-4">
                <label className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-slate-300 rounded-lg hover:border-blue-400 hover:bg-blue-50/30 cursor-pointer bg-slate-50/70 transition-colors">
                  <Upload className="h-6 w-6 text-blue-600 mb-2" />
                  <span className="text-sm font-bold text-slate-700">
                    Click to select accident photos
                  </span>
                  <span className="text-xs text-slate-500 mt-1">
                    Allowed formats: <strong>JPG, JPEG, PNG, WEBP</strong> • Maximum size: <strong>10 MB</strong> per image
                  </span>
                  <input
                    type="file"
                    multiple
                    accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={handlePhotoSelect}
                  />
                </label>

                {/* Clear Validation Error Box */}
                {photoErrors.length > 0 && (
                  <div className="p-3.5 rounded-lg bg-rose-50 border border-rose-300 space-y-1">
                    <div className="flex items-center gap-2 text-xs font-extrabold text-rose-800">
                      <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                      Some files could not be added:
                    </div>
                    <ul className="list-disc pl-6 text-xs text-rose-700 space-y-0.5">
                      {photoErrors.map((err, idx) => (
                        <li key={idx}>{err}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Uploaded / Queued Photo Previews with Delete */}
                {photoItems.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-bold text-slate-600 flex items-center gap-1.5">
                      <ImageIcon className="w-3.5 h-3.5 text-blue-600" />
                      Selected Photos ({photoItems.length})
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                      {photoItems.map((item) => (
                        <div
                          key={item.id}
                          className="group relative rounded-lg border border-slate-200 bg-white overflow-hidden shadow-xs flex flex-col"
                        >
                          <div className="aspect-4/3 bg-slate-100 overflow-hidden">
                            <img
                              src={item.previewUrl}
                              alt={item.file.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => removePhoto(item.id)}
                            title="Remove photo"
                            aria-label={`Remove ${item.file.name}`}
                            className="absolute top-1.5 right-1.5 p-1.5 rounded-md bg-rose-600/90 hover:bg-rose-700 text-white shadow-sm cursor-pointer transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                          <div className="p-2 border-t border-slate-100">
                            <p className="text-[11px] font-semibold text-slate-800 truncate" title={item.file.name}>
                              {item.file.name}
                            </p>
                            <p className="text-[10px] text-slate-400">{formatFileSize(item.file.size)}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </Card>

            <div className="flex justify-end gap-2.5 pt-1">
              <Button type="button" variant="secondary" onClick={() => navigate('/dashboard')}>Cancel</Button>
              <Button type="submit" loading={isSubmitting} size="lg">
                Submit Accident Claim
              </Button>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
}
