import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Form, Formik } from 'formik';
import { Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import { claimApi, estimateApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card } from '../../components/common/UI';
import { FormInput, FormTextarea } from '../../components/forms/FormikFields';
import PageTitleBanner from '../../components/layout/PageTitleBanner';
import { finalBillSchema } from '../../validations/schemas';

export default function SubmitFinalBillPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [uploading, setUploading] = useState(false);

  return (
    <div className="space-y-5 w-full">
      <PageTitleBanner
        title="Submit Final Repair Bill"
        subtitle="Upload the signed final garage invoice and submit the settlement amount (Rs.)"
        backHref="/garage/awarded"
      />
      <Card>
        <Formik
          initialValues={{ finalAmount: '', invoiceUrl: '', varianceNotes: '' }}
          validationSchema={finalBillSchema}
          onSubmit={async (values, { setSubmitting }) => {
            try {
              await estimateApi.submitFinalBill(id, {
                finalAmount: Number(values.finalAmount),
                invoiceUrl: values.invoiceUrl,
                varianceNotes: values.varianceNotes,
              });
              toast.success('Final bill submitted for payment!');
              navigate('/garage/requests');
            } catch (err) {
              toast.error(getErrorMessage(err));
            } finally {
              setSubmitting(false);
            }
          }}
        >
          {({ setFieldValue, isSubmitting }) => (
            <Form className="space-y-4">
              <FormInput label="Final Bill Amount (Rs.)" name="finalAmount" type="number" placeholder="145000" />
              <div className="space-y-2">
                <FormInput label="Final Invoice Document" name="invoiceUrl" placeholder="Upload signed invoice PDF/image below" />
                <label className="inline-flex">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    loading={uploading}
                    onClick={() => document.getElementById('invoice-upload')?.click()}
                  >
                    <Upload className="h-3.5 w-3.5" /> Upload Final Invoice
                  </Button>
                  <input
                    id="invoice-upload"
                    type="file"
                    accept="image/*,application/pdf"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setUploading(true);
                      try {
                        const doc = await claimApi.uploadDocument(id, file, 'FINAL_INVOICE');
                        setFieldValue('invoiceUrl', doc.fileUrl);
                        toast.success('Invoice uploaded!');
                      } catch (err) {
                        toast.error(getErrorMessage(err));
                      } finally {
                        setUploading(false);
                      }
                    }}
                  />
                </label>
              </div>
              <FormTextarea
                label="Variance Notes (Required if final bill exceeds approved estimate)"
                name="varianceNotes"
                rows={3}
              />
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="secondary" onClick={() => navigate('/garage/requests')}>Cancel</Button>
                <Button type="submit" variant="success" loading={isSubmitting}>Submit Final Bill</Button>
              </div>
            </Form>
          )}
        </Formik>
      </Card>
    </div>
  );
}
