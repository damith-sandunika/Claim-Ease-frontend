import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Form, Formik } from 'formik';
import { ArrowRight, Eye, EyeOff, Lock, Mail, Zap } from 'lucide-react';
import toast from 'react-hot-toast';
import AuthLayout from '../../layouts/AuthLayout';
import { loginSchema } from '../../validations/schemas';
import { useAuth } from '../../context/AuthContext';
import { getErrorMessage } from '../../api/axiosInstance';
import { ROLE_HOME } from '../../utils/constants';

const DEMO_ACCOUNTS = [
  { label: 'Admin', email: 'admin@claimease.lk', password: 'Admin@123', badge: 'bg-slate-900 text-white' },
  { label: 'Claims Manager', email: 'manager@claimease.lk', password: 'Password@123', badge: 'bg-indigo-600 text-white' },
  { label: 'Claims Officer', email: 'officer@claimease.lk', password: 'Password@123', badge: 'bg-blue-600 text-white' },
  { label: 'Field Officer', email: 'field.officer@claimease.lk', password: 'Password@123', badge: 'bg-emerald-600 text-white' },
  { label: 'Garage', email: 'garage@claimease.lk', password: 'Password@123', badge: 'bg-amber-600 text-white' },
  { label: 'Policyholder', email: 'customer@claimease.lk', password: 'Password@123', badge: 'bg-sky-600 text-white' },
];

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [quickLoading, setQuickLoading] = useState(null);

  const handleQuickLogin = async (acc, setFieldValue) => {
    setFieldValue('email', acc.email);
    setFieldValue('password', acc.password);
    setQuickLoading(acc.email);
    try {
      const user = await login({ email: acc.email, password: acc.password });
      toast.success(`Signed in as ${acc.label} (${user.fullName})`);
      navigate(ROLE_HOME[user.role] || '/dashboard', { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Quick login failed'));
    } finally {
      setQuickLoading(null);
    }
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to your account to continue">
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
        {({ values, errors, touched, handleChange, handleBlur, setFieldValue, isSubmitting }) => (
          <Form className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Email Address
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-600 transition-colors">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={values.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="you@example.com"
                  className={`block w-full pl-10 pr-4 py-3 border ${
                    touched.email && errors.email
                      ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20'
                      : 'border-slate-200 focus:border-indigo-600 focus:ring-indigo-600/15'
                  } rounded-lg bg-white/80 hover:bg-white focus:bg-white focus:ring-4 text-sm font-semibold text-slate-900 transition-all duration-200 outline-none shadow-sm`}
                />
              </div>
              {touched.email && errors.email && (
                <p className="mt-1.5 text-xs text-red-600 font-bold">{errors.email}</p>
              )}
            </div>

            <div>
              <label htmlFor="password" className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Password
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-600 transition-colors">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={values.password}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="••••••••"
                  className={`block w-full pl-10 pr-11 py-3 border ${
                    touched.password && errors.password
                      ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20'
                      : 'border-slate-200 focus:border-indigo-600 focus:ring-indigo-600/15'
                  } rounded-lg bg-white/80 hover:bg-white focus:bg-white focus:ring-4 text-sm font-semibold text-slate-900 transition-all duration-200 outline-none shadow-sm`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {touched.password && errors.password && (
                <p className="mt-1.5 text-xs text-red-600 font-bold">{errors.password}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting || Boolean(quickLoading)}
              className="w-full mt-2 py-3 px-4 rounded-xl bg-gradient-to-r from-blue-700 to-indigo-600 hover:from-blue-800 hover:to-indigo-700 text-white font-bold text-sm shadow-lg shadow-blue-600/25 hover:shadow-xl transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? 'Signing in...' : 'Sign In'}
              <ArrowRight className="w-4 h-4" />
            </button>

            {/* Quick 1-Click Demo Login Panel */}
            <div className="pt-4 mt-4 border-t border-slate-200/80">
              <div className="flex items-center justify-between mb-2.5">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                  <Zap className="w-3.5 h-3.5 text-amber-500" /> Quick Demo Login (1-Click)
                </span>
                <span className="text-[10px] font-semibold text-slate-400">All 6 Roles</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {DEMO_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.email}
                    type="button"
                    disabled={isSubmitting || Boolean(quickLoading)}
                    onClick={() => handleQuickLogin(acc, setFieldValue)}
                    className="group flex flex-col items-start p-2 rounded-lg border border-slate-200 bg-slate-50/70 hover:bg-white hover:border-blue-400 hover:shadow-xs transition-all text-left disabled:opacity-50 cursor-pointer"
                  >
                    <span className={`px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase tracking-wider ${acc.badge}`}>
                      {quickLoading === acc.email ? 'Loading...' : acc.label}
                    </span>
                    <span className="text-[10px] text-slate-500 truncate w-full mt-1 font-medium">
                      {acc.email}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </Form>
        )}
      </Formik>

      <p className="text-center text-xs font-medium text-slate-500 mt-6">
        Policyholder without an account?{' '}
        <Link to="/register" className="font-bold text-blue-600 hover:text-blue-700">
          Register here
        </Link>
      </p>
    </AuthLayout>
  );
}
