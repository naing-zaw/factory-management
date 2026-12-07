import React from 'react';
import { useT } from '../../hooks/useT';

export interface PrintColumn<T> {
  key: string;
  header: string;
  align?: 'left' | 'right';
  render: (row: T) => React.ReactNode;
}

interface PrintTableProps<T> {
  columns: PrintColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  totals?: React.ReactNode[];
}

export function PrintTable<T>({ columns, rows, rowKey, totals }: PrintTableProps<T>) {
  const t = useT();
  const align = (a?: 'left' | 'right') => a === 'right' ? 'text-right tabular-nums' : 'text-left';
  return (
    <table className="w-full border-collapse text-[12px]">
      <thead>
        <tr className="border-b-2 border-ink">
          {columns.map((c) =>
          <th key={c.key} className={`py-2 pr-3 font-semibold ${align(c.align)}`}>
              {c.header}
            </th>
          )}
        </tr>
      </thead>
      <tbody>
        {rows.length === 0 ?
        <tr>
            <td colSpan={columns.length} className="py-6 text-center text-subtle">
              {t('No records match these filters')}
            </td>
          </tr> :

        rows.map((r) =>
        <tr key={rowKey(r)} className="border-b border-line">
              {columns.map((c) =>
          <td key={c.key} className={`py-2 pr-3 ${align(c.align)}`}>
                  {c.render(r)}
                </td>
          )}
            </tr>
        )
        }
      </tbody>
      {totals &&
      <tfoot>
          <tr className="border-t-2 border-ink font-semibold">
            {totals.map((cell, i) =>
          <td key={i} className={`py-2 pr-3 ${align(columns[i]?.align)}`}>
                {cell}
              </td>
          )}
          </tr>
        </tfoot>
      }
    </table>);

}