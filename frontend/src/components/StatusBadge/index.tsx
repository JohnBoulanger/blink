import "./style.css";

// live: happening now; success: agreed or approved; pending: waiting on someone;
// ended: over or refused; plain: the usual state, shown as quiet text without a mark
export type StatusTone = "live" | "success" | "pending" | "ended" | "plain";

interface StatusBadgeProps {
  tone?: StatusTone;
  children: React.ReactNode;
}

// each tone's mark has its own shape, so colour is never the only difference
export default function StatusBadge({ tone = "pending", children }: StatusBadgeProps) {
  return (
    <span className={`StatusBadge StatusBadge-${tone}`}>
      {tone !== "plain" && <span className="StatusBadge-mark" aria-hidden="true" />}
      {children}
    </span>
  );
}
