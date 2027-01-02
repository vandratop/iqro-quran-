import { enStrings } from './en';
import { idStrings } from './id';

export type LocaleKey = keyof typeof idStrings;
export type LocaleMap = Partial<Record<LocaleKey, string>>;

const LOCALE_LOADERS: Record<string, () => Promise<LocaleMap>> = {
  en: async () => enStrings,
  id: async () => idStrings,
  ar: () => import('./ar').then((m) => m.arStrings),
  ru: () => import('./ru').then((m) => m.ruStrings),
  de: () => import('./de').then((m) => m.deStrings),
  fr: () => import('./fr').then((m) => m.frStrings),
  es: () => import('./es').then((m) => m.esStrings),
  nl: () => import('./nl').then((m) => m.nlStrings),
  tr: () => import('./tr').then((m) => m.trStrings),
  it: () => import('./it').then((m) => m.itStrings),
  sv: () => import('./sv').then((m) => m.svStrings),
  pl: () => import('./pl').then((m) => m.plStrings),
  pt: () => import('./pt').then((m) => m.ptStrings),
  zh: () => import('./zh').then((m) => m.zhStrings),
  ja: () => import('./ja').then((m) => m.jaStrings),
  ko: () => import('./ko').then((m) => m.koStrings),
  hi: () => import('./hi').then((m) => m.hiStrings),
  bn: () => import('./bn').then((m) => m.bnStrings),
  ms: () => import('./ms').then((m) => m.msStrings),
  fil: () => import('./fil').then((m) => m.filStrings),
  ur: () => import('./ur').then((m) => m.urStrings),
  th: () => import('./th').then((m) => m.thStrings),
  vi: () => import('./vi').then((m) => m.viStrings),
  fa: () => import('./fa').then((m) => m.faStrings),
  ku: () => import('./ku').then((m) => m.kuStrings),
  uz: () => import('./uz').then((m) => m.uzStrings),
};

export async function loadLocaleStrings(langCode: string): Promise<LocaleMap> {
  const loader = LOCALE_LOADERS[langCode];
  if (!loader) {
    return enStrings;
  }
  return loader();
}

export { enStrings, idStrings };
