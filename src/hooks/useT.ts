import { useCallback } from 'react';
import { useStore } from '../contexts/StoreContext';
import { translate, type TranslateParams } from '../utils/i18n';

export type TFunction = (key: string, params?: TranslateParams) => string;

export function useT(): TFunction {
  const { data } = useStore();
  return useCallback((key: string, params?: TranslateParams) => translate(data.language, key, params), [data.language]);
}