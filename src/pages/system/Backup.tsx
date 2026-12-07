import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, Upload, AlertTriangle, FileJson } from 'lucide-react';
import { useStore } from '../../contexts/StoreContext';
import { useSystemActions } from '../../hooks/useSystemActions';
import { useT } from '../../hooks/useT';
import { PageHeader } from '../../components/ui/PageHeader';
import { FilterBar } from '../../components/ui/FilterBar';
import { Card } from '../../components/ui/Card';
import { DataTable, type Column } from '../../components/ui/DataTable';
import { Drawer } from '../../components/ui/Drawer';
import { DetailGrid } from '../../components/ui/DetailGrid';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { InlineError } from '../../components/ui/InlineError';
import { ACTIVITY_LIMIT, activityAction, activityDetail, isStoreData } from '../../utils/activity';
import { TODAY, formatDateTime, matchesSearch } from '../../utils/format';
import type { Activity, StoreData } from '../../types/store';

export function BackupPage() {
  const { data } = useStore();
  const { logBackup, restoreData } = useSystemActions();
  const t = useT();
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<{name: string;data: StoreData;} | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const latest = data.activity.slice(0, ACTIVITY_LIMIT);
  const actionOf = (a: Activity) => activityAction(a, t);
  const detailOf = (a: Activity) => activityDetail(a, t);
  const rows = latest.filter((a) => matchesSearch(search, a.user, a.action, actionOf(a), a.details, detailOf(a)));
  const selected = data.activity.find((a) => a.id === selectedId) ?? null;

  function download() {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `northmill-backup-${TODAY}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    logBackup();
  }

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    setPending(null);
    setFileError(null);
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed: unknown = JSON.parse(String(reader.result));
        if (!isStoreData(parsed)) {
          setFileError('This file is not a Northmill backup.');
          return;
        }
        setPending({ name: file.name, data: parsed });
      } catch {
        setFileError('This file is not a Northmill backup.');
      }
    };
    reader.onerror = () => setFileError('This file is not a Northmill backup.');
    reader.readAsText(file);
  }

  function restore() {
    if (!pending) return;
    restoreData(pending.data);
    setConfirmOpen(false);
    navigate('/login');
  }

  const columns: Column<Activity>[] = [
  { key: 'at', header: t('Date & Time'), width: '200px', render: (a) => <span className="tabular-nums">{formatDateTime(a.at)}</span> },
  { key: 'user', header: t('User'), width: '170px', render: (a) => a.user },
  { key: 'action', header: t('Action'), width: '170px', render: (a) => <span className="font-medium">{actionOf(a)}</span> },
  { key: 'details', header: t('Details'), render: (a) => <span className="text-slate-600">{detailOf(a)}</span> }];


  return (
    <div className="space-y-5">
      <PageHeader title={t('Backup & Activity Logs')} description={t("Back up or restore this device's records, and review who did what.")} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card title={t('Data Backup')} description={t('Save a complete copy of this device’s local data')}>
          <div className="flex flex-col gap-3 rounded-[10px] border border-line bg-[#FBFCFD] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-3">
              <FileJson size={18} className="shrink-0 text-slate-500" aria-hidden="true" />
              <div className="truncate text-[13px] tabular-nums text-subtle">northmill-backup-{TODAY}.json</div>
            </div>
            <Button icon={Download} onClick={download}>
              {t('Download Backup JSON')}
            </Button>
          </div>
          <p className="mt-2 text-[12px] text-subtle">{t('Includes every record, the factory profile and the activity log.')}</p>
        </Card>

        <Card title={t('Restore Data')} description={t('Load a Northmill backup file.')}>
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <input ref={fileRef} type="file" accept="application/json,.json" onChange={onFile} className="sr-only" aria-label={t('Backup file')} />
              <Button variant="secondary" icon={Upload} onClick={() => fileRef.current?.click()}>
                {t('Choose file')}
              </Button>
              <span className="min-w-0 truncate text-[13px] text-subtle">{pending?.name ?? t('No file selected')}</span>
              <Button variant="danger" className="ml-auto" disabled={!pending} onClick={() => setConfirmOpen(true)}>
                {t('Restore')}
              </Button>
            </div>
            {fileError && <InlineError>{t(fileError)}</InlineError>}
            <p className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[13px] text-amber-800">
              <AlertTriangle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
              {t('Restore replaces the records stored on this device and returns you to the login screen.')}
            </p>
          </div>
        </Card>
      </div>

      <div className="flex items-end justify-between">
        <div>
          <span className="inline-flex h-6 items-center rounded-full bg-[#F1F5F9] px-2.5 text-[12px] font-medium text-slate-700">{t('Audit trail')}</span>
          <h2 className="mt-2 text-[15px] font-semibold text-ink">{t('Activity Logs')}</h2>
        </div>
        <span className="text-[12px] text-subtle">{t('Showing the latest {n}', { n: ACTIVITY_LIMIT })}</span>
      </div>
      <FilterBar search={search} onSearchChange={setSearch} searchPlaceholder={t('Search user, action or details')} />
      <DataTable columns={columns} rows={rows} rowKey={(a) => a.id} onRowClick={(a) => setSelectedId(a.id)} footer={<span className="tabular-nums">{t('{shown} of {total} entries', { shown: rows.length, total: latest.length })}</span>} />

      <Drawer open={!!selected} onClose={() => setSelectedId(null)} eyebrow={t('Activity')} title={selected ? actionOf(selected) : ''}>
        {selected &&
        <DetailGrid
          items={[
          { label: t('Date & Time'), value: formatDateTime(selected.at) },
          { label: t('User'), value: selected.user },
          { label: t('Action'), value: actionOf(selected) },
          { label: t('Details'), value: detailOf(selected) }]
          } />

        }
      </Drawer>

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title={t('Restore data?')}
        footer={
        <>
            <Button variant="secondary" onClick={() => setConfirmOpen(false)}>
              {t('Cancel')}
            </Button>
            <Button className="!bg-red-600 hover:!bg-red-700" onClick={restore}>
              {t('Restore')}
            </Button>
          </>
        }>
        
        <p className="text-sm text-ink">{t('This replaces the records stored on this device and returns you to the login screen.')}</p>
        <p className="text-[12px] tabular-nums text-subtle">{pending?.name}</p>
      </Modal>
    </div>);

}