import React from 'react';

export function NorthmillMark({ size = 32 }: {size?: number;}) {
  return (
    <div
      className="flex shrink-0 items-center justify-center rounded-[8px] bg-brand"
      style={{ width: size, height: size }}
      role="img"
      aria-label="Northmill">
      
      <svg width={size * 0.6} height={size * 0.6} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M6 18V6l12 12V6" stroke="white" strokeWidth="2.4" strokeLinecap="square" strokeLinejoin="miter" />
      </svg>
    </div>);

}