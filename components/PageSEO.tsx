import { useEffect } from 'react';

export const SITE_CANONICAL_ORIGIN = 'https://www.iqroquran.online';
export const DEFAULT_OG_IMAGE = `${SITE_CANONICAL_ORIGIN}/icons/icon-512x512.png`;

export interface PageSEOProps {
  title: string;
  description: string;
  keywords?: string;
  path?: string;
  image?: string;
  type?: 'website' | 'article';
  noindex?: boolean;
  locale?: string;
}

function upsertMetaTag(
  attr: 'name' | 'property',
  key: string,
  content: string
): void {
  if (typeof document === 'undefined') return;
  let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonicalLink(href: string): void {
  if (typeof document === 'undefined') return;
  let link = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export function buildCanonicalUrl(path?: string): string {
  const rawPath =
    typeof path === 'string' && path.trim()
      ? path.trim()
      : typeof window !== 'undefined'
        ? window.location.pathname
        : '/';
  const normalized = rawPath.startsWith('/') ? rawPath : `/${rawPath}`;
  const clean = normalized.replace(/#.*$/, '');
  return `${SITE_CANONICAL_ORIGIN}${clean === '' ? '/' : clean}`;
}

/**
 * Reusable zero-layout SEO component that dynamically updates document title,
 * meta description, keywords, Open Graph, Twitter Card, robots, and canonical URL
 * per route without altering any visual layout.
 */
const PageSEO: React.FC<PageSEOProps> = ({
  title,
  description,
  keywords,
  path,
  image = DEFAULT_OG_IMAGE,
  type = 'website',
  noindex = false,
  locale,
}) => {
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const canonicalUrl = buildCanonicalUrl(path);
    const robotsValue = noindex
      ? 'noindex, nofollow'
      : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

    document.title = title;

    upsertMetaTag('name', 'description', description);
    if (keywords && keywords.trim()) {
      upsertMetaTag('name', 'keywords', keywords.trim());
    }
    upsertMetaTag('name', 'robots', robotsValue);
    upsertMetaTag('name', 'googlebot', robotsValue);

    // Open Graph (WhatsApp, Facebook, Telegram)
    upsertMetaTag('property', 'og:type', type);
    upsertMetaTag('property', 'og:site_name', 'IQRO QURAN');
    upsertMetaTag('property', 'og:title', title);
    upsertMetaTag('property', 'og:description', description);
    upsertMetaTag('property', 'og:url', canonicalUrl);
    upsertMetaTag('property', 'og:image', image);
    if (locale) {
      upsertMetaTag('property', 'og:locale', locale.replace('-', '_'));
    }

    // Twitter / X Cards
    upsertMetaTag('name', 'twitter:card', 'summary_large_image');
    upsertMetaTag('name', 'twitter:title', title);
    upsertMetaTag('name', 'twitter:description', description);
    upsertMetaTag('name', 'twitter:url', canonicalUrl);
    upsertMetaTag('name', 'twitter:image', image);

    // Canonical URL
    upsertCanonicalLink(canonicalUrl);
  }, [title, description, keywords, path, image, type, noindex, locale]);

  return null;
};

export default PageSEO;
