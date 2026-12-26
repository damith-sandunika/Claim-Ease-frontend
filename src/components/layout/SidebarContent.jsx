import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, ChevronRight, X } from 'lucide-react';
import claimEaseLogo from '../../assets/claimease-logo.png';

export default function SidebarContent({
  user,
  navItems,
  collapsed = false,
  onToggleCollapse,
  onNavigate,
  onCloseMobile,
}) {
  const location = useLocation();
  const roleLabel = user?.role ? user.role.replaceAll('_', ' ') : 'Portal';

  // Auto-open any parent group whose child matches the active route
  const [openGroups, setOpenGroups] = useState(() => {
    const initial = {};
    navItems.forEach((item) => {
      if (item.children?.some((c) => location.pathname.startsWith(c.to))) {
        initial[item.label] = true;
      }
    });
    return initial;
  });

  const toggleGroup = (label) => {
    setOpenGroups((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  return (
    <div className="flex flex-col h-full relative bg-white/90 backdrop-blur-xl border-r border-slate-200/80">
      {/* Brand header */}
      <div
        onClick={onToggleCollapse}
        className={`relative flex flex-col items-center text-center border-b border-slate-100 bg-slate-50/70 hover:bg-slate-100/70 cursor-pointer transition-colors ${
          collapsed ? 'py-4 px-2' : 'py-5 px-4'
        }`}
      >
        <div
          className={`rounded-lg bg-white flex items-center justify-center shadow-sm border border-slate-200/80 transition-all duration-300 overflow-hidden p-1.5 ${
            collapsed ? 'w-11 h-11' : 'w-14 h-14 mb-2.5'
          }`}
        >
          <img
            src={claimEaseLogo}
            alt="ClaimEase"
            className="w-full h-full object-contain"
          />
        </div>
        {!collapsed && (
          <>
            <h1 className="text-sm font-black text-slate-900 tracking-tight leading-tight">
              ClaimEase
            </h1>
            <span className="mt-1 text-[9px] font-extrabold text-blue-600 uppercase tracking-widest bg-blue-50 px-2.5 py-0.5 rounded-md border border-blue-100">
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
        className={`flex-1 py-3.5 overflow-y-auto custom-scrollbar ${
          collapsed ? 'px-2 space-y-1.5' : 'px-3 space-y-1'
        }`}
      >
        {navItems.map((item) => {
          const Icon = item.icon;

          // Expandable group with sub-tabs
          if (item.children && item.children.length > 0) {
            const hasActiveChild = item.children.some((c) => location.pathname === c.to || location.pathname.startsWith(`${c.to}/`));
            const isOpen = openGroups[item.label] ?? hasActiveChild;

            if (collapsed) {
              return (
                <NavLink
                  key={item.label}
                  to={item.children[0].to}
                  onClick={onNavigate}
                  title={item.label}
                  className={`group relative flex items-center w-11 h-11 mx-auto justify-center rounded-lg transition-all duration-200 font-semibold ${
                    hasActiveChild
                      ? 'bg-blue-50 text-blue-700 shadow-xs ring-1 ring-blue-100'
                      : 'text-slate-600 hover:bg-slate-100/90 hover:text-slate-900'
                  }`}
                >
                  <Icon className={`w-[18px] h-[18px] shrink-0 ${hasActiveChild ? 'text-blue-600' : 'text-slate-400 group-hover:text-slate-700'}`} />
                </NavLink>
              );
            }

            return (
              <div key={item.label} className="space-y-0.5">
                <button
                  type="button"
                  onClick={() => toggleGroup(item.label)}
                  className={`w-full group flex items-center gap-3 px-3 py-2.5 text-[13px] rounded-lg transition-all duration-200 font-semibold cursor-pointer ${
                    hasActiveChild
                      ? 'bg-blue-50/80 text-blue-700 ring-1 ring-blue-100'
                      : 'text-slate-600 hover:bg-slate-100/90 hover:text-slate-900'
                  }`}
                >
                  <Icon className={`w-[18px] h-[18px] shrink-0 ${hasActiveChild ? 'text-blue-600' : 'text-slate-400 group-hover:text-slate-700'}`} />
                  <span className="flex-1 text-left truncate">{item.label}</span>
                  {isOpen ? (
                    <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                </button>

                {isOpen && (
                  <div className="ml-4 pl-2.5 border-l border-slate-200/90 space-y-0.5 py-1">
                    {item.children.map((child) => (
                      <NavLink
                        key={child.to}
                        to={child.to}
                        onClick={onNavigate}
                        className={({ isActive }) =>
                          `flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs font-semibold transition-all ${
                            isActive
                              ? 'bg-blue-600 text-white shadow-xs'
                              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                          }`
                        }
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-current opacity-60 shrink-0" />
                        <span className="truncate">{child.label}</span>
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            );
          }

          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onNavigate}
              title={collapsed ? item.label : undefined}
              className={({ isActive }) =>
                `group relative flex items-center rounded-lg transition-all duration-200 font-semibold ${
                  collapsed ? 'w-11 h-11 mx-auto justify-center' : 'gap-3 px-3 py-2.5 text-[13px]'
                } ${
                  isActive
                    ? 'bg-blue-50 text-blue-700 shadow-xs ring-1 ring-blue-100'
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
      <div className="px-4 py-3 mt-auto border-t border-slate-100 text-center bg-white/60">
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
            className="p-2 w-10 h-10 bg-slate-100 hover:bg-blue-50 text-slate-500 hover:text-blue-600 rounded-md flex items-center justify-center transition-all mx-auto cursor-pointer"
            title="Expand Sidebar"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
