import React from 'react';
import { Link } from 'react-router-dom';
import { QrCode as QrIcon } from 'lucide-react';
import { useStore } from '../../contexts/StoreContext';
import { useT } from '../../hooks/useT';
import { Card } from '../ui/Card';
import { formatDate } from '../../utils/format';

export function QrCodesPanel({ onShowAll }: {onShowAll: () => void;}) {
  const { data } = useStore();
  const t = useT();
  const shown = data.qrCodes.slice(0, 6);
  const rest = data.qrCodes.length - shown.length;
  const productName = (id: string) => data.products.find((p) => p.id === id)?.name ?? id;

  return (
    <Card title={t('QC Passed QR Codes')} description={t('QC-passed units can be scanned to open their traceability record.')}>
      {data.qrCodes.length === 0 ?
      <p className="py-6 text-center text-sm text-subtle">{t('No QR codes issued yet.')}</p> :

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-7">
          {shown.map((qr) =>
        <Link
          key={qr.code}
          to={`/trace/${encodeURIComponent(qr.code)}`}
          className="flex flex-col items-start gap-2 rounded-[10px] border border-line bg-white p-3 text-left transition-colors hover:border-brand/40 hover:bg-[#F8FAFC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30">
          
              <span className="flex h-10 w-10 items-center justify-center rounded-md bg-[#F1F5F9] text-ink">
                <QrIcon size={22} aria-hidden="true" />
              </span>
              <span className="text-[12px] font-semibold tabular-nums text-ink">{qr.code}</span>
              <span className="text-[12px] text-subtle">
                {productName(qr.productId)} · {formatDate(qr.issuedAt)}
              </span>
            </Link>
        )}
          {rest > 0 &&
        <button
          type="button"
          onClick={onShowAll}
          className="flex flex-col items-center justify-center gap-1 rounded-[10px] border border-dashed border-line bg-[#FBFCFD] p-3 text-center hover:bg-[#F8FAFC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30">
          
              <span className="text-[20px] font-semibold tabular-nums text-ink">+{rest}</span>
              <span className="text-[12px] text-subtle">{t('more codes')}</span>
            </button>
        }
        </div>
      }
    </Card>);

}