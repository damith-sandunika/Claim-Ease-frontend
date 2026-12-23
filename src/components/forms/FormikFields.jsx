import { useField } from 'formik';

const inputBase =
  'w-full rounded-lg border px-3.5 py-2 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-4 transition-all duration-200 shadow-xs';

export function FormInput({ label, helper, ...props }) {
  const [field, meta] = useField(props);
  const hasError = meta.touched && meta.error;
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={props.id || props.name} className="block text-[11px] font-bold uppercase tracking-wider text-slate-600">
          {label}
        </label>
      )}
      <input
        {...field}
        {...props}
        className={`${inputBase} ${
          hasError
            ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15 bg-rose-50/30'
            : 'border-slate-300 focus:border-blue-500 focus:ring-blue-500/15 bg-white/80 hover:bg-white focus:bg-white'
        }`}
      />
      {helper && !hasError && <p className="text-[11px] font-medium text-slate-500">{helper}</p>}
      {hasError && <p className="text-xs font-bold text-rose-600">{meta.error}</p>}
    </div>
  );
}

export function FormSelect({ label, helper, children, ...props }) {
  const [field, meta] = useField(props);
  const hasError = meta.touched && meta.error;
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={props.id || props.name} className="block text-[11px] font-bold uppercase tracking-wider text-slate-600">
          {label}
        </label>
      )}
      <select
        {...field}
        {...props}
        className={`${inputBase} ${
          hasError
            ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15 bg-rose-50/30'
            : 'border-slate-300 focus:border-blue-500 focus:ring-blue-500/15 bg-white/80 hover:bg-white focus:bg-white'
        }`}
      >
        {children}
      </select>
      {helper && !hasError && <p className="text-[11px] font-medium text-slate-500">{helper}</p>}
      {hasError && <p className="text-xs font-bold text-rose-600">{meta.error}</p>}
    </div>
  );
}

export function FormTextarea({ label, helper, rows = 3, ...props }) {
  const [field, meta] = useField(props);
  const hasError = meta.touched && meta.error;
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={props.id || props.name} className="block text-[11px] font-bold uppercase tracking-wider text-slate-600">
          {label}
        </label>
      )}
      <textarea
        rows={rows}
        {...field}
        {...props}
        className={`${inputBase} ${
          hasError
            ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15 bg-rose-50/30'
            : 'border-slate-300 focus:border-blue-500 focus:ring-blue-500/15 bg-white/80 hover:bg-white focus:bg-white'
        }`}
      />
      {helper && !hasError && <p className="text-[11px] font-medium text-slate-500">{helper}</p>}
      {hasError && <p className="text-xs font-bold text-rose-600">{meta.error}</p>}
    </div>
  );
}
