import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FieldArray, Form, Formik } from 'formik';
import { Plus, Trash2, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import { claimApi, estimateApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card } from '../../components/common/UI';
import { FormInput, FormSelect, FormTextarea } from '../../components/forms/FormikFields';
import PageTitleBanner from '../../components/layout/PageTitleBanner';
import { submitEstimateSchema } from '../../validations/schemas';
import { LINE_ITEM_CATEGORIES } from '../../utils/constants';
import { formatRs } from '../../utils/formatCurrency';

export default function SubmitEstimatePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [uploading, setUploading] = useState(false);

  return (
    <div className="space-y-5 w-full">
      <PageTitleBanner
        title="Submit Itemized Repair Estimate"
        subtitle="Provide a standardized parts, labour, and paint breakdown in Rs."
        backHref="/garage/requests"
      />
      <Card>
        <Formik
          initialValues={{
            estimatedDays: 5,
            notes: '',
            attachmentUrl: '',
            lineItems: [
              { category: 'PARTS', description: '', quantity: 1, unitPrice: '' },
            ],
          }}
          validationSchema={submitEstimateSchema}
          onSubmit={async (values, { setSubmitting }) => {
            try {
              await estimateApi.submitEstimate(id, {
                estimatedDays: Number(values.estimatedDays),
                notes: values.notes,
                attachmentUrl: values.attachmentUrl || null,
                lineItems: values.lineItems.map((li) => ({
                  category: li.category,
                  description: li.description,
                  quantity: Number(li.quantity),
                  unitPrice: Number(li.unitPrice),
                })),
              });
              toast.success('Repair estimate submitted!');
              navigate('/garage/requests');
            } catch (err) {
              toast.error(getErrorMessage(err));
            } finally {
              setSubmitting(false);
            }
          }}
        >
          {({ values, setFieldValue, isSubmitting }) => {
            const grandTotal = values.lineItems.reduce(
              (sum, li) => sum + (Number(li.quantity) || 0) * (Number(li.unitPrice) || 0),
              0
            );
            return (
              <Form className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                  <FormInput label="Estimated Repair Duration (Days)" name="estimatedDays" type="number" />
                  <div className="space-y-1.5">
                    <FormInput label="Supporting Quotation File (Optional)" name="attachmentUrl" placeholder="Upload quotation PDF/image below" />
                    <label className="inline-flex">
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        loading={uploading}
                        onClick={() => document.getElementById('quote-upload')?.click()}
                      >
                        <Upload className="h-3.5 w-3.5" /> Upload Quotation File
                      </Button>
                      <input
                        id="quote-upload"
                        type="file"
                        accept=".jpg,.jpeg,.png,.webp,.pdf,image/jpeg,image/png,image/webp,application/pdf"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          if (file.size > 10 * 1024 * 1024) {
                            toast.error('File exceeds 10 MB limit');
                            return;
                          }
                          setUploading(true);
                          try {
                            const doc = await claimApi.uploadDocument(id, file, 'ESTIMATE_DOC');
                            setFieldValue('attachmentUrl', doc.fileUrl);
                            toast.success('Quotation file uploaded!');
                          } catch (err) {
                            toast.error(getErrorMessage(err));
                          } finally {
                            setUploading(false);
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>

                <FieldArray name="lineItems">
                  {({ push, remove }) => (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-semibold text-slate-800">Itemized Breakdown</h3>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => push({ category: 'PARTS', description: '', quantity: 1, unitPrice: '' })}
                        >
                          <Plus className="h-3.5 w-3.5" /> Add Line Item
                        </Button>
                      </div>

                      {values.lineItems.map((item, idx) => (
                        <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200 items-end">
                          <div className="sm:col-span-3">
                            <FormSelect label="Category" name={`lineItems.${idx}.category`}>
                              {LINE_ITEM_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                            </FormSelect>
                          </div>
                          <div className="sm:col-span-4">
                            <FormInput label="Description" name={`lineItems.${idx}.description`} placeholder="Front bumper replacement" />
                          </div>
                          <div className="sm:col-span-2">
                            <FormInput label="Qty" name={`lineItems.${idx}.quantity`} type="number" />
                          </div>
                          <div className="sm:col-span-2">
                            <FormInput label="Unit (Rs.)" name={`lineItems.${idx}.unitPrice`} type="number" />
                          </div>
                          <div className="sm:col-span-1 flex justify-end">
                            {values.lineItems.length > 1 && (
                              <Button variant="ghost" size="sm" onClick={() => remove(idx)}>
                                <Trash2 className="h-4 w-4 text-rose-500" />
                              </Button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </FieldArray>

                <FormTextarea label="Notes / Warranty Details" name="notes" rows={2} />

                <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-200">
                  <div>
                    <span className="text-xs text-slate-500 uppercase font-semibold block">Estimated Grand Total</span>
                    <span className="text-2xl font-bold text-indigo-700">{formatRs(grandTotal)}</span>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="secondary" onClick={() => navigate('/garage/requests')}>Cancel</Button>
                    <Button type="submit" loading={isSubmitting} size="lg">Submit Estimate</Button>
                  </div>
                </div>
              </Form>
            );
          }}
        </Formik>
      </Card>
    </div>
  );
}
