import { useState } from "react";

// ─── Icon components (inline SVG, no external deps) ────────────────────────
const icons = {
  dashboard: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/>
      <rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>
    </svg>
  ),
  portal: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>
    </svg>
  ),
  upload: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/>
      <line x1="12" y1="3" x2="12" y2="15"/>
    </svg>
  ),
  task: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
    </svg>
  ),
  bank: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
    </svg>
  ),
  live: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
    </svg>
  ),
  grade: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/>
      <line x1="6" y1="20" x2="6" y2="14"/>
    </svg>
  ),
  profile: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
      <circle cx="12" cy="7" r="4"/>
    </svg>
  ),
};

const NAV_ITEMS = [
  { id: "dashboard",  label: "Dashboard Guru",  icon: "dashboard" },
  { id: "portal",     label: "Portal Guru",      icon: "portal"    },
  { id: "upload",     label: "Upload Materi",    icon: "upload"    },
  { id: "tugas",      label: "Buat Tugas",       icon: "task"      },
  { id: "bank",       label: "Bank Soal",        icon: "bank"      },
  { id: "monitoring", label: "Monitoring Live",  icon: "live",  badge: "LIVE" },
  { id: "nilai",      label: "Input Nilai",      icon: "grade"     },
  { id: "profil",     label: "Profil",           icon: "profile"   },
];

export default function Sidebar({ active, onNavigate, isOpen, onClose }) {
  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`
          fixed lg:static inset-y-0 left-0 z-40
          flex flex-col w-64 min-h-screen flex-shrink-0
          transform transition-transform duration-200
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
          lg:translate-x-0
        `}
        style={{ background: "linear-gradient(180deg, #0B1437 0%, #1B254B 55%, #0D1B2A 100%)" }}
      >
      {/* ── Logo ── */}
      <div className="flex items-center gap-3 px-6 py-6 border-b border-white/10">
        <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-400/30">
          <span className="text-xl">🎓</span>
        </div>
        <div>
          <p className="text-white font-bold text-sm leading-tight tracking-wide">EduNesia</p>
          <p className="text-indigo-300/70 text-xs mt-0.5">Learning Platform</p>
        </div>
      </div>

      {/* ── Navigation ── */}
      <nav className="flex-1 px-3 py-5 space-y-0.5 overflow-y-auto">
        <p className="px-3 pb-2 text-[10px] font-semibold tracking-widest text-white/30 uppercase">
          Menu Utama
        </p>
        {NAV_ITEMS.map((item) => {
          const isActive = active === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`
                w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left
                transition-all duration-150 group relative
                ${isActive
                  ? "sidebar-item-active text-white"
                  : "text-slate-400 hover:text-white hover:bg-white/5"
                }
              `}
            >
              <span className={`flex-shrink-0 transition-colors ${isActive ? "text-violet-300" : "text-slate-500 group-hover:text-indigo-300"}`}>
                {icons[item.icon]}
              </span>
              <span className="text-sm font-medium flex-1">{item.label}</span>
              {item.badge && (
                <span className="flex items-center gap-1 text-[9px] font-bold tracking-wider bg-rose-500 text-white px-1.5 py-0.5 rounded-full">
                  <span className="pulse-dot inline-block w-1.5 h-1.5 rounded-full bg-white" />
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* ── Footer info ── */}
      <div className="px-5 py-4 border-t border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-400 to-violet-500 flex items-center justify-center flex-shrink-0">
            <span className="text-white text-xs font-bold">BS</span>
          </div>
          <div className="min-w-0">
            <p className="text-white text-xs font-semibold truncate">Budi Santoso</p>
            <p className="text-slate-500 text-[11px] truncate">guru@test.com</p>
          </div>
        </div>
      </div>
    </aside>
    </>
  );
}
