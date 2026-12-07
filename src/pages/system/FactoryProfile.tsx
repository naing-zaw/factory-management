import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw, Save, Upload } from 'lucide-react';
import { useStore } from '../../contexts/StoreContext';
import { useSystemActions } from '../../hooks/useSystemActions';
import { useT } from '../../hooks/useT';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card } from '../../components/ui/Card';
import { TextField } from '../../components/ui/TextField';
import { Button } from '../../components/ui/Button';
import { InlineError } from '../../components/ui/InlineError';
import { FactoryMark } from '../../components/layout/FactoryMark';
import { NorthmillMark } from '../../components/layout/NorthmillMark';
import { TODAY, TODAY_MMDD, formatDate } from '../../utils/format';

export function FactoryProfilePage() {
  const { data } = useStore();
  const { saveFactory, setLogo } = useSystemActions();
  const t = useT();
  const fileRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState({ name: data.factory.name, address: data.factory.address, phone: data.factory.phone });
  const [error, setError] = useState<string | null>(null);
  const [logoError, setLogoError] = useState<string | null>(null);
  const dirty = form.name !== data.factory.name || form.address !== data.factory.address || form.phone !== data.factory.phone;

  useEffect(() => {
    setForm({ name: data.factory.name, address: data.factory.address, phone: data.factory.phone });
  }, [data.factory.name, data.factory.address, data.factory.phone]);

  function onLogo(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    setLogoError(null);
    if (!file) return;
    if (file.type !== 'image/png' && file.type !== 'image/jpeg') {
      setLogoError(t('Choose a PNG or JPG image'));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setLogo(String(reader.result));
    reader.readAsDataURL(file);
  }

  function save(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) return setError(t('Factory name is required'));
    setError(null);
    saveFactory({ name: form.name.trim(), address: form.address.trim(), phone: form.phone.trim() });
  }

  const preview = { ...data.factory, ...form };

  return (
    <div className="space-y-5">
      <PageHeader
        title={t('Factory Profile')}
        description={t('The factory name and logo appear on every page, printed report, invoice, and receipt. Northmill remains the software owner.')} />
      
      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[1fr_380px]">
        <Card title={t('Identity')} description={t('Shown in the top bar, login card, reports, invoices and receipts.')}>
          <div>
            <span className="text-[12px] font-medium text-subtle">{t('Factory logo')}</span>
            <div className="mt-1.5 flex flex-wrap items-center gap-3">
              <FactoryMark factory={data.factory} size={48} />
              <input ref={fileRef} type="file" accept="image/png,image/jpeg" onChange={onLogo} className="sr-only" aria-label={t('Factory logo')} />
              <Button variant="secondary" size="sm" icon={Upload} onClick={() => fileRef.current?.click()}>
                {t('Upload PNG or JPG')}
              </Button>
              <Button variant="ghost" size="sm" icon={RotateCcw} onClick={() => setLogo(null)} disabled={!data.factory.logo}>
                {t('Use example logo')}
              </Button>
            </div>
            <p className="mt-1.5 text-[12px] text-subtle">{t('The logo applies immediately in the sidebar and top bar.')}</p>
            {logoError &&
            <div className="mt-2">
                <InlineError>{logoError}</InlineError>
              </div>
            }
          </div>
          <form noValidate onSubmit={save} className="mt-5 space-y-4 border-t border-line pt-5">
            <TextField label={t('Factory name')} value={form.name} onChange={(e) => {setForm({ ...form, name: e.target.value });setError(null);}} />
            <TextField label={t('Address printed on invoices')} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            <TextField label={t('Phone printed on invoices')} type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} containerClassName="w-full sm:w-[260px]" />
            {error && <InlineError>{error}</InlineError>}
            <div className="flex items-center gap-2">
              <Button type="submit" icon={Save}>
                {t('Save')}
              </Button>
              {dirty &&
              <Button variant="secondary" onClick={() => setForm({ name: data.factory.name, address: data.factory.address, phone: data.factory.phone })}>
                  {t('Discard changes')}
                </Button>
              }
              <span className="ml-auto text-[12px] text-subtle">{dirty ? t('Unsaved changes') : t('All changes saved')}</span>
            </div>
          </form>
        </Card>

        <Card title={t('Invoice header preview')}>
          <div className="rounded-[10px] border border-line p-4">
            <div className="flex items-start gap-3">
              <FactoryMark factory={preview} size={36} />
              <div className="min-w-0">
                <div className="text-sm font-semibold text-ink">{preview.name || t('Factory name')}</div>
                <div className="mt-0.5 text-[12px] text-subtle">{preview.address || t('Address')}</div>
                <div className="text-[12px] tabular-nums text-subtle">{preview.phone || t('Phone')}</div>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-line pt-3 text-[12px] text-subtle">
              <span className="font-medium text-ink">
                {t('Invoice')} INV-{TODAY_MMDD}-001
              </span>
              <span className="tabular-nums">{formatDate(TODAY)}</span>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 text-[12px] text-subtle">
            <NorthmillMark size={18} />
            {t('Software by Northmill')}
          </div>
        </Card>
      </div>
    </div>);

}