import { my } from '../data/i18n/my';
import type { Language } from '../types/store';

export type TranslateParams = Record<string, string | number>;

export function translate(lang: Language, key: string, params?: TranslateParams): string {
  let text = lang === 'my' ? my[key] ?? key : key;
  if (params) {
    for (const [k, v] of Object.entries(params)) text = text.split(`{${k}}`).join(String(v));
  }
  return text;
}