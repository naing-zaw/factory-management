import { toast } from 'sonner';
import { useCommit } from './useCommit';
import { withActivity } from '../utils/activity';
import { nextSeqId } from '../utils/ids';
import type { Language, Role, StoreData, UserStatus } from '../types/store';

export type LoginResult = 'ok' | 'invalid' | 'disabled';

export function useSystemActions() {
  const { data, setData, currentUser, setCurrentUserId, commit, t } = useCommit();

  function login(username: string, password: string): LoginResult {
    const user = data.users.find((u) => u.username === username && u.password === password);
    if (!user) return 'invalid';
    if (user.status !== 'Active') return 'disabled';
    setCurrentUserId(user.id);
    setData((d) => withActivity(d, user.name, 'Login', 'Successful sign-in'));
    return 'ok';
  }

  function logout() {
    if (currentUser) setData((d) => withActivity(d, currentUser.name, 'Logout', 'Signed out'));
    setCurrentUserId(null);
  }

  function setLanguage(language: Language) {
    setData((d) => ({ ...d, language }));
  }

  function addUser(input: {name: string;username: string;password: string;role: Role;}) {
    const user = { id: nextSeqId(data.users.map((u) => u.id), 'u', 1), status: 'Active' as const, ...input };
    commit((d) => ({ ...d, users: [...d.users, user] }), 'User created', { key: '{name} ({username}) · {role}', params: { name: user.name, username: user.username, role: user.role } }, t('{name} can now sign in', { name: user.name }));
  }

  function changePassword(userId: string, password: string) {
    const user = data.users.find((u) => u.id === userId);
    if (!user) return;
    commit((d) => ({ ...d, users: d.users.map((u) => u.id === userId ? { ...u, password } : u) }), 'Password changed', { key: 'Password updated for {username}', params: { username: user.username } }, t('Password updated for {name}', { name: user.name }));
  }

  function setUserStatus(userId: string, status: UserStatus) {
    const user = data.users.find((u) => u.id === userId);
    if (!user || user.id === currentUser?.id) return;
    commit(
      (d) => ({ ...d, users: d.users.map((u) => u.id === userId ? { ...u, status } : u) }),
      status === 'Active' ? 'User enabled' : 'User disabled',
      { key: '{name} ({username})', params: { name: user.name, username: user.username } },
      status === 'Active' ? t('{name} enabled', { name: user.name }) : t('{name} disabled', { name: user.name })
    );
  }

  function saveFactory(input: {name: string;address: string;phone: string;}) {
    commit((d) => ({ ...d, factory: { ...d.factory, ...input } }), 'Factory profile', { key: 'Saved name, address and phone for {name}', params: { name: input.name } }, t('Factory profile saved'));
  }

  function setLogo(logo: string | null) {
    commit(
      (d) => ({ ...d, factory: { ...d.factory, logo } }),
      'Factory logo',
      logo ? 'Uploaded a new factory logo' : 'Restored the Northmill example logo',
      logo ? t('Logo updated') : t('Example logo restored')
    );
  }

  function logBackup() {
    setData((d) => withActivity(d, currentUser?.name ?? 'System', 'Backup', 'Downloaded backup JSON'));
    toast.success(t('Backup downloaded'));
  }

  /** Replaces the store exactly as stored in the file. Nothing further is written. */
  function restoreData(next: StoreData) {
    setData({ ...next, language: next.language === 'my' ? 'my' : 'en' });
    setCurrentUserId(null);
    toast.success(t('Data restored. Please sign in again.'));
  }

  return { login, logout, setLanguage, addUser, changePassword, setUserStatus, saveFactory, setLogo, logBackup, restoreData };
}