import { toast } from 'sonner';
import { useStore } from '../contexts/StoreContext';
import { withActivity, type ActivityDetail } from '../utils/activity';
import { useT } from './useT';
import type { StoreData } from '../types/store';

/** Shared plumbing for actions: apply a change, prepend an activity row, and confirm with a toast. */
export function useCommit() {
  const store = useStore();
  const t = useT();
  const actor = store.currentUser?.name ?? 'System';

  function commit(mutate: (d: StoreData) => StoreData, action: string, detail: ActivityDetail | string, message?: string) {
    store.setData((d) => withActivity(mutate(d), actor, action, detail));
    if (message) toast.success(message);
  }

  return { ...store, t, actor, commit };
}