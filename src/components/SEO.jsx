import { useEffect } from 'react';
import { getGamePath, SITE_URL } from '../data/games';

const DEFAULT_DESCRIPTION =
  'Play free online browser games at NEON ARCADE. Enjoy Neon Snake, Cyber 2048, Memory Matrix and Quantum X/O on desktop or mobile.';
const OG_IMAGE_URL = `${SITE_URL}/og-image.png`;

function setMeta(attribute, key, content) {
  let element = document.head.querySelector(`meta[${attribute}="${key}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

export default function SEO({ game = null, notFound = false }) {
  useEffect(() => {
    const title = notFound
      ? 'Page Not Found | NEON ARCADE'
      : game
        ? `${game.title} – Play Free Online | NEON ARCADE`
        : 'NEON ARCADE – Play Free Online Mini Games';

    const description = notFound
      ? 'The page you requested could not be found. Return to NEON ARCADE to play free browser games.'
      : game?.description ?? DEFAULT_DESCRIPTION;

    const routePath = getGamePath(game);
    const canonicalUrl = `${SITE_URL}${routePath}`;

    document.title = title;
    setMeta('name', 'description', description);
    setMeta('name', 'robots', notFound ? 'noindex, nofollow' : 'index, follow');
    setMeta('property', 'og:type', 'website');
    setMeta('property', 'og:site_name', 'NEON ARCADE');
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:url', notFound ? `${SITE_URL}${window.location.pathname}` : canonicalUrl);
    setMeta('property', 'og:image', OG_IMAGE_URL);
    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:title', title);
    setMeta('name', 'twitter:description', description);
    setMeta('name', 'twitter:image', OG_IMAGE_URL);

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (notFound) {
      canonical?.remove();
    } else {
      if (!canonical) {
        canonical = document.createElement('link');
        canonical.rel = 'canonical';
        document.head.appendChild(canonical);
      }
      canonical.href = canonicalUrl;
    }

    const structuredData = notFound
      ? null
      : game
        ? {
            '@context': 'https://schema.org',
            '@type': 'VideoGame',
            name: game.title,
            description: game.description,
            url: canonicalUrl,
            image: OG_IMAGE_URL,
            gamePlatform: ['Web browser', 'Mobile browser', 'Desktop browser'],
            applicationCategory: 'Game',
            operatingSystem: 'Any',
            isAccessibleForFree: true,
            publisher: { '@type': 'Organization', name: 'NEON ARCADE' },
          }
        : {
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: 'NEON ARCADE',
            url: SITE_URL,
            description,
          };

    let script = document.getElementById('neon-arcade-structured-data');
    if (structuredData) {
      if (!script) {
        script = document.createElement('script');
        script.id = 'neon-arcade-structured-data';
        script.type = 'application/ld+json';
        document.head.appendChild(script);
      }
      script.textContent = JSON.stringify(structuredData);
    } else {
      script?.remove();
    }
  }, [game, notFound]);

  return null;
}

export function GameSeoContent({ game }) {
  if (!game) return null;

  return (
    <section className="seo-content" aria-labelledby="game-guide-title">
      <h2 id="game-guide-title">About {game.title}</h2>
      <p>{game.description}</p>
      <h3>How to play</h3>
      <p>{game.instructions}</p>
      <p className="seo-note">
        NEON ARCADE games run in your browser. No separate game download is required.
      </p>
    </section>
  );
}
