import { Link, useNavigate } from 'react-router-dom';
import { Form, Formik } from 'formik';
import toast from 'react-hot-toast';
import AuthLayout from '../../layouts/AuthLayout';
import { FormInput } from '../../components/forms/FormikFields';
import { Button } from '../../components/common/UI';
import { loginSchema } from '../../validations/schemas';
import { useAuth } from '../../context/AuthContext';
import { getErrorMessage } from '../../api/axiosInstance';
import { ROLE_HOME } from '../../utils/constants';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to access your ClaimEase portal">
      <Formik
        initialValues={{ email: '', password: '' }}
        validationSchema={loginSchema}
        onSubmit={async (values, { setSubmitting }) => {
          try {
            const user = await login(values);
            toast.success(`Welcome back, ${user.fullName}`);
            navigate(ROLE_HOME[user.role] || '/dashboard', { replace: true });
          } catch (err) {
            toast.error(getErrorMessage(err, 'Invalid email or password'));
          } finally {
            setSubmitting(false);
          }
        }}
      >
        {({ isSubmitting }) => (
          <Form className="space-y-4">
            <FormInput label="Email Address" name="email" type="email" placeholder="you@example.com" />
            <FormInput label="Password" name="password" type="password" placeholder="••••••••" />
            <Button type="submit" loading={isSubmitting} className="w-full mt-2" size="lg">
              Sign In
            </Button>
          </Form>
        )}
      </Formik>

      <p className="text-center text-xs text-slate-500 mt-6">
        Are you a policyholder without an account?{' '}
        <Link to="/register" className="font-semibold text-indigo-600 hover:text-indigo-700">
          Register here
        </Link>
      </p>
    </AuthLayout>
  );
}
