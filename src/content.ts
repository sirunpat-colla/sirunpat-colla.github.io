import { dataEn, dataTh } from './data'
import type { Lang, SiteData } from './types'

export const content: Record<Lang, SiteData> = { en: dataEn, th: dataTh }

export const DEFAULT_LANG: Lang = 'en'

export const isLang = (v: unknown): v is Lang => v === 'en' || v === 'th'
