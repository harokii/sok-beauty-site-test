export type Lang = 'en' | 'ru';
export const LANG: Lang = process.env.SITE_LANG === 'ru' ? 'ru' : 'en';
export const URLS: Record<Lang, string> = {
  en: process.env.SITE_EN_URL ?? 'https://example.com',
  ru: process.env.SITE_RU_URL ?? 'https://ru.example.com',
};
