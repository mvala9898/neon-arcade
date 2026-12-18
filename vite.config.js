import fs from 'node:fs';
import path from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { GAMES, SITE_URL } from './src/data/games.js';

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildRouteHtml(baseHtml, { title, description, canonicalUrl, robots, structuredData, noscriptHtml }) {
  let html = baseHtml;

  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
    `<meta name="description" content="${escapeHtml(description)}" />`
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
      const gamesDir = path.join(distDir, 'games');
      fs.mkdirSync(gamesDir, { recursive: true });

      for (const game of GAMES) {
        const canonicalUrl = `${SITE_URL}/games/${game.slug}`;
        const title = `${game.title} – Play Free Online | NEON ARCADE`;
        const structuredData = {
          '@context': 'https://schema.org',
          '@type': 'VideoGame',
          name: game.title,
          description: game.description,
          url: canonicalUrl,
          image: `${SITE_URL}/og-image.png`,
          gamePlatform: ['Web browser', 'Mobile browser', 'Desktop browser'],
          applicationCategory: 'Game',
          operatingSystem: 'Any',
          isAccessibleForFree: true,
          publisher: { '@type': 'Organization', name: 'NEON ARCADE' },
        };

        const gameHtml = buildRouteHtml(baseHtml, {
          title,
          description: game.description,
          canonicalUrl,
          robots: 'index, follow',
          structuredData,
          noscriptHtml: `<main><h1>${escapeHtml(game.title)}</h1><p>${escapeHtml(game.description)}</p><p>${escapeHtml(game.instructions)}</p><p><a href="/">Back to NEON ARCADE</a></p></main>`,
        });

        fs.writeFileSync(path.join(gamesDir, `${game.slug}.html`), gameHtml, 'utf8');
      }

      const notFoundHtml = buildRouteHtml(baseHtml, {
        title: 'Page Not Found | NEON ARCADE',
        description:
          'The page you requested could not be found. Return to NEON ARCADE to play free browser games.',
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
