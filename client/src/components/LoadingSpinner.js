import React from "react";

export default function LoadingSpinner({ label = "Loading..." }) {
  return (
    <div className="flex items-center gap-2 text-slate-600">
      <div className="h-4 w-4 rounded-full border-2 border-slate-300 border-t-brand-blue-600 animate-spin" />
      <span className="text-sm">{label}</span>
    </div>
  );
}

