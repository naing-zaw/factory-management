import React from "react";
import { BoxIcon } from "lucide-react";
interface KpiCardProps {
  label: string;
  value: string;
  hint?: React.ReactNode;
  icon: BoxIcon;
  tone?: 'default' | 'negative' | 'warning' | 'positive';
}
const TONES = {
  default: 'text-ink',
  negative: 'text-red-700',
  warning: 'text-amber-700',
  positive: 'text-green-700'
};
export function KpiCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = 'default'
}: KpiCardProps) {
  return <div className="rounded-[14px] border border-line bg-white p-5">
      <div className="flex items-center justify-between">
        <span className="text-[13px] font-medium text-subtle">{label}</span>
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F1F5F9] text-slate-600">
          <Icon size={18} aria-hidden="true" />
        </span>
      </div>
      <div className={`mt-3 text-[22px] font-semibold leading-7 tracking-tight tabular-nums sm:text-[24px] sm:leading-8 ${TONES[tone]}`}>{value}</div>
      {hint && <div className="mt-1 text-[12px] text-subtle">{hint}</div>}
    </div>;
}