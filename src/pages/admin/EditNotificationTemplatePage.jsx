import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Form, Formik } from 'formik';
import * as Yup from 'yup';
import { Mail, MessageSquare, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, Card, Spinner } from '../../components/common/UI';
import { FormInput, FormTextarea } from '../../components/forms/FormikFields';
import PageTitleBanner from '../../components/layout/PageTitleBanner';

const PLACEHOLDERS = [
  '{customer_name}',
  '{claim_number}',
  '{vehicle_reg}',
  '{status}',
  '{amount}',
  '{reason}',
  '{assessor_name}',
  '{district}',
];

const schema = Yup.object({
  name: Yup.string().required('Template name is required'),
  smsBody: Yup.string().required('SMS message body is required'),
  emailSubject: Yup.string().required('Email subject is required'),
  emailBody: Yup.string().required('Email body is required'),
});

export default function EditNotificationTemplatePage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const channel = searchParams.get('channel') === 'email' ? 'email' : 'sms';
  const backUrl = channel === 'email' ? '/admin/notifications/email-templates' : '/admin/notifications/sms-templates';
  const navigate = useNavigate();

  const [template, setTemplate] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi
      .getTemplateById(id)
      .then(setTemplate)
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Spinner text="Loading template..." />;
  if (!template) return null;

  return (
    <div className="space-y-5 w-full">
      <PageTitleBanner
        title={`Edit ${channel === 'sms' ? 'SMS' : 'Email'} Template: ${template.name}`}
        subtitle={`Event Code: ${template.eventCode} — customize ${channel === 'sms' ? 'SMSGo message content' : 'SMTP email subject & body'}`}
        backHref={backUrl}
      />

      <div className="w-full">
        <Formik
          initialValues={{
            name: template.name || '',
            description: template.description || '',
            smsBody: template.smsBody || '',
            emailSubject: template.emailSubject || '',
            emailBody: template.emailBody || '',
            smsEnabled: Boolean(template.smsEnabled),
            emailEnabled: Boolean(template.emailEnabled),
          }}
          validationSchema={schema}
          onSubmit={async (values, { setSubmitting }) => {
            try {
              await adminApi.updateTemplate(id, values);
              toast.success(`${channel === 'sms' ? 'SMS' : 'Email'} template saved!`);
              navigate(backUrl);
            } catch (err) {
              toast.error(getErrorMessage(err));
            } finally {
              setSubmitting(false);
            }
          }}
        >
          {({ values, setFieldValue, isSubmitting }) => (
            <Form className="space-y-5">
              <Card title="Template Info & Dynamic Placeholders">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                  <FormInput label="Template Name" name="name" />
                  <FormInput label="Description" name="description" />
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                    Click any variable to copy
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {PLACEHOLDERS.map((ph) => (
                      <button
                        key={ph}
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(ph);
                          toast.success(`Copied ${ph}`);
                        }}
                        className="px-2.5 py-1 rounded-md bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-mono font-bold cursor-pointer"
                      >
                        {ph}
                      </button>
                    ))}
                  </div>
                </div>
              </Card>

              {channel === 'sms' ? (
                <Card
                  title="SMSGo Message Content"
                  subtitle="Sent via SMSGo HTTP Gateway (X-API-Key)"
                  action={
                    <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={values.smsEnabled}
                        onChange={(e) => setFieldValue('smsEnabled', e.target.checked)}
                      />
                      <MessageSquare className="w-3.5 h-3.5 text-emerald-600" /> SMS Enabled
                    </label>
                  }
                >
                  <FormTextarea label="SMS Message Body" name="smsBody" rows={4} />
                  <div className="flex flex-wrap items-center justify-between gap-2 mt-2">
                    <p
                      className={`text-[11px] font-bold ${
                        values.smsBody.length > 120
                          ? 'text-rose-600'
                          : values.smsBody.length > 105
                          ? 'text-amber-600'
                          : 'text-emerald-700'
                      }`}
                    >
                      Character count: <strong>{values.smsBody.length} / 120</strong>{' '}
                      {values.smsBody.length > 120
                        ? '(Exceeds 120-char compact SMS limit!)'
                        : '(Fits cleanly within 120-char single SMS)'}
                    </p>
                    <span className="text-[10px] text-slate-400">
                      Recommended prefix: [Step 1/6], [Step 2/6], [Action Needed] ... -ClaimEase
                    </span>
                  </div>
                </Card>
              ) : (
                <Card
                  title="SMTP Email Content"
                  subtitle="Sent asynchronously via SMTP Mail Server"
                  action={
                    <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={values.emailEnabled}
                        onChange={(e) => setFieldValue('emailEnabled', e.target.checked)}
                      />
                      <Mail className="w-3.5 h-3.5 text-blue-600" /> Email Enabled
                    </label>
                  }
                >
                  <div className="space-y-4">
                    <FormInput label="Email Subject" name="emailSubject" />
                    <FormTextarea label="Email Body" name="emailBody" rows={7} />
                  </div>
                </Card>
              )}

              <div className="flex justify-end gap-2.5">
                <Button variant="secondary" onClick={() => navigate(backUrl)}>
                  Cancel
                </Button>
                <Button type="submit" loading={isSubmitting} size="lg">
                  <Save className="w-4 h-4" /> Save {channel === 'sms' ? 'SMS' : 'Email'} Template
                </Button>
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
}
