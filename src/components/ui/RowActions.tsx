import React from 'react';

/** Wraps buttons inside a clickable table row so they don't also open the row drawer. */
export function RowActions({ children }: {children: React.ReactNode;}) {
  return (
    <div
      className="flex items-center justify-end gap-2"
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => e.stopPropagation()}>
      
      {children}
    </div>);

}