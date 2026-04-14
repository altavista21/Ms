import { useState, useEffect } from "react";
import Sidebar  from "../components/Sidebar";
import Navbar   from "../components/Navbar";
import StatCard from "../components/StatCard";
import { getClasses, getMaterials, getAssignments } from "../services/firestore";

// ─── Skeleton loader ──────────────────────────────────────────────────────────
function Skeleton({ className }) {
  return <div className={`skeleton ${className}`} />;
}

// ─── Class card ───────────────────────────────────────────────────────────────
function ClassCard({ cls, delay }) {
  const initials = cls.name.replace("Kelas ", "").slice(0, 2);
  return (
    <div
      className="fade-up glass-card rounded-2xl p-5 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-start justify-between mb-4">
        <div
          className="w-11 h-11 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-sm"
          style={{ background: cls.color || "#4f46e5" }}
        >
          {initials}
        </div>
        <span className="text-xs font-semibold bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">
          Kelas {cls.grade}
        </span>
      </div>
      <h3 className="font-bold text-slate-800 text-sm mb-1">{cls.name}</h3>
      <div className="flex items-center gap-4 mt-3 pt-3 border-t border-slate-100">
        <div className="flex items-center gap-1.5 text-xs text-slate-500">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
            <circle cx="9" cy="7" r="4"/>
            <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
            <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
          </svg>
          <span><strong className="text-slate-700">{cls.students}</strong> siswa</span>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-slate-500">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
          </svg>
          <span><strong className="text-slate-700">{cls.subjects}</strong> mapel</span>
        </div>
      </div>
    </div>
  );
}

// ─── Assignment row ───────────────────────────────────────────────────────────
function AssignmentRow({ task, index }) {
  const pct = task.submissions && task.total
    ? Math.round((task.submissions / task.total) * 100)
    : 0;

  const statusConfig = {
    active:  { label: "Aktif",    bg: "bg-emerald-100", text: "text-emerald-700" },
    grading: { label: "Dinilai",  bg: "bg-amber-100",   text: "text-amber-700"   },
    closed:  { label: "Ditutup",  bg: "bg-slate-100",   text: "text-slate-500"   },
  };
  const s = statusConfig[task.status] || statusConfig.active;

  return (
    <div
      className={`fade-up flex items-center gap-4 px-5 py-3.5 hover:bg-slate-50 transition-colors ${
        index !== 0 ? "border-t border-slate-100" : ""
      }`}
      style={{ animationDelay: `${index * 50}ms` }}
    >
      <div className="w-8 h-8 rounded-lg bg-violet-100 flex items-center justify-center flex-shrink-0">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 11l3 3L22 4"/>
          <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
        </svg>
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-slate-800 truncate">{task.title}</p>
        <p className="text-xs text-slate-400 truncate">{task.class} · Deadline: {task.dueDate}</p>
      </div>

      <div className="hidden sm:flex items-center gap-2 w-32">
        <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full bg-violet-500 transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>
        <span className="text-xs text-slate-500 tabular-nums w-8 text-right">{pct}%</span>
      </div>

      <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${s.bg} ${s.text}`}>
        {s.label}
      </span>
    </div>
  );
}

// ─── Toast notification ───────────────────────────────────────────────────────
function Toast({ message, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3000);
    return () => clearTimeout(t);
  }, [onClose]);

  return (
    <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-slate-900 text-white text-sm font-medium px-4 py-3 rounded-xl shadow-2xl fade-up">
      <span>✅</span> {message}
    </div>
  );
}

// ─── Dashboard ────────────────────────────────────────────────────────────────
export default function Dashboard() {
  const [activeNav,   setActiveNav]   = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [classes,     setClasses]     = useState([]);
  const [materials,   setMaterials]   = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState("");
  const [toast,       setToast]       = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const [cls, mat, asgn] = await Promise.all([
          getClasses(),
          getMaterials(),
          getAssignments(),
        ]);
        setClasses(cls);
        setMaterials(mat);
        setAssignments(asgn);
      } catch (err) {
        setError("Gagal memuat data. Menampilkan data demo.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  // Computed stats
  const activeAssignments = assignments.filter((a) => a.status === "active").length;
  const needGrading       = assignments.filter((a) => a.status === "grading").length;

  const STATS = [
    {
      title:    "Kelas Ajar",
      value:    loading ? "—" : classes.length,
      subtitle: "Total kelas aktif",
      icon:     "🏫",
      gradient: "stat-indigo",
    },
    {
      title:    "Total Materi",
      value:    loading ? "—" : materials.length,
      subtitle: "Materi diunggah",
      icon:     "📚",
      gradient: "stat-violet",
    },
    {
      title:    "Tugas Aktif",
      value:    loading ? "—" : activeAssignments,
      subtitle: "Menunggu pengumpulan",
      icon:     "✍️",
      gradient: "stat-cyan",
    },
    {
      title:    "Perlu Dinilai",
      value:    loading ? "—" : needGrading,
      subtitle: "Tugas menunggu nilai",
      icon:     "📝",
      gradient: "stat-amber",
    },
  ];

  return (
    <div className="flex h-screen overflow-hidden bg-[#f4f7fe]">
      <Sidebar
          active={activeNav}
          onNavigate={(id) => { setActiveNav(id); setSidebarOpen(false); }}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        <Navbar
          onUpload={() => setToast("Fitur Upload Materi segera hadir!")}
          onCreateTask={() => setToast("Fitur Buat Tugas segera hadir!")}
          onMenuToggle={() => setSidebarOpen((v) => !v)}
        />

        {/* ── Scrollable content ── */}
        <main className="flex-1 overflow-y-auto p-6">

          {/* Error banner */}
          {error && (
            <div className="mb-4 px-4 py-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-sm flex items-center gap-2">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="flex-shrink-0">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
                <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
              </svg>
              {error}
            </div>
          )}

          {/* ── Welcome banner ── */}
          <div className="fade-up mb-6 rounded-2xl p-6 relative overflow-hidden" style={{ background: "linear-gradient(135deg, #1B254B 0%, #4f46e5 100%)" }}>
            <div className="absolute right-6 top-1/2 -translate-y-1/2 text-7xl opacity-10 select-none">🎓</div>
            <p className="text-indigo-200 text-xs font-semibold tracking-widest uppercase mb-1">
              Dashboard Guru
            </p>
            <h2 className="text-white text-xl font-extrabold mb-1">
              Selamat datang, Budi! 👋
            </h2>
            <p className="text-indigo-300 text-sm">
              Anda mengajar <strong className="text-white">{loading ? "…" : classes.length} kelas</strong> dengan total <strong className="text-white">{loading ? "…" : classes.reduce((s, c) => s + (c.students || 0), 0)} siswa</strong> hari ini.
            </p>
          </div>

          {/* ── Stat cards ── */}
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
            {loading
              ? Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="rounded-2xl overflow-hidden h-28">
                    <Skeleton className="w-full h-full" />
                  </div>
                ))
              : STATS.map((s, i) => (
                  <StatCard key={s.title} {...s} delay={i * 60} />
                ))
            }
          </div>

          {/* ── Classes + Assignments row ── */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-6">

            {/* ── Classes grid ── */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold text-slate-800">Kelas Ajar</h3>
                <button className="text-xs text-indigo-600 font-semibold hover:underline">
                  Lihat semua
                </button>
              </div>

              {loading ? (
                <div className="grid grid-cols-2 gap-3">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <Skeleton key={i} className="h-28 w-full" />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  {classes.map((cls, i) => (
                    <ClassCard key={cls.id || i} cls={cls} delay={i * 50} />
                  ))}
                </div>
              )}
            </div>

            {/* ── Assignments ── */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold text-slate-800">Tugas Terbaru</h3>
                <button className="text-xs text-indigo-600 font-semibold hover:underline">
                  Lihat semua
                </button>
              </div>

              <div className="glass-card rounded-2xl overflow-hidden">
                {loading
                  ? Array.from({ length: 4 }).map((_, i) => (
                      <div key={i} className="px-5 py-4 border-b border-slate-100 last:border-0">
                        <Skeleton className="h-4 w-3/4 mb-2" />
                        <Skeleton className="h-3 w-1/2" />
                      </div>
                    ))
                  : assignments.length === 0
                    ? (
                      <div className="py-12 text-center text-slate-400 text-sm">
                        Belum ada tugas.
                      </div>
                    )
                    : assignments.map((t, i) => (
                        <AssignmentRow key={t.id || i} task={t} index={i} />
                      ))
                }
              </div>
            </div>
          </div>

          {/* ── Materials table ── */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-slate-800">Materi Terbaru</h3>
              <button className="text-xs text-indigo-600 font-semibold hover:underline">
                Lihat semua
              </button>
            </div>

            <div className="glass-card rounded-2xl overflow-hidden">
              <div className="grid grid-cols-[1fr_1fr_1fr_auto] text-xs font-semibold text-slate-500 uppercase tracking-wide px-5 py-3 bg-slate-50 border-b border-slate-100 gap-4">
                <span>Judul Materi</span>
                <span className="hidden sm:block">Kelas</span>
                <span className="hidden md:block">Mata Pelajaran</span>
                <span>Tanggal</span>
              </div>

              {loading
                ? Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="flex items-center gap-4 px-5 py-3.5 border-b border-slate-100 last:border-0">
                      <Skeleton className="h-4 flex-1" />
                      <Skeleton className="h-4 w-24 hidden sm:block" />
                      <Skeleton className="h-4 w-20 hidden md:block" />
                      <Skeleton className="h-4 w-20" />
                    </div>
                  ))
                : materials.map((m, i) => (
                    <div
                      key={m.id || i}
                      className={`fade-up grid grid-cols-[1fr_1fr_1fr_auto] gap-4 items-center px-5 py-3.5 hover:bg-slate-50 transition-colors text-sm ${
                        i !== 0 ? "border-t border-slate-100" : ""
                      }`}
                      style={{ animationDelay: `${i * 40}ms` }}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-7 h-7 rounded-lg bg-indigo-100 flex items-center justify-center flex-shrink-0">
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#4f46e5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                            <polyline points="14 2 14 8 20 8"/>
                          </svg>
                        </div>
                        <span className="font-medium text-slate-800 truncate">{m.title}</span>
                      </div>
                      <span className="hidden sm:block text-slate-500 truncate">{m.class}</span>
                      <span className="hidden md:block text-slate-500 truncate">{m.subject}</span>
                      <span className="text-slate-400 text-xs whitespace-nowrap">{m.createdAt}</span>
                    </div>
                  ))
              }
            </div>
          </div>

        </main>
      </div>

      {/* Toast */}
      {toast && <Toast message={toast} onClose={() => setToast("")} />}
    </div>
  );
}
