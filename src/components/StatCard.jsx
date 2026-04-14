export default function StatCard({ title, value, subtitle, icon, gradient, delay = 0 }) {
  return (
    <div
      className={`fade-up rounded-2xl p-5 text-white relative overflow-hidden shadow-lg ${gradient}`}
      style={{ animationDelay: `${delay}ms` }}
    >
      {/* Background decoration */}
      <div className="absolute -right-4 -top-4 w-24 h-24 rounded-full bg-white/10" />
      <div className="absolute -right-2 -bottom-6 w-16 h-16 rounded-full bg-white/5" />

      <div className="relative z-10 flex items-start justify-between">
        <div>
          <p className="text-white/70 text-xs font-semibold tracking-wide uppercase mb-1">
            {title}
          </p>
          <p className="text-3xl font-extrabold tracking-tight leading-none">{value}</p>
          {subtitle && (
            <p className="text-white/60 text-xs mt-1.5">{subtitle}</p>
          )}
        </div>

        <div className="flex-shrink-0 w-11 h-11 rounded-xl bg-white/20 flex items-center justify-center text-xl">
          {icon}
        </div>
      </div>
    </div>
  );
}
