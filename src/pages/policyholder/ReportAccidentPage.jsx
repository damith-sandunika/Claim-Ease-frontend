import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Form, Formik } from 'formik';
import { Crosshair, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import { claimApi, policyApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card, Spinner } from '../../components/common/UI';
import { FormInput, FormSelect, FormTextarea } from '../../components/forms/FormikFields';
import LocationPickerMap from '../../components/map/LocationPickerMap';
import PageTitleBanner from '../../components/layout/PageTitleBanner';
import { createClaimSchema } from '../../validations/schemas';
import { SRI_LANKA_DISTRICTS } from '../../utils/sriLankaDistricts';

export default function ReportAccidentPage() {
  const navigate = useNavigate();
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [files, setFiles] = useState([]);

  useEffect(() => {
    policyApi
      .getMy()
      .then(setPolicies)
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner text="Loading your vehicles..." />;

  return (
    <div className="space-y-4">
      <PageTitleBanner
        title="Report an Accident"
        subtitle="Pin the spot on the map and attach photos — the nearest available assessor will be dispatched automatically"
      />
      <div className="max-w-3xl mx-auto">
      <Card title="Accident Incident Form">
        <Formik
          initialValues={{
            policyId: policies[0]?.id ? String(policies[0].id) : '',
            accidentDate: new Date().toISOString().slice(0, 16),
            accidentLat: 6.9271,
            accidentLng: 79.8612,
            district: 'Colombo',
            locationAddress: '',
            description: '',
            policeReportNo: '',
          }}
          validationSchema={createClaimSchema}
          onSubmit={async (values, { setSubmitting }) => {
            try {
              const claim = await claimApi.create({
                ...values,
                policyId: Number(values.policyId),
              });
              for (const file of files) {
                try {
                  await claimApi.uploadDocument(claim.id, file, 'ACCIDENT_PHOTO');
                } catch (uploadErr) {
                  toast.error(`Photo "${file.name}" upload failed: ${getErrorMessage(uploadErr)}`);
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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormSelect label="Insured Vehicle / Policy" name="policyId">
                  <option value="">Select vehicle policy...</option>
                  {policies.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.vehicleRegNo} — {p.policyNumber} ({p.status})
                    </option>
                  ))}
                </FormSelect>

                <FormInput label="Accident Date & Time" name="accidentDate" type="datetime-local" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormSelect label="District (Sri Lanka)" name="district">
                  {SRI_LANKA_DISTRICTS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </FormSelect>
                <FormInput label="Police Report No (Optional)" name="policeReportNo" placeholder="e.g. PR-2026-441" />
              </div>

              <FormInput
                label="Location Address / Landmark"
                name="locationAddress"
                placeholder="Near Galle Face Roundabout, Colombo 03"
              />

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700">
                    Pin Accident Location on Map (Lat: {values.accidentLat}, Lng: {values.accidentLng})
                  </label>
                  <Button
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
                label="What Happened?"
                name="description"
                rows={4}
                placeholder="Describe the accident, damage to the vehicle, and any other parties involved..."
              />

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  Accident Photos / Documents (Uploaded to Cloudinary)
                </label>
                <label className="flex flex-col items-center justify-center p-5 border-2 border-dashed border-slate-300 rounded-xl hover:border-indigo-400 cursor-pointer bg-slate-50/70">
                  <Upload className="h-5 w-5 text-slate-400 mb-1.5" />
                  <span className="text-xs font-medium text-slate-600">
                    {files.length > 0 ? `${files.length} file(s) selected` : 'Click to attach JPEG, PNG, WEBP, or PDF (max 10 MB)'}
                  </span>
                  <input
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp,application/pdf"
                    className="hidden"
                    onChange={(e) => setFiles(Array.from(e.target.files || []))}
                  />
                </label>
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <Button variant="secondary" onClick={() => navigate('/dashboard')}>Cancel</Button>
                <Button type="submit" loading={isSubmitting} size="lg">
                  Submit Accident Claim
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
