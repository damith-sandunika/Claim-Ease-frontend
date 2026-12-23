import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Form, Formik } from 'formik';
import { AlertCircle, Crosshair, Image as ImageIcon, Trash2, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import { claimApi, policyApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card, Spinner } from '../../components/common/UI';
import { FormInput, FormSelect, FormTextarea } from '../../components/forms/FormikFields';
import LocationPickerMap from '../../components/map/LocationPickerMap';
import PageTitleBanner from '../../components/layout/PageTitleBanner';
import { createClaimSchema } from '../../validations/schemas';
import { SRI_LANKA_DISTRICTS } from '../../utils/sriLankaDistricts';

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);
const ALLOWED_EXT_REGEX = /\.(jpg|jpeg|png|webp)$/i;
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

function formatFileSize(bytes) {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function ReportAccidentPage() {
  const navigate = useNavigate();
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [photoItems, setPhotoItems] = useState([]);
  const [photoErrors, setPhotoErrors] = useState([]);

  useEffect(() => {
    policyApi
      .getMy()
      .then(setPolicies)
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    return () => {
      photoItems.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    };
  }, [photoItems]);

  const handlePhotoSelect = (e) => {
    const selected = Array.from(e.target.files || []);
    e.target.value = '';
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
    if (errors.length > 0) toast.error(errors[0]);
    if (accepted.length > 0) setPhotoItems((prev) => [...prev, ...accepted]);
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
        subtitle="Quickly share your vehicle, location, and accident photos — an assessor will be dispatched to the spot"
      />

      <Card title="Quick Accident Report">
        <Formik
          initialValues={{
            policyId: policies[0]?.id ? String(policies[0].id) : '',
            accidentDate: localNow,
            accidentLat: 6.9271,
            accidentLng: 79.8612,
            district: 'Colombo',
            locationAddress: '',
            description: '',
          }}
          validationSchema={createClaimSchema}
          onSubmit={async (values, { setSubmitting }) => {
            try {
              const claim = await claimApi.create({
                ...values,
                policyId: Number(values.policyId),
              });

              for (const item of photoItems) {
                try {
                  await claimApi.uploadDocument(claim.id, item.file, 'ACCIDENT_PHOTO');
                } catch (uploadErr) {
                  toast.error(`Photo "${item.file.name}" upload failed: ${getErrorMessage(uploadErr)}`);
                }
              }

              toast.success(`Claim ${claim.claimNumber} submitted!`);
              navigate(`/claims/${claim.id}`);
            } catch (err) {
              toast.error(getErrorMessage(err, 'Failed to submit claim'));
            } finally {
              setSubmitting(false);
            }
          }}
        >
          {({ values, setFieldValue, isSubmitting }) => (
            <Form className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <FormSelect label="Insured Vehicle / Policy" name="policyId">
                  <option value="">Select vehicle policy...</option>
                  {policies.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.vehicleRegNo} — {p.policyNumber} ({p.status})
                    </option>
                  ))}
                </FormSelect>

                <FormInput label="Accident Date & Time" name="accidentDate" type="datetime-local" />

                <FormSelect label="District (Sri Lanka)" name="district">
                  {SRI_LANKA_DISTRICTS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </FormSelect>
              </div>

              <FormInput
                label="Location / Landmark"
                name="locationAddress"
                placeholder="Near Galle Face Roundabout, Colombo 03"
              />

              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-semibold text-slate-700">
                    Pin Accident Location (Lat: {values.accidentLat}, Lng: {values.accidentLng})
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

              <FormTextarea
                label="Short Description (What Happened?)"
                name="description"
                rows={3}
                placeholder="Briefly describe what happened and visible damage..."
              />

              {/* Accident Photos with Strict Validation, Previews & Delete */}
              <div className="space-y-3">
                <label className="block text-xs font-bold text-slate-700">
                  Accident Photos
                </label>

                <label className="flex flex-col items-center justify-center p-5 border-2 border-dashed border-slate-300 rounded-lg hover:border-blue-400 hover:bg-blue-50/30 cursor-pointer bg-slate-50/70 transition-colors">
                  <Upload className="h-5 w-5 text-blue-600 mb-1.5" />
                  <span className="text-xs font-bold text-slate-700">
                    Click to attach accident photos
                  </span>
                  <span className="text-[11px] text-slate-500 mt-0.5">
                    Allowed: <strong>JPG, JPEG, PNG, WEBP</strong> • Max <strong>10 MB</strong> per image
                  </span>
                  <input
                    type="file"
                    multiple
                    accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={handlePhotoSelect}
                  />
                </label>

                {photoErrors.length > 0 && (
                  <div className="p-3 rounded-lg bg-rose-50 border border-rose-300 space-y-1">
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
                          className="relative rounded-lg border border-slate-200 bg-white overflow-hidden shadow-xs flex flex-col"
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

              <div className="flex justify-end gap-2.5 pt-2 border-t border-slate-100">
                <Button type="button" variant="secondary" onClick={() => navigate('/dashboard')}>Cancel</Button>
                <Button type="submit" loading={isSubmitting} size="lg">
                  Submit Accident Claim
                </Button>
              </div>
            </Form>
          )}
        </Formik>
      </Card>
    </div>
  );
}
