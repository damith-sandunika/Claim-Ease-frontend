import { useState } from 'react';
import { ChevronDown, LogOut, Menu } from 'lucide-react';
import NotificationBell from '../notifications/NotificationBell';

export default function TopHeader({
  user,
  onOpenMobileMenu,
  onToggleCollapse,
  onLogout,
}) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const roleLabel =
    user?.role === 'ASSESSOR'
      ? 'FIELD OFFICER'
      : user?.role
      ? user.role.replaceAll('_', ' ')
      : 'User';

  return (
    <header className="h-16 sticky top-0 z-30 bg-white/75 backdrop-blur-xl border-b border-slate-200/70 shadow-sm px-4 lg:px-8 flex items-center justify-between gap-3">
      {/* Left: Mobile hamburger / Desktop brand toggle */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 -ml-1 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
          title="Open Menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div
          onClick={onToggleCollapse}
          className="hidden lg:flex flex-col cursor-pointer group"
          title="Toggle Sidebar"
        >
          <span className="text-[15px] font-black text-slate-900 tracking-tight leading-none group-hover:text-blue-600 transition-colors">
            ClaimEase
          </span>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em] mt-1">
            Vehicle Insurance Claims System
          </span>
        </div>
      </div>

      {/* Center: Mobile Title */}
      <div className="lg:hidden text-center min-w-0 flex-1">
        <p className="text-sm font-black text-slate-900 truncate leading-tight">ClaimEase</p>
        <p className="text-[9px] font-bold text-blue-600 uppercase tracking-widest truncate">
          {roleLabel}
        </p>
      </div>

      {/* Right: Notifications & User Profile Dropdown */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <NotificationBell />

        <div className="relative">
          <button
            type="button"
            onClick={() => setDropdownOpen((o) => !o)}
            className="flex items-center gap-2.5 p-1 rounded-xl hover:bg-slate-100/80 transition-colors focus:outline-none cursor-pointer"
          >
            {user?.profileImageUrl ? (
              <img
                src={user.profileImageUrl}
                alt={user?.fullName || 'Profile'}
                className="w-8 h-8 rounded-full object-cover shadow-md ring-2 ring-blue-100"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-700 to-indigo-500 flex items-center justify-center text-xs font-black text-white shadow-md">
                {user?.fullName?.charAt(0)?.toUpperCase() || 'U'}
              </div>
            )}
            <div className="text-left hidden sm:block">
              <p className="text-xs font-extrabold text-slate-800 leading-tight">{user?.fullName}</p>
              <p className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">
                {roleLabel}
              </p>
            </div>
            <ChevronDown
              className={`w-4 h-4 text-slate-400 hidden sm:block transition-transform ${
                dropdownOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {dropdownOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setDropdownOpen(false)} />
              <div className="absolute right-0 mt-2 w-56 rounded-lg shadow-xl border border-slate-200/80 bg-white/95 backdrop-blur-xl py-2 z-50 animate-in fade-in zoom-in duration-200">
                <div className="px-4 py-2.5 border-b border-slate-100">
                  <p className="text-xs font-extrabold text-slate-800 truncate">{user?.fullName}</p>
                  <p className="text-[11px] text-slate-400 truncate mt-0.5">{user?.email}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setDropdownOpen(false);
                    onLogout();
                  }}
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-rose-600 hover:bg-rose-50/70 transition text-left cursor-pointer"
                >
                  <LogOut className="w-4 h-4 text-rose-500" />
                  <span>Sign Out</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
