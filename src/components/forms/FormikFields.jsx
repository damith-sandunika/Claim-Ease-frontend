import { useField } from 'formik';

const inputBase =
  'w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-colors';

export function FormInput({ label, helper, ...props }) {
  const [field, meta] = useField(props);
  const hasError = meta.touched && meta.error;
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={props.id || props.name} className="block text-xs font-semibold text-slate-700">
          {label}
        </label>
      )}
      <input
        {...field}
        {...props}
        className={`${inputBase} ${
          hasError
            ? 'border-rose-400 focus:ring-rose-200 bg-rose-50/30'
            : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-100 bg-white'
        }`}
      />
      {helper && !hasError && <p className="text-xs text-slate-500">{helper}</p>}
      {hasError && <p className="text-xs font-medium text-rose-600">{meta.error}</p>}
    </div>
  );
}

export function FormSelect({ label, children, ...props }) {
  const [field, meta] = useField(props);
  const hasError = meta.touched && meta.error;
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={props.id || props.name} className="block text-xs font-semibold text-slate-700">
          {label}
        </label>
      )}
      <select
        {...field}
        {...props}
        className={`${inputBase} ${
          hasError
            ? 'border-rose-400 focus:ring-rose-200 bg-rose-50/30'
            : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-100 bg-white'
        }`}
      >
        {children}
      </select>
      {hasError && <p className="text-xs font-medium text-rose-600">{meta.error}</p>}
    </div>
  );
}

export function FormTextarea({ label, rows = 3, ...props }) {
  const [field, meta] = useField(props);
  const hasError = meta.touched && meta.error;
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={props.id || props.name} className="block text-xs font-semibold text-slate-700">
          {label}
        </label>
      )}
      <textarea
        rows={rows}
        {...field}
        {...props}
        className={`${inputBase} ${
          hasError
            ? 'border-rose-400 focus:ring-rose-200 bg-rose-50/30'
            : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-100 bg-white'
        }`}
      />
      {hasError && <p className="text-xs font-medium text-rose-600">{meta.error}</p>}
    </div>
  );
}
