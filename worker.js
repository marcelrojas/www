const SUBDOMAIN_MAP = {
  'curriculum.marcelrojas.net': '/subdomains/curriculum',
  'sound.marcelrojas.net': '/subdomains/sound',
};

const APEX_SUBDOMAIN_REDIRECTS = [
  { prefixes: ['/subdomains/curriculum', '/cv'], host: 'curriculum.marcelrojas.net' },
  { prefixes: ['/subdomains/sound', '/sound'], host: 'sound.marcelrojas.net' },
];

const STATIC_EXT_REGEX =
  /\.(png|jpg|jpeg|gif|webp|avif|svg|ico|css|js|mjs|woff2?|ttf|txt|xml|webmanifest|json|webm|vtt)$/i;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const hostname = url.hostname.toLowerCase();

    if (hostname === 'www.marcelrojas.net') {
      url.hostname = 'marcelrojas.net';
      return Response.redirect(url.toString(), 301);
    }

    if (
      url.pathname.startsWith('/_astro/') ||
      STATIC_EXT_REGEX.test(url.pathname)
    ) {
      return env.ASSETS.fetch(request);
    }

    if (hostname === 'marcelrojas.net') {
      for (const rule of APEX_SUBDOMAIN_REDIRECTS) {
        for (const prefix of rule.prefixes) {
          if (url.pathname === prefix || url.pathname.startsWith(`${prefix}/`)) {
            const remainder = url.pathname.slice(prefix.length) || '/';
            url.hostname = rule.host;
            url.pathname = remainder;
            return Response.redirect(url.toString(), 301);
          }
        }
      }
    }

    const basePath = SUBDOMAIN_MAP[hostname];
    if (basePath && !url.pathname.startsWith(basePath)) {
      const cleanPath = url.pathname === '/' ? '' : url.pathname;
      url.pathname = `${basePath}${cleanPath}`;
      return env.ASSETS.fetch(new Request(url.toString(), request));
    }

    return env.ASSETS.fetch(request);
  },
};
