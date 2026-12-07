import React, { useEffect, useState } from 'react';
import { KeyRound } from 'lucide-react';
import { useSystemActions } from '../../hooks/useSystemActions';
import { useT } from '../../hooks/useT';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { TextField } from '../ui/TextField';
import { InlineError } from '../ui/InlineError';
import type { User } from '../../types/store';

export function ChangePasswordModal({ user, onClose }: {user: User | null;onClose: () => void;}) {
  const { changePassword } = useSystemActions();
  const t = useT();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setPassword('');
    setConfirm('');
    setError(null);
  }, [user?.id]);

  function save() {
    if (!user) return;
    if (password.length < 6) return setError(t('Password must be at least 6 characters'));
    if (password !== confirm) return setError(t('The two passwords do not match'));
    changePassword(user.id, password);
    onClose();
  }

  return (
    <Modal
      open={!!user}
      onClose={onClose}
      title={t('Change password')}
      description={user ? `${user.name} · ${user.username}` : undefined}
      footer={
      <>
          <Button variant="secondary" onClick={onClose}>
            {t('Cancel')}
          </Button>
          <Button icon={KeyRound} onClick={save}>
            {t('Save')}
          </Button>
        </>
      }>
      
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}>
        
        <TextField label={t('New password')} type="password" autoComplete="new-password" value={password} onChange={(e) => {setPassword(e.target.value);setError(null);}} autoFocus />
        <TextField label={t('Confirm password')} type="password" autoComplete="new-password" value={confirm} onChange={(e) => {setConfirm(e.target.value);setError(null);}} />
      </form>
      {error && <InlineError>{error}</InlineError>}
    </Modal>);

}