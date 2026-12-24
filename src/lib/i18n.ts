export const LOCALES = ['en', 'es'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';

const dictionaries = {
  en: {
    nav: {
      portfolio: 'Portfolio',
      services: 'Services',
      blog: 'Blog',
      resources: 'Resources',
    },
    home: {
      title: 'Designer & Full-Stack Developer',
      cta: 'View selected work',
    },
    notFound: {
      heading: 'Page not found',
      back: 'Return home',
    },
  },
  es: {
    nav: {
      portfolio: 'Portafolio',
      services: 'Servicios',
      blog: 'Blog',
      resources: 'Recursos',
    },
    home: {
      title: 'Diseñador y Desarrollador Full-Stack',
      cta: 'Ver proyectos seleccionados',
    },
    notFound: {
      heading: 'Página no encontrada',
      back: 'Volver al inicio',
    },
  },
} as const satisfies Record<Locale, Record<string, Record<string, string>>>;

export type Dictionary = (typeof dictionaries)[Locale];

export function resolveLocale(rawLocale: string | undefined): Locale {
  return rawLocale === 'es' ? 'es' : DEFAULT_LOCALE;
}

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}

export function getLocaleStaticPaths() {
  return [
    { params: { locale: undefined } },
    { params: { locale: 'es' } },
  ];
}

export function localizePath(path: string, locale: Locale): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  const withSlash = clean.endsWith('/') || clean.includes('#') || clean.includes('?') ? clean : `${clean}/`;
  if (locale === DEFAULT_LOCALE) return withSlash;
  return withSlash === '/' ? '/es/' : `/es${withSlash}`;
}