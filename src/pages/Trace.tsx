import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ScanLine } from 'lucide-react';
import { useStore } from '../contexts/StoreContext';
import { useT } from '../hooks/useT';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { DetailGrid } from '../components/ui/DetailGrid';
import { DataTable } from '../components/ui/DataTable';
import { StatusPill } from '../components/ui/StatusPill';
import { Button } from '../components/ui/Button';
import { ScanQrModal } from '../components/products/ScanQrModal';
import { formatDate, formatDateTime, formatNumber } from '../utils/format';
import { traceCode } from '../utils/trace';
import { round } from '../utils/stock';

export function TracePage() {
  const { code = '' } = useParams();
  const { data } = useStore();
  const t = useT();
  const [scanOpen, setScanOpen] = useState(false);
  const decoded = decodeURIComponent(code);
  const trace = traceCode(data, decoded);
  const material = (id: string) => data.materials.find((m) => m.id === id);

  const scanButton =
  <Button icon={ScanLine} onClick={() => setScanOpen(true)}>
      {t('Scan another')}
    </Button>;


  return (
    <div className="space-y-5">
      <Link to="/products" className="inline-flex items-center gap-1.5 text-[13px] font-medium text-subtle hover:text-ink">
        <ArrowLeft size={16} aria-hidden="true" />
        {t('Products')}
      </Link>

      {!trace ?
      <>
          <PageHeader title={decoded} description={t('Traceability record for one QC-passed unit.')} actions={scanButton} />
          <Card>
            <p className="py-6 text-center text-sm text-subtle">{t('No QR code matches “{code}”.', { code: decoded })}</p>
          </Card>
        </> :

      <>
          <PageHeader title={trace.qr.code} description={t('Traceability record for one QC-passed unit.')} actions={scanButton} />
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Card title={t('Unit')}>
              <DetailGrid
              items={[
              { label: t('QR code'), value: trace.qr.code },
              { label: t('Product'), value: trace.product ? `${trace.product.name} (${trace.product.id})` : '—' },
              { label: t('Batch'), value: trace.qr.batchId },
              { label: t('Production date'), value: formatDate(trace.batch?.date) },
              { label: t('Batch quantity'), value: trace.batch ? `${trace.batch.qty} ${trace.product?.unit ?? ''}` : '—', numeric: true },
              { label: t('Issued'), value: formatDateTime(trace.qr.issuedAt) }]
              } />
            
            </Card>
            <Card title={t('Quality')}>
              {trace.record ?
            <DetailGrid
              items={[
              { label: t('QC result'), value: <StatusPill status={trace.record.result === 'Pass' ? 'Passed' : 'Failed'} /> },
              { label: t('Officer'), value: trace.record.officer },
              { label: t('Checked'), value: formatDateTime(trace.record.at) },
              { label: t('Passed / failed'), value: `${trace.record.passedQty} / ${trace.record.failedQty}`, numeric: true },
              { label: t('Note'), value: trace.record.note || '—' },
              { label: t('Batch status'), value: trace.batch ? <StatusPill status={trace.batch.status} /> : '—' }]
              } /> :


            <p className="text-sm text-subtle">{t('No QC record found for this batch.')}</p>
            }
            </Card>
            <Card title={t('Materials consumed by this batch')} description={t('Drawn from stock when the batch started.')}>
              <DataTable
              compact
              rows={trace.consumed}
              rowKey={(l) => l.materialId}
              emptyText={t('No consumption recorded')}
              columns={[
              { key: 'm', header: t('Material'), render: (l) => material(l.materialId)?.name ?? l.materialId },
              { key: 'b', header: t('Batch total'), align: 'right', render: (l) => `${formatNumber(l.qty)} ${material(l.materialId)?.unit ?? ''}` },
              {
                key: 'u',
                header: t('Per unit'),
                align: 'right',
                render: (l) => `${formatNumber(round(l.qty / (trace.batch?.qty || 1)), 3)} ${material(l.materialId)?.unit ?? ''}`
              }]
              } />
            
            </Card>
            <Card title={t('Customer order')}>
              {trace.order ?
            <DetailGrid
              items={[
              { label: t('Order'), value: trace.order.id },
              { label: t('Customer'), value: trace.customer?.name ?? trace.order.customerId },
              { label: t('Order date'), value: formatDate(trace.order.date) },
              { label: t('Status'), value: <StatusPill status={trace.order.status} /> }]
              } /> :


            <p className="rounded-[10px] border border-line px-3.5 py-3 text-sm text-subtle">{t('Not yet assigned to a customer order.')}</p>
            }
            </Card>
          </div>
        </>
      }

      <ScanQrModal open={scanOpen} onClose={() => setScanOpen(false)} />
    </div>);

}