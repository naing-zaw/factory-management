import React from 'react';

export const inputClass =
'h-9 w-full rounded-lg border border-line bg-white px-3 text-sm text-ink placeholder:text-slate-400 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15 read-only:bg-[#F8FAFC] read-only:text-subtle';

interface TextFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  containerClassName?: string;
}

export const TextField = React.forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
{ label, containerClassName = '', className = '', ...rest },
ref)
{
  return (
    <label className={`flex flex-col gap-1.5 ${containerClassName}`}>
      <span className="text-[12px] font-medium text-subtle">{label}</span>
      <input ref={ref} className={`${inputClass} ${className}`} {...rest} />
    </label>);

});