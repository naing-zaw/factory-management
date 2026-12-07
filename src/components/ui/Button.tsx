import React from "react";
import { BoxIcon } from "lucide-react";
type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'success';
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: 'md' | 'sm';
  icon?: BoxIcon;
}
const VARIANTS: Record<Variant, string> = {
  primary: 'bg-brand text-white hover:bg-brand-hover',
  secondary: 'bg-white border border-line text-ink hover:bg-slate-50',
  ghost: 'text-slate-600 hover:bg-slate-100 hover:text-ink',
  danger: 'bg-white border border-red-200 text-red-700 hover:bg-red-50',
  success: 'bg-white border border-green-200 text-green-700 hover:bg-green-50'
};
export function Button({
  variant = 'primary',
  size = 'md',
  icon: Icon,
  className = '',
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  const sizeClass = size === 'md' ? 'h-9 px-3.5 text-sm' : 'h-8 px-2.5 text-[13px]';
  return <button type={type} className={`inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30 disabled:cursor-not-allowed disabled:opacity-50 ${sizeClass} ${VARIANTS[variant]} ${className}`} {...rest}>
      {Icon && <Icon size={size === 'md' ? 16 : 15} aria-hidden="true" />}
      {children}
    </button>;
}