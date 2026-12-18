import { useEffect } from 'react';
import { GAMES, getGamePath, HOME_FAQS, HOME_SEO, SITE_URL } from '../data/games';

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

function isModifiedClick(event) {
  return event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0;
}

export default function SEO({ game = null, notFound = false }) {
  useEffect(() => {
    const title = notFound
      ? 'Page Not Found | NEON ARCADE'
      : game
        ? game.seoTitle
        : HOME_SEO.title;

    const description = notFound
      ? 'The page you requested could not be found. Return to Neon Arcade to play free online browser games.'
      : game?.seoDescription ?? HOME_SEO.description;

    const keywords = notFound
      ? 'free online games, neon arcade'
      : game?.seoKeywords ?? HOME_SEO.keywords;

    const routePath = getGamePath(game);
    const canonicalUrl = `${SITE_URL}${routePath}`;

    document.title = title;
    setMeta('name', 'description', description);
    setMeta('name', 'keywords', keywords);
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
            '@graph': [
              {
                '@type': 'VideoGame',
                name: game.title,
                description: game.seoDescription,
                url: canonicalUrl,
                image: OG_IMAGE_URL,
                genre: game.category,
                gamePlatform: ['Web browser', 'Mobile browser', 'Desktop browser'],
                applicationCategory: 'Game',
                operatingSystem: 'Any',
                isAccessibleForFree: true,
                publisher: { '@type': 'Organization', name: 'NEON ARCADE' },
              },
              {
                '@type': 'BreadcrumbList',
                itemListElement: [
                  { '@type': 'ListItem', position: 1, name: 'Neon Arcade', item: SITE_URL },
                  { '@type': 'ListItem', position: 2, name: game.title, item: canonicalUrl },
                ],
              },
            ],
          }
        : {
            '@context': 'https://schema.org',
            '@graph': [
              {
                '@type': 'WebSite',
                name: 'NEON ARCADE',
                url: SITE_URL,
                description: HOME_SEO.description,
              },
              {
                '@type': 'FAQPage',
                mainEntity: HOME_FAQS.map((faq) => ({
                  '@type': 'Question',
                  name: faq.question,
                  acceptedAnswer: { '@type': 'Answer', text: faq.answer },
                })),
              },
            ],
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

export function GameSeoContent({ game, onNavigate }) {
  if (!game) return null;

  const otherGames = GAMES.filter((g) => g.id !== game.id);

  const handleNav = (event, id) => {
    if (!onNavigate || isModifiedClick(event)) return;
    event.preventDefault();
    onNavigate(id);
  };

  return (
    <section className="seo-content" aria-labelledby="game-guide-title">
      <h2 id="game-guide-title">About {game.title} – Free Browser Game</h2>
      <p>{game.description}</p>

      <h3>Game Rules</h3>
      <ul className="seo-rules">
        {game.rules.map((rule) => (
          <li key={rule}>{rule}</li>
        ))}
      </ul>

      <h3>How to Play {game.title}</h3>
      <p>{game.instructions}</p>

      <h3>Play More Free Online Games</h3>
      <nav className="seo-related-links" aria-label="More free browser games">
        <a href="/" className="seo-link-chip" onClick={(e) => handleNav(e, null)}>
          All Browser Games
        </a>
        {otherGames.map((other) => (
          <a
            key={other.id}
            href={getGamePath(other)}
            className="seo-link-chip"
            onClick={(e) => handleNav(e, other.id)}
          >
            {other.title} ({other.category})
          </a>
        ))}
      </nav>

      <p className="seo-note">
        Neon Arcade HTML5 &amp; JavaScript games run instantly on desktop PC and mobile browsers
        with no downloads required.
      </p>
    </section>
  );
}
