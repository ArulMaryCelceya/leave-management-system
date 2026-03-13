import React from "react";

export default function StatusBadge({ status }) {
  const s = (status || "Pending").toLowerCase();
  if (s === "approved") return <span className="badge-approved">Approved</span>;
  if (s === "rejected") return <span className="badge-rejected">Rejected</span>;
  return <span className="badge-pending">Pending</span>;
}

