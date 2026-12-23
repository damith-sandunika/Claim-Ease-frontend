import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Form, Formik } from 'formik';
import * as Yup from 'yup';
import toast from 'react-hot-toast';
import { masterDataApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card, Spinner } from '../../components/common/UI';
import { FormInput, FormTextarea } from '../../components/forms/FormikFields';
import PageTitleBanner from '../../components/layout/PageTitleBanner';

const schema = Yup.object({
  code: Yup.string().min(2, 'Min 2 chars').required('Code is required'),
  name: Yup.string().min(2, 'Min 2 chars').required('Display name is required'),
});

export default function MasterTypeFormPage({ kind }) {
  const isVehicle = kind === 'vehicle';
  const basePath = isVehicle ? '/admin/vehicle-types' : '/admin/cover-types';
  const label = isVehicle ? 'Vehicle Type' : 'Cover Type';
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [initial, setInitial] = useState(null);
  const [loading, setLoading] = useState(isEdit);

  useEffect(() => {
    if (!isEdit) return;
    const req = isVehicle ? masterDataApi.getVehicleTypeById(id) : masterDataApi.getCoverTypeById(id);
    req
      .then((item) =>
        setInitial({
          code: item.code || '',
          name: item.name || '',
          description: item.description || '',
          isActive: Boolean(item.isActive),
        })
      )
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id, isEdit, isVehicle]);

  if (loading) return <Spinner text={`Loading ${label.toLowerCase()}...`} />;

  return (
    <div className="space-y-5">
      <PageTitleBanner
        title={isEdit ? `Edit ${label}` : `Add New ${label}`}
        subtitle={`Customize ${label.toLowerCase()}s dynamically without code changes`}
        backHref={basePath}
      />

      <div className="max-w-2xl mx-auto">
        <Card title={`${label} Details`}>
          <Formik
            enableReinitialize
            initialValues={initial || { code: '', name: '', description: '', isActive: true }}
            validationSchema={schema}
            onSubmit={async (values, { setSubmitting }) => {
              try {
                if (isEdit) {
                  isVehicle
                    ? await masterDataApi.updateVehicleType(id, values)
                    : await masterDataApi.updateCoverType(id, values);
                  toast.success(`${label} updated!`);
                } else {
                  isVehicle
                    ? await masterDataApi.createVehicleType(values)
                    : await masterDataApi.createCoverType(values);
                  toast.success(`${label} created!`);
                }
                navigate(basePath);
              } catch (err) {
                toast.error(getErrorMessage(err));
              } finally {
                setSubmitting(false);
              }
            }}
          >
            {({ values, setFieldValue, isSubmitting }) => (
              <Form className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormInput
                    label="Code (Unique)"
                    name="code"
                    disabled={isEdit}
                    placeholder={isVehicle ? 'ELECTRIC_CAR' : 'FULL_OPTION_PLUS'}
                  />
                  <FormInput
                    label="Display Name"
                    name="name"
                    placeholder={isVehicle ? 'Electric Vehicle' : 'Full Option Plus'}
                  />
                </div>
                <FormTextarea label="Description" name="description" rows={3} />
                <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={values.isActive}
                    onChange={(e) => setFieldValue('isActive', e.target.checked)}
                  />
                  Active (visible in policy & filter dropdowns)
                </label>
                <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
                  <Button variant="secondary" onClick={() => navigate(basePath)}>Cancel</Button>
                  <Button type="submit" loading={isSubmitting}>
                    {isEdit ? `Save ${label}` : `Create ${label}`}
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
