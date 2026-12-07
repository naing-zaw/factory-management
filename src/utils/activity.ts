import type { Activity, StoreData } from '../types/store';
import type { TranslateParams } from './i18n';
import { nowIso } from './format';
import { activityId } from './ids';

export const ACTIVITY_LIMIT = 100;

export interface ActivityDetail {
  key: string;
  params?: Record<string, string | number>;
}

const TRANSLATED_PARAMS = new Set(['method', 'type', 'role']);

export function fillTemplate(template: string, params?: Record<string, string | number>): string {
  let text = template;
  if (params) {
    for (const [k, v] of Object.entries(params)) text = text.split(`{${k}}`).join(String(v));
  }
  return text;
}

export function withActivity(data: StoreData, user: string, action: string, detail: ActivityDetail | string): StoreData {
  const detailObj: ActivityDetail = typeof detail === 'string' ? { key: detail } : detail;
  const row: Activity = {
    id: activityId(),
    at: nowIso(),
    user,
    action,
    details: fillTemplate(detailObj.key, detailObj.params),
    detailKey: detailObj.key,
    detailParams: detailObj.params
  };
  return { ...data, activity: [row, ...data.activity].slice(0, ACTIVITY_LIMIT) };
}

export function activityAction(row: Activity, t: (key: string, params?: TranslateParams) => string): string {
  return t(row.action);
}

export function activityDetail(row: Activity, t: (key: string, params?: TranslateParams) => string): string {
  if (!row.detailKey) return row.details;
  const params: TranslateParams = {};
  if (row.detailParams) {
    for (const [k, v] of Object.entries(row.detailParams)) {
      params[k] = TRANSLATED_PARAMS.has(k) ? t(String(v)) : v;
    }
  }
  return t(row.detailKey, params);
}

const REQUIRED_ARRAYS: (keyof StoreData)[] = [
'users',
'materials',
'purchases',
'products',
'batches',
'qcRecords',
'qrCodes',
'wastage',
'customers',
'orders',
'invoices',
'activity'];


export function isStoreData(value: unknown): value is StoreData {
  if (!value || typeof value !== 'object') return false;
  const obj = value as Record<string, unknown>;
  const arraysOk = REQUIRED_ARRAYS.every((k) => Array.isArray(obj[k]));
  const factory = obj.factory as Record<string, unknown> | undefined;
  return arraysOk && !!factory && typeof factory.name === 'string';
}