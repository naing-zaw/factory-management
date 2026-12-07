import React from 'react';
import { useT } from '../../hooks/useT';

export interface Column<T> {
  key: string;
  header: React.ReactNode;
  align?: 'left' | 'right' | 'center';
  width?: string;
  render: (row: T) => React.ReactNode;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  onRowClick?: (row: T) => void;
  emptyText?: string;
  compact?: boolean;
  footer?: React.ReactNode;
}

function alignClass(align?: 'left' | 'right' | 'center'): string {
  if (align === 'right') return 'text-right tabular-nums';
  if (align === 'center') return 'text-center';
  return 'text-left';
}

export function DataTable<T>({ columns, rows, rowKey, onRowClick, emptyText, compact = false, footer }: DataTableProps<T>) {
  const t = useT();
  const cellPad = compact ? 'px-3' : 'px-4';
  const fields = columns.filter((c) => c.header !== '');
  const actions = columns.filter((c) => c.header === '');
  const empty = emptyText ?? t('No records match these filters');

  function openRow(row: T) {
    onRowClick?.(row);
  }

  return (
    <div className={`overflow-hidden border border-line bg-white ${compact ? 'rounded-[10px]' : 'rounded-[14px]'}`}>
      <div className="md:hidden">
        {rows.length === 0 ?
        <p className="px-4 py-8 text-center text-sm text-subtle">{empty}</p> :

        <ul className="divide-y divide-line">
            {rows.map((row) =>
          <li key={rowKey(row)}>
                <div
              role={onRowClick ? 'button' : undefined}
              tabIndex={onRowClick ? 0 : undefined}
              onClick={onRowClick ? () => openRow(row) : undefined}
              onKeyDown={onRowClick ? (e) => {
                if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
                  e.preventDefault();
                  openRow(row);
                }
              } : undefined}
              className={`px-4 py-3 ${onRowClick ? 'cursor-pointer active:bg-[#F8FAFC] focus:bg-[#F1F5FD] focus:outline-none' : ''}`}>
              
                  <dl className="space-y-1.5">
                    {fields.map((c) =>
                <div key={c.key} className="flex items-start justify-between gap-3">
                        <dt className="max-w-[42%] shrink-0 pt-0.5 text-[12px] text-subtle">{c.header}</dt>
                        <dd className={`min-w-0 text-right text-sm text-ink ${alignClass(c.align)}`}>{c.render(row)}</dd>
                      </div>
                )}
                  </dl>
                  {actions.length > 0 &&
              <div className="mt-3 flex flex-wrap justify-end gap-2">
                      {actions.map((c) =>
                <div key={c.key}>{c.render(row)}</div>
                )}
                    </div>
              }
                </div>
              </li>
          )}
          </ul>
        }
      </div>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-[#F8FAFC]">
              {columns.map((c) =>
              <th
                key={c.key}
                scope="col"
                style={c.width ? { width: c.width } : undefined}
                className={`h-10 whitespace-nowrap ${cellPad} text-[12px] font-medium text-subtle ${alignClass(c.align)}`}>
                
                  {c.header}
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ?
            <tr className="border-t border-line">
                <td colSpan={columns.length} className="h-24 px-4 text-center text-sm text-subtle">
                  {empty}
                </td>
              </tr> :

            rows.map((row) =>
            <tr
              key={rowKey(row)}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              onKeyDown={
              onRowClick ?
              (e) => {
                if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
                  e.preventDefault();
                  onRowClick(row);
                }
              } :
              undefined
              }
              tabIndex={onRowClick ? 0 : undefined}
              className={`border-t border-line ${onRowClick ? 'cursor-pointer hover:bg-[#F8FAFC] focus:bg-[#F1F5FD] focus:outline-none' : ''}`}>
              
                  {columns.map((c) =>
              <td key={c.key} className={`${compact ? 'h-10' : 'h-11'} ${cellPad} align-middle text-ink ${alignClass(c.align)}`}>
                      {c.render(row)}
                    </td>
              )}
                </tr>
            )
            }
          </tbody>
        </table>
      </div>
      {footer && <div className={`flex h-10 items-center justify-between border-t border-line bg-[#FBFCFD] ${cellPad} text-[13px] text-subtle`}>{footer}</div>}
    </div>);

}