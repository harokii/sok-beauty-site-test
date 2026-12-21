import type { Lang } from '../config/site';
import { en, type Dict } from './en';
import { ru } from './ru';

export type { Dict };
export type PhotoId = keyof Dict['photo'];
export function t(lang: Lang): Dict {
  return lang === 'ru' ? ru : en;
}
