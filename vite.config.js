import fs from 'node:fs';
import path from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { GAMES, HOME_FAQS, HOME_SEO, SITE_URL } from './src/data/games.js';

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildRouteHtml(
  baseHtml,
  { title, description, keywords, canonicalUrl, robots, structuredData, noscriptHtml }
) {
  let html = baseHtml;

  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
    `<meta name="description" content="${escapeHtml(description)}" />`
  );
  html = html.replace(
    /<meta\s+name="keywords"\s+content="[^"]*"\s*\/?>/,
    `<meta name="keywords" content="${escapeHtml(keywords)}" />`
  );
  html = html.replace(
    /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/,
    `<meta name="robots" content="${escapeHtml(robots)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:title" content="${escapeHtml(title)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:description" content="${escapeHtml(description)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`
  );

  if (canonicalUrl) {
    html = html.replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/,
      `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`
    );
    html = html.replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/,
      `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`
    );
  } else {
    html = html.replace(/<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>\s*/, '');
  }

  if (structuredData) {
    html = html.replace(
      /<script id="neon-arcade-structured-data" type="application\/ld\+json">[\s\S]*?<\/script>/,
      `<script id="neon-arcade-structured-data" type="application/ld+json">${JSON.stringify(structuredData)}</script>`
    );
  } else {
    html = html.replace(
      /<script id="neon-arcade-structured-data" type="application\/ld\+json">[\s\S]*?<\/script>\s*/,
      ''
    );
  }

  if (noscriptHtml) {
    html = html.replace(
      '<div id="root"></div>',
      `<div id="root"></div>\n    <noscript>${noscriptHtml}</noscript>`
    );
  }

  return html;
}

function prerenderRoutesPlugin() {
  return {
    name: 'neon-arcade-prerender-routes',
    closeBundle() {
      const distDir = path.resolve(process.cwd(), 'dist');
      const indexHtmlPath = path.join(distDir, 'index.html');
      if (!fs.existsSync(indexHtmlPath)) return;

      const baseHtml = fs.readFileSync(indexHtmlPath, 'utf8');

      // Update homepage dist/index.html with FAQPage + WebSite structured data and noscript links
      const homeStructuredData = {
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

      const homeHtml = buildRouteHtml(baseHtml, {
        title: HOME_SEO.title,
        description: HOME_SEO.description,
        keywords: HOME_SEO.keywords,
        canonicalUrl: `${SITE_URL}/`,
        robots: 'index, follow',
        structuredData: homeStructuredData,
        noscriptHtml: `<main><h1>${escapeHtml(HOME_SEO.title)}</h1><p>${escapeHtml(HOME_SEO.description)}</p><ul>${GAMES.map((g) => `<li><a href="/games/${g.slug}">${escapeHtml(g.title)}</a> - ${escapeHtml(g.tagline)}</li>`).join('')}</ul></main>`,
      });
      fs.writeFileSync(indexHtmlPath, homeHtml, 'utf8');

      const gamesDir = path.join(distDir, 'games');
      fs.mkdirSync(gamesDir, { recursive: true });

      for (const game of GAMES) {
        const canonicalUrl = `${SITE_URL}/games/${game.slug}`;
        const structuredData = {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'VideoGame',
              name: game.title,
              description: game.seoDescription,
              url: canonicalUrl,
              image: `${SITE_URL}/og-image.png`,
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
        };

        const gameHtml = buildRouteHtml(baseHtml, {
          title: game.seoTitle,
          description: game.seoDescription,
          keywords: game.seoKeywords,
          canonicalUrl,
          robots: 'index, follow',
          structuredData,
          noscriptHtml: `<main><h1>${escapeHtml(game.title)}</h1><p>${escapeHtml(game.description)}</p><ul>${game.rules.map((r) => `<li>${escapeHtml(r)}</li>`).join('')}</ul><p>${escapeHtml(game.instructions)}</p><p><a href="/">Back to NEON ARCADE</a></p></main>`,
        });

        fs.writeFileSync(path.join(gamesDir, `${game.slug}.html`), gameHtml, 'utf8');
      }

      const notFoundHtml = buildRouteHtml(baseHtml, {
        title: 'Page Not Found | NEON ARCADE',
        description:
          'The page you requested could not be found. Return to Neon Arcade to play free online browser games.',
        keywords: 'free online games, neon arcade',
        canonicalUrl: null,
        robots: 'noindex, nofollow',
        structuredData: null,
        noscriptHtml:
          '<main><h1>Page Not Found</h1><p>This level does not exist. <a href="/">Return to NEON ARCADE</a>.</p></main>',
      });

      fs.writeFileSync(path.join(distDir, '404.html'), notFoundHtml, 'utf8');
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), prerenderRoutesPlugin()],
});
