import { Award, Bike, Bus, Car, Gauge, Navigation, ShieldCheck, Truck } from 'lucide-react';

const FLOATING_VEHICLES = [
  { Icon: Car, size: 30, top: '10%', left: '8%', duration: '18s', delay: '0s', anim: 'ce-drift-right', badge: true },
  { Icon: Bike, size: 26, top: '16%', left: '82%', duration: '21s', delay: '-4s', anim: 'ce-float-slow', badge: true },
  { Icon: Truck, size: 32, top: '38%', left: '12%', duration: '24s', delay: '-8s', anim: 'ce-float-slow', badge: false },
  { Icon: Bus, size: 30, top: '42%', left: '86%', duration: '20s', delay: '-2s', anim: 'ce-drift-left', badge: true },
  { Icon: Gauge, size: 26, top: '68%', left: '10%', duration: '19s', delay: '-6s', anim: 'ce-drift-right', badge: true },
  { Icon: Navigation, size: 24, top: '76%', left: '82%', duration: '17s', delay: '-10s', anim: 'ce-float-slow', badge: false },
  { Icon: Car, size: 28, top: '84%', left: '24%', duration: '22s', delay: '-12s', anim: 'ce-drift-left', badge: false },
  { Icon: Award, size: 24, top: '24%', left: '24%', duration: '23s', delay: '-5s', anim: 'ce-float-slow', badge: false },
  { Icon: ShieldCheck, size: 24, top: '62%', left: '74%', duration: '20s', delay: '-9s', anim: 'ce-float-slow', badge: false },
  { Icon: Bike, size: 26, top: '86%', left: '68%', duration: '21s', delay: '-3s', anim: 'ce-drift-right', badge: true },
];

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="relative min-h-screen flex flex-col justify-center items-center px-4 py-10 overflow-hidden bg-slate-50 font-sans selection:bg-indigo-500 selection:text-white">
      {/* Dot Pattern Background */}
      <div
        className="absolute inset-0 z-0 h-full w-full opacity-70 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)',
          backgroundSize: '18px 18px',
        }}
      />

      {/* Colorful Glowing Orbs */}
      <div className="absolute -top-[12%] -left-[10%] w-[45%] h-[45%] rounded-full bg-indigo-500/25 blur-[120px] pointer-events-none z-0" />
      <div className="absolute -bottom-[12%] -right-[10%] w-[45%] h-[45%] rounded-full bg-blue-500/25 blur-[120px] pointer-events-none z-0" />
      <div className="absolute top-[22%] right-[12%] w-[28%] h-[28%] rounded-full bg-cyan-400/20 blur-[100px] pointer-events-none z-0" />

      {/* Moving Vehicle Icons Background */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        {FLOATING_VEHICLES.map(({ Icon, size, top, left, duration, delay, anim, badge }, idx) => (
          <div
            key={idx}
            className={`absolute ${anim}`}
            style={{ top, left, '--ce-dur': duration, '--ce-del': delay }}
          >
            {badge ? (
              <div className="p-3.5 rounded-2xl bg-white/55 backdrop-blur-md border border-white/80 shadow-[0_8px_24px_rgba(30,58,138,0.06)] text-indigo-600/35">
                <Icon size={size} strokeWidth={1.6} />
              </div>
            ) : (
              <div className="text-indigo-900/[0.08]">
                <Icon size={size} strokeWidth={1.6} />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Centered Brand Logo & Title */}
      <div className="relative z-10 flex flex-col items-center mb-7">
        <div className="w-24 h-24 mb-4 rounded-[1.75rem] bg-white shadow-[0_12px_35px_rgb(0,0,0,0.08)] p-3 border border-white flex items-center justify-center relative overflow-hidden transition-transform duration-300 hover:scale-105">
          <div className="absolute inset-0 bg-gradient-to-tr from-indigo-50/80 to-transparent" />
          <img
            src="/images/claimease-logo.png"
            alt="ClaimEase"
            className="w-full h-full object-contain relative z-10 drop-shadow-sm rounded-xl"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight text-center drop-shadow-sm">
          ClaimEase
        </h1>
        <p className="mt-1.5 text-xs font-bold text-indigo-600 tracking-[0.2em] uppercase">
          Vehicle Insurance Claims
        </p>
      </div>

      {/* Centered Glassmorphism Card */}
      <div className="relative z-10 w-full max-w-[430px] px-7 py-8 sm:px-8 bg-white/85 backdrop-blur-2xl shadow-[0_20px_50px_rgba(8,112,184,0.08)] border border-white/70 ring-1 ring-slate-200/60 rounded-[2rem]">
        <div className="absolute inset-0 bg-gradient-to-b from-white/60 to-transparent rounded-[2rem] pointer-events-none" />
        <div className="relative z-10">
          <div className="mb-6 text-center">
            <h2 className="text-xl font-black text-slate-800 tracking-tight">{title}</h2>
            {subtitle && (
              <p className="text-xs sm:text-sm text-slate-500 mt-1 font-medium">{subtitle}</p>
            )}
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
