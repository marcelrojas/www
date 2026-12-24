import { SITE_URL } from '@src/types/consts';

export interface JsonLdOptions {
  title: string;
  description: string;
  url: string;
  image: string;
  datePublished: string;
  dateModified?: string;
  author: string;
  siteName: string;
  type?: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface BreadcrumbItem {
  name: string;
  url: string;
}

export function generateJsonLd(options: JsonLdOptions): string {
  const {
    title,
    description,
    url,
    image,
    datePublished,
    dateModified,
    author,
    siteName,
    type = 'BlogPosting',
  } = options;

  const jsonData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': type,
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': url,
        },
        headline: title,
        description,
        image: {
          '@type': 'ImageObject',
          url: image,
        },
        datePublished,
        dateModified,
        author: {
          '@type': 'Person',
          '@id': `${SITE_URL}/#identity`,
          name: author,
          url: SITE_URL,
        },
        publisher: {
          '@type': 'Person',
          '@id': `${SITE_URL}/#identity`,
          name: siteName,
          image: {
            '@type': 'ImageObject',
            url: `${SITE_URL}/og.png`,
          },
        },
      },
    ],
  };

  return `<script type="application/ld+json">${serializeJsonLd(jsonData)}</script>`;
}

export function generateFaqJsonLd(faqs: FaqItem[]): string {
  const jsonData = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };

  return `<script type="application/ld+json">${serializeJsonLd(jsonData)}</script>`;
}

export function generateBreadcrumbJsonLd(items: BreadcrumbItem[]): string {
  const jsonData = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };

  return `<script type="application/ld+json">${serializeJsonLd(jsonData)}</script>`;
}

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
