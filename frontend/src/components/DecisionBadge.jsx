import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock3
} from "lucide-react";

const decisions = {
  eligible: {
    label: "Eligible",
    icon: CheckCircle2,
    style: "border-emerald-500/25 bg-emerald-500/10 text-emerald-400"
  },
  ineligible: {
    label: "Ineligible",
    icon: XCircle,
    style: "border-red-500/25 bg-red-500/10 text-red-400"
  },
  insufficient_info: {
    label: "Insufficient Information",
    icon: AlertTriangle,
    style: "border-amber-500/25 bg-amber-500/10 text-amber-400"
  },
  pending: {
    label: "Awaiting Analysis",
    icon: Clock3,
    style: "border-slate-700 bg-slate-800/60 text-slate-400"
  }
};

const sizes = {
  sm: {
    container: "gap-1.5 px-2.5 py-1 text-xs",
    icon: 14
  },
  md: {
    container: "gap-2 px-3 py-2 text-sm",
    icon: 17
  },
  lg: {
    container: "gap-3 px-5 py-3 text-base",
    icon: 22
  }
};

export default function DecisionBadge({
  decision = "pending",
  size = "md"
}) {
  const config = decisions[decision] || decisions.pending;
  const sizeConfig = sizes[size] || sizes.md;
  const Icon = config.icon;

  return (
    <span
      className={`inline-flex max-w-full items-center rounded-xl border font-semibold ${config.style} ${sizeConfig.container}`}
    >
      <Icon
        size={sizeConfig.icon}
        className="shrink-0"
        aria-hidden="true"
      />

      <span>{config.label}</span>
    </span>
  );
}