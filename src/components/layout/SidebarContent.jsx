import { NavLink } from 'react-router-dom';
import { ChevronRight, ShieldCheck, X } from 'lucide-react';

export default function SidebarContent({
  user,
  navItems,
  collapsed = false,
  onToggleCollapse,
  onNavigate,
  onCloseMobile,
}) {
  const roleLabel = user?.role ? user.role.replaceAll('_', ' ') : 'Portal';

  return (
    <div className="flex flex-col h-full relative bg-white/85 backdrop-blur-xl border-r border-slate-200/70">
      {/* Brand header */}
      <div
        onClick={onToggleCollapse}
        className={`relative flex flex-col items-center text-center border-b border-slate-100/80 bg-slate-50/60 hover:bg-slate-100/60 cursor-pointer transition-colors ${
          collapsed ? 'py-4 px-2' : 'py-5 px-4'
        }`}
      >
        <div
          className={`rounded-xl bg-white flex items-center justify-center shadow-lg shadow-blue-500/15 ring-2 ring-white transition-all duration-300 overflow-hidden ${
            collapsed ? 'w-11 h-11' : 'w-14 h-14 mb-2.5'
          }`}
        >
          <img
            src="/images/claimease-logo.png"
            alt="ClaimEase Logo"
            className={`${collapsed ? 'w-8 h-8' : 'w-11 h-11'} object-contain`}
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
        </div>
        {!collapsed && (
          <>
            <h1 className="text-sm font-black text-slate-900 tracking-tight leading-tight">
              ClaimEase
            </h1>
            <span className="mt-1 text-[9px] font-extrabold text-blue-600 uppercase tracking-widest bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-100">
              {roleLabel}
            </span>
          </>
        )}
        {onCloseMobile && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onCloseMobile();
            }}
            className="absolute top-3 right-3 p-1.5 text-slate-400 hover:text-slate-700 lg:hidden cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav
        className={`flex-1 py-4 overflow-y-auto custom-scrollbar ${
          collapsed ? 'px-2 space-y-1.5' : 'px-3 space-y-1'
        }`}
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onNavigate}
              title={collapsed ? item.label : undefined}
              className={({ isActive }) =>
                `group relative flex items-center rounded-xl transition-all duration-200 font-semibold ${
                  collapsed ? 'w-11 h-11 mx-auto justify-center' : 'gap-3 px-3 py-2.5 text-[13px]'
                } ${
                  isActive
                    ? 'bg-blue-50 text-blue-700 shadow-sm ring-1 ring-blue-100/80'
                    : 'text-slate-600 hover:bg-slate-100/90 hover:text-slate-900'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={`w-[18px] h-[18px] shrink-0 transition-transform duration-200 ${
                      isActive ? 'text-blue-600' : 'text-slate-400 group-hover:text-slate-700 group-hover:scale-105'
                    }`}
                  />
                  {!collapsed && <span className="flex-1 truncate">{item.label}</span>}
                  {!collapsed && isActive && <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-4 py-3 mt-auto border-t border-slate-100/80 text-center bg-white/50">
        {!collapsed ? (
          <div>
            <p className="text-[10px] font-extrabold text-blue-600 tracking-widest uppercase">
              ClaimEase Lanka
            </p>
            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
              Vehicle Claims Portal
            </p>
          </div>
        ) : (
          <button
            type="button"
            onClick={onToggleCollapse}
            className="p-2 w-10 h-10 bg-slate-100 hover:bg-blue-50 text-slate-500 hover:text-blue-600 rounded-lg flex items-center justify-center transition-all mx-auto cursor-pointer"
            title="Expand Sidebar"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
