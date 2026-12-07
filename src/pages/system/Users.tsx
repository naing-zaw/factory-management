import React, { useState } from 'react';
import { KeyRound, Ban, CheckCircle2 } from 'lucide-react';
import { useStore } from '../../contexts/StoreContext';
import { useSystemActions } from '../../hooks/useSystemActions';
import { useT } from '../../hooks/useT';
import { PageHeader } from '../../components/ui/PageHeader';
import { FilterBar } from '../../components/ui/FilterBar';
import { Composer } from '../../components/ui/Composer';
import { TextField } from '../../components/ui/TextField';
import { SelectField } from '../../components/ui/SelectField';
import { DataTable, type Column } from '../../components/ui/DataTable';
import { RowActions } from '../../components/ui/RowActions';
import { Drawer } from '../../components/ui/Drawer';
import { DrawerSection } from '../../components/ui/DrawerSection';
import { DetailGrid } from '../../components/ui/DetailGrid';
import { StatusPill } from '../../components/ui/StatusPill';
import { Button } from '../../components/ui/Button';
import { ChangePasswordModal } from '../../components/users/ChangePasswordModal';
import { navGroups } from '../../data/navigation';
import { roleOptions } from '../../data/options';
import { activityAction } from '../../utils/activity';
import { formatDateTime, matchesSearch } from '../../utils/format';
import type { Role, User } from '../../types/store';

export function UsersPage() {
  const { data, currentUser } = useStore();
  const { addUser, setUserStatus } = useSystemActions();
  const t = useT();
  const [search, setSearch] = useState('');
  const [form, setForm] = useState<{name: string;username: string;password: string;role: Role | '';}>({ name: '', username: '', password: '', role: '' });
  const [error, setError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [passwordUser, setPasswordUser] = useState<User | null>(null);

  const rows = data.users.filter((u) => matchesSearch(search, u.name, u.username, u.role, t(u.role)));
  const selected = data.users.find((u) => u.id === selectedId) ?? null;

  function handleAdd() {
    const username = form.username.trim();
    if (!form.name.trim()) return setError(t('Enter a name'));
    if (!username) return setError(t('Enter a username'));
    if (/\s/.test(username)) return setError(t('Username cannot contain spaces'));
    if (data.users.some((u) => u.username.toLowerCase() === username.toLowerCase())) return setError(t('That username is already taken'));
    if (form.password.length < 6) return setError(t('Password must be at least 6 characters'));
    if (!form.role) return setError(t('Choose a role'));
    setError(null);
    addUser({ name: form.name.trim(), username, password: form.password, role: form.role });
    setForm({ name: '', username: '', password: '', role: '' });
  }

  function statusButton(u: User) {
    const self = u.id === currentUser?.id;
    const disabling = u.status === 'Active';
    return (
      <Button
        size="sm"
        variant={disabling ? 'ghost' : 'success'}
        icon={disabling ? Ban : CheckCircle2}
        disabled={self}
        title={self ? t('You cannot disable your own account') : undefined}
        onClick={() => setUserStatus(u.id, disabling ? 'Disabled' : 'Active')}>
        
        {disabling ? t('Disable') : t('Enable')}
      </Button>);

  }

  const columns: Column<User>[] = [
  {
    key: 'name',
    header: t('Name'),
    render: (u) =>
    <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-soft text-[12px] font-semibold text-brand">{u.name.charAt(0)}</span>
          <span className="font-medium">{u.name}</span>
          {u.id === currentUser?.id && <span className="text-[12px] text-subtle">({t('you')})</span>}
        </div>

  },
  { key: 'username', header: t('Username'), render: (u) => <span className="tabular-nums text-slate-600">{u.username}</span> },
  { key: 'role', header: t('Role'), render: (u) => t(u.role) },
  { key: 'status', header: t('Status'), render: (u) => <StatusPill status={u.status} /> },
  {
    key: 'actions',
    header: t('Change password'),
    align: 'right',
    render: (u) =>
    <RowActions>
          <Button size="sm" variant="secondary" icon={KeyRound} onClick={() => setPasswordUser(u)}>
            {t('Change password')}
          </Button>
          {statusButton(u)}
        </RowActions>

  }];


  const modules = selected ? navGroups.flatMap((g) => g.items).filter((i) => i.roles.includes(selected.role)) : [];
  const lastActivity = selected ? data.activity.find((a) => a.user === selected.name) : undefined;

  return (
    <div className="space-y-5">
      <PageHeader title={t('Users')} description={t('Super Admin can create users and assign roles.')} />
      <Composer title={t('New user')} hint={t('New users are Active. The role decides which modules appear in the sidebar.')} onSubmit={handleAdd} error={error}>
        <TextField label={t('Name')} value={form.name} onChange={(e) => {setForm({ ...form, name: e.target.value });setError(null);}} containerClassName="w-[200px]" />
        <TextField label={t('Username')} autoComplete="off" value={form.username} onChange={(e) => {setForm({ ...form, username: e.target.value });setError(null);}} containerClassName="w-[170px]" />
        <TextField label={t('Password')} type="password" autoComplete="new-password" value={form.password} onChange={(e) => {setForm({ ...form, password: e.target.value });setError(null);}} containerClassName="w-[170px]" />
        <SelectField
          label={t('Role')}
          value={form.role}
          onChange={(e) => {setForm({ ...form, role: e.target.value as Role });setError(null);}}
          options={[{ value: '', label: t('Choose role') }, ...roleOptions.map((r) => ({ value: r, label: t(r) }))]}
          containerClassName="w-[210px]" />
        
      </Composer>
      <FilterBar search={search} onSearchChange={setSearch} searchPlaceholder={t('Search name, username or role')} />
      <DataTable columns={columns} rows={rows} rowKey={(u) => u.id} onRowClick={(u) => setSelectedId(u.id)} />

      <Drawer
        open={!!selected}
        onClose={() => setSelectedId(null)}
        eyebrow={t('User')}
        title={selected?.name ?? ''}
        meta={selected && <StatusPill status={selected.status} />}
        footer={
        selected &&
        <>
              {statusButton(selected)}
              <Button icon={KeyRound} onClick={() => setPasswordUser(selected)}>
                {t('Change password')}
              </Button>
            </>

        }>
        
        {selected &&
        <>
            <DetailGrid
            items={[
            { label: t('Username'), value: selected.username },
            { label: t('Role'), value: t(selected.role) },
            { label: t('Last activity'), value: lastActivity ? formatDateTime(lastActivity.at) : '—' },
            { label: t('Last action'), value: lastActivity ? activityAction(lastActivity, t) : '—' }]
            } />
          
            <DrawerSection title={t('Visible modules')} aside={String(modules.length)}>
              <div className="flex flex-wrap gap-1.5">
                {modules.map((m) =>
              <span key={m.path} className="rounded-md bg-[#F1F5F9] px-2 py-0.5 text-[12px] text-slate-700">
                    {t(m.label)}
                  </span>
              )}
              </div>
            </DrawerSection>
          </>
        }
      </Drawer>

      <ChangePasswordModal user={passwordUser} onClose={() => setPasswordUser(null)} />
    </div>);

}