import { Link, useNavigate } from 'react-router-dom';
import { Form, Formik } from 'formik';
import toast from 'react-hot-toast';
import AuthLayout from '../../layouts/AuthLayout';
import { FormInput } from '../../components/forms/FormikFields';
import { Button } from '../../components/common/UI';
import { registerSchema } from '../../validations/schemas';
import { useAuth } from '../../context/AuthContext';
import { getErrorMessage } from '../../api/axiosInstance';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  return (
    <AuthLayout title="Policyholder Registration" subtitle="Create your account to report and track claims">
      <Formik
        initialValues={{ fullName: '', email: '', phone: '', nicNumber: '', password: '' }}
        validationSchema={registerSchema}
        onSubmit={async (values, { setSubmitting }) => {
          try {
            await register(values);
            toast.success('Account created! Welcome to ClaimEase.');
            navigate('/dashboard', { replace: true });
          } catch (err) {
            toast.error(getErrorMessage(err, 'Registration failed'));
          } finally {
            setSubmitting(false);
          }
        }}
      >
        {({ isSubmitting }) => (
          <Form className="space-y-4">
            <FormInput label="Full Name" name="fullName" placeholder="Kamal Perera" />
            <FormInput label="Email Address" name="email" type="email" placeholder="kamal@example.com" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <FormInput label="Phone Number" name="phone" placeholder="+94771234567" />
              <FormInput label="NIC Number" name="nicNumber" placeholder="199512345678" />
            </div>
            <FormInput label="Password" name="password" type="password" placeholder="Minimum 6 characters" />
            <Button type="submit" loading={isSubmitting} className="w-full mt-2" size="lg">
              Create Account
            </Button>
          </Form>
        )}
      </Formik>

      <p className="text-center text-xs text-slate-500 mt-6">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-indigo-600 hover:text-indigo-700">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
