import { STATUSES } from "../lib/features.js";

export default function StatusBadge({ status }) {
  const meta = STATUSES[status] ?? STATUSES["not-recorded"];
  const Icon = meta.icon;
  return (
    <span className={`status status-${status}`}>
      <Icon aria-hidden="true" strokeWidth={2} />
      {meta.label}
    </span>
  );
}
