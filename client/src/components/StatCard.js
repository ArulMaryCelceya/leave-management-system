import React from "react";

export default function StatCard({ title, value, tone = "blue", subtitle }) {
  const toneClass =
    tone === "green"
      ? "from-brand-green-600 to-brand-green-500"
      : tone === "red"
      ? "from-rose-600 to-rose-500"
      : tone === "amber"
      ? "from-amber-600 to-amber-500"
      : "from-brand-blue-600 to-brand-blue-500";

  return (
    <div className="card p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-xs font-bold uppercase tracking-wide text-slate-500">{title}</div>
          <div className="mt-2 text-2xl font-extrabold text-slate-900">{value}</div>
          {subtitle ? <div className="mt-1 text-xs text-slate-500">{subtitle}</div> : null}
        </div>
        <div className={`h-12 w-12 rounded-2xl bg-gradient-to-br ${toneClass} opacity-90`} />
      </div>
    </div>
  );
}

