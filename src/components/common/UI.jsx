import { X } from 'lucide-react';

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled,
  loading,
  type = 'button',
  ...props
}) {
  const base =
    'inline-flex items-center justify-center gap-1.5 font-bold rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer active:scale-[0.98]';
  const variants = {
    primary: 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-sm hover:shadow-md focus:ring-blue-500',
    secondary: 'bg-white/90 text-slate-700 border border-slate-200 hover:bg-slate-50 hover:border-slate-300 shadow-xs focus:ring-slate-300',
    danger: 'bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-700 hover:to-red-700 text-white shadow-sm focus:ring-rose-500',
    success: 'bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white shadow-sm focus:ring-emerald-500',
    warning: 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white shadow-sm focus:ring-amber-400',
    ghost: 'text-slate-600 hover:bg-slate-100 focus:ring-slate-300',
  };
  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-xs sm:text-sm',
    lg: 'px-5 py-2.5 text-sm',
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {loading && (
        <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
      )}
      {children}
    </button>
  );
}

export function Card({ children, className = '', title, subtitle, action, noPadding = false }) {
  return (
    <div className={`rounded-lg bg-white/95 backdrop-blur-xl border border-slate-200/80 shadow-xs overflow-hidden ${className}`}>
      {(title || action) && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-5 sm:py-3.5 border-b border-slate-100 bg-slate-50/60">
          <div className="min-w-0">
            {title && <h2 className="text-sm sm:text-[15px] font-extrabold text-slate-900 tracking-tight truncate">{title}</h2>}
            {subtitle && <p className="text-[11px] sm:text-xs font-medium text-slate-500 mt-0.5">{subtitle}</p>}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      <div className={noPadding ? '' : 'p-4 sm:p-5'}>{children}</div>
    </div>
  );
}

export function StatCard({ label, value, subtext, icon: Icon, accent = 'indigo' }) {
  const gradients = {
    indigo: 'from-indigo-500 to-purple-600',
    blue: 'from-blue-600 to-indigo-600',
    emerald: 'from-green-500 to-emerald-600',
    amber: 'from-amber-500 to-orange-600',
    rose: 'from-pink-500 to-rose-600',
    sky: 'from-sky-500 to-blue-600',
  };
  return (
    <div className="group relative overflow-hidden rounded-lg bg-white border border-slate-200/90 shadow-xs hover:shadow-md transition-all duration-200">
      <div className="p-3.5 sm:p-4 flex items-center gap-3">
        {Icon && (
          <div
            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-md bg-gradient-to-br ${
              gradients[accent] || gradients.indigo
            } flex items-center justify-center shadow-xs shrink-0`}
          >
            <Icon className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
          </div>
        )}
        <div className="min-w-0 flex-1">
          <h3 className="text-[10px] sm:text-[11px] font-bold text-slate-500 uppercase tracking-wider truncate">
            {label}
          </h3>
          <p className="text-sm sm:text-lg font-black text-slate-900 truncate mt-0.5">{value}</p>
          {subtext && <p className="text-[10px] font-medium text-slate-400 truncate">{subtext}</p>}
        </div>
      </div>
    </div>
  );
}

export function Modal({ open, onClose, title, children, maxWidth = 'max-w-xl' }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-3 sm:p-4 animate-in fade-in duration-200">
      <div
        className={`w-full ${maxWidth} bg-white/95 backdrop-blur-xl rounded-lg shadow-2xl border border-slate-200/80 max-h-[90vh] flex flex-col animate-in zoom-in duration-200`}
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100 bg-slate-50/70 rounded-t-lg">
          <h3 className="text-sm sm:text-base font-extrabold text-slate-900">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="p-5 overflow-y-auto custom-scrollbar">{children}</div>
      </div>
    </div>
  );
}

export function Spinner({ text = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-slate-500 gap-3">
      <div className="h-8 w-8 animate-spin rounded-full border-3 border-blue-600 border-t-transparent" />
      <span className="text-xs font-bold uppercase tracking-wider text-slate-400">{text}</span>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-10 px-4">
      {Icon && (
        <div className="p-3.5 rounded-lg bg-slate-100/80 text-slate-400 mb-3">
          <Icon className="h-7 w-7" />
        </div>
      )}
      <h3 className="text-sm font-extrabold text-slate-800">{title}</h3>
      {description && <p className="text-xs font-medium text-slate-500 mt-1 max-w-sm">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function DataTable({ headers, children, empty }) {
  if (empty) return empty;
  return (
    <div className="overflow-x-auto custom-scrollbar">
      <table className="min-w-full divide-y divide-slate-200">
        <thead className="bg-slate-200/50 backdrop-blur-sm">
          <tr>
            {headers.map((h, idx) => (
              <th
                key={idx}
                className={`px-3 py-2.5 md:px-5 md:py-3 text-[11px] text-slate-800 uppercase font-bold tracking-wider whitespace-nowrap ${
                  h.align === 'right' ? 'text-right' : 'text-left'
                }`}
              >
                {typeof h === 'string' ? h : h.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-slate-100">{children}</tbody>
      </table>
    </div>
  );
}
