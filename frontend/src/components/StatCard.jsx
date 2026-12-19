const themes = {
  blue: {
    icon: "bg-blue-500/10 text-blue-400",
    value: "text-blue-400",
    progress: "bg-blue-500"
  },
  green: {
    icon: "bg-emerald-500/10 text-emerald-400",
    value: "text-emerald-400",
    progress: "bg-emerald-500"
  },
  purple: {
    icon: "bg-violet-500/10 text-violet-400",
    value: "text-violet-400",
    progress: "bg-violet-500"
  },
  amber: {
    icon: "bg-amber-500/10 text-amber-400",
    value: "text-amber-400",
    progress: "bg-amber-500"
  },
  red: {
    icon: "bg-red-500/10 text-red-400",
    value: "text-red-400",
    progress: "bg-red-500"
  }
};

export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  color = "blue",
  progress
}) {
  const theme = themes[color] || themes.blue;

  const hasProgress =
    typeof progress === "number" &&
    Number.isFinite(progress);

  const progressValue = hasProgress
    ? Math.min(100, Math.max(0, progress))
    : 0;

  return (
    <article className="group relative min-w-0 overflow-hidden rounded-2xl border border-slate-800 bg-[#111c2e] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-blue-500/30 hover:shadow-xl hover:shadow-blue-950/20">

      <div className="mb-5 flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-slate-400">
          {title}
        </p>

        {Icon && (
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${theme.icon}`}
          >
            <Icon size={21} />
          </div>
        )}
      </div>

      <div
        className={`text-3xl font-bold tracking-tight tabular-nums ${theme.value}`}
      >
        {value}
      </div>

      {subtitle && (
        <p className="mt-2 text-xs leading-relaxed text-slate-500">
          {subtitle}
        </p>
      )}

      {hasProgress && (
        <div className="mt-5">
          <div
            role="progressbar"
            aria-label={title}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progressValue}
            className="h-1.5 overflow-hidden rounded-full bg-slate-800"
          >
            <div
              className={`h-full rounded-full transition-all duration-700 ${theme.progress}`}
              style={{ width: `${progressValue}%` }}
            />
          </div>
        </div>
      )}

    </article>
  );
}