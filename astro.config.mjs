// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import partytown from '@astrojs/partytown';

// https://astro.build/config
export default defineConfig({
  site: 'https://marcelrojas.net',
  output: 'static',

  trailingSlash: 'always',

  build: {
    format: 'directory',
  },

  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'es'],
    routing: {
      fallbackType: 'rewrite',
      prefixDefaultLocale: false,
    },
    fallback: {
      es: 'en',
    },
  },

  security: {
    checkOrigin: true,
  },

  // Rendimiento: Configuración de Prefetch unificada
  prefetch: {
    defaultStrategy: 'viewport', // Carga enlaces cuando entran en pantalla
    prefetchAll: false, // Evita cargar todos los enlaces de la página de golpe
  },

  // Optimizaciones de compilación (Vite)
  vite: {
    build: {
      sourcemap: false, // Menor peso en build final y seguridad
      cssCodeSplit: true, // Asegura que el CSS se divida por chunks
      cssMinify: 'lightningcss',
    },
    css: {
      transformer: 'lightningcss',
    },
  },

  devToolbar: {
    enabled: false,
  },

  integrations: [
    mdx(),
    sitemap({
      filter: (page) => {
        const { pathname } = new URL(page);
        return (
          !pathname.startsWith('/subdomains') &&
          pathname !== '/404' &&
          pathname !== '/404/' &&
          pathname !== '/es/404' &&
          pathname !== '/es/404/'
        );
      },
      i18n: {
        defaultLocale: 'en',
        locales: {
          en: 'en-US',
          es: 'es-VE',
        },
      },
    }),
    partytown({
      config: {
        forward: ['dataLayer.push', 'gtag']
      },
    }),
  ],
});