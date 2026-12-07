import React from 'react';
import { inputClass } from './TextField';

interface SelectFieldProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: {value: string;label: string;}[];
  containerClassName?: string;
}

export function SelectField({ label, options, containerClassName = '', className = '', ...rest }: SelectFieldProps) {
  return (
    <label className={`flex flex-col gap-1.5 ${containerClassName}`}>
      <span className="text-[12px] font-medium text-subtle">{label}</span>
      <select className={`${inputClass} pr-8 ${className}`} {...rest}>
        {options.map((o) =>
        <option key={o.value} value={o.value}>
            {o.label}
          </option>
        )}
      </select>
    </label>);

}