import { useMemo, useState } from 'react';
import {
  Brain,
  Grid2x2,
  Play,
  Search,
  Sparkles,
  Swords,
  Zap,
} from 'lucide-react';
import { GAMES } from '../data/games';
import { playSound } from '../utils/sound';

const GAME_ICONS = {
  snake: Zap,
  2048: Grid2x2,
  memory: Brain,
  tictactoe: Swords,
};

const CATEGORIES = ['All', 'Action', 'Puzzle', 'Strategy'];

export default function Lobby({ stats, totalXP, onLaunchGame }) {
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');

  const filteredGames = useMemo(() => {
    return GAMES.filter((game) => {
      const matchesCat = category === 'All' || game.category === category;
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        game.title.toLowerCase().includes(q) ||
        game.tagline.toLowerCase().includes(q) ||
        game.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [category, query]);

  const handleLaunch = (id) => {
    playSound('click');
    onLaunchGame(id);
  };

  const handleRandom = () => {
    const randomGame = GAMES[Math.floor(Math.random() * GAMES.length)];
    handleLaunch(randomGame.id);
  };

  return (
    <div>
      <section className="hero-banner">
        <div>
          <div className="hero-tag">
            <Sparkles size={13} />
            4 PLAYABLE MINI-GAMES • ZERO ADS • LOCAL HIGH SCORES
          </div>
          <h1 className="hero-title">
            Play Instant <span className="gradient-text">Neon Arcade</span> Classics
          </h1>
          <p className="hero-desc">
            Built with HTML5, CSS3, JavaScript &amp; React.js. Test your reflexes in Neon Snake,
            solve Cyber 2048, chain combos in Memory Matrix, or challenge an unbeatable AI.
          </p>
          <div className="hero-cta-row">
            <button className="btn-primary" onClick={() => handleLaunch('snake')}>
              <Play size={16} fill="currentColor" />
              Play Neon Snake
            </button>
            <button className="btn-secondary" onClick={handleRandom}>
              <Sparkles size={16} />
              Surprise Me
            </button>
          </div>
        </div>

        <div className="hero-stats-box">
          <div className="stat-mini">
            <div className="stat-mini-label">Arcade XP</div>
            <div className="stat-mini-val" style={{ color: 'var(--amber)' }}>
              {totalXP.toLocaleString()}
            </div>
          </div>
          <div className="stat-mini">
            <div className="stat-mini-label">Runs Played</div>
            <div className="stat-mini-val" style={{ color: 'var(--cyan)' }}>
              {stats.gamesPlayed}
            </div>
          </div>
          <div className="stat-mini">
            <div className="stat-mini-label">Snake Best</div>
            <div className="stat-mini-val">{stats.snakeBest}</div>
          </div>
          <div className="stat-mini">
            <div className="stat-mini-label">2048 Best</div>
            <div className="stat-mini-val">{stats.game2048Best}</div>
          </div>
        </div>
      </section>

      <div className="toolbar">
        <div className="filter-tabs" role="tablist" aria-label="Game categories">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              role="tab"
              aria-selected={category === cat}
              className={`filter-tab ${category === cat ? 'active' : ''}`}
              onClick={() => {
                playSound('click');
                setCategory(cat);
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="search-box">
          <Search size={16} />
          <input
            type="text"
            className="search-input"
            placeholder="Search games..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search games"
          />
        </div>
      </div>

      {filteredGames.length === 0 ? (
        <div className="arena-panel" style={{ padding: '3rem 1.5rem', textAlign: 'center' }}>
          <p style={{ color: 'var(--text-secondary)' }}>
            No games matched &ldquo;{query}&rdquo;. Try clearing your search.
          </p>
          <button
            className="btn-secondary"
            onClick={() => {
              setQuery('');
              setCategory('All');
            }}
          >
            Show All Games
          </button>
        </div>
      ) : (
        <div className="games-grid">
          {filteredGames.map((game) => {
            const Icon = GAME_ICONS[game.id] || Zap;
            return (
              <article key={game.id} className="game-card" data-accent={game.accent}>
                <div>
                  <div className="game-card-top">
                    <div className="game-card-icon">
                      <Icon size={24} />
                    </div>
                    <span className="game-badge">{game.badge}</span>
                  </div>
                  <h2 className="game-card-title">{game.title}</h2>
                  <p className="game-card-desc">{game.tagline}</p>
                </div>

                <div>
                  <div className="game-meta">
                    <span>
                      {game.category} • {game.controls}
                    </span>
                    <span className="game-best">{game.getBestLabel(stats)}</span>
                  </div>
                  <button className="play-btn" onClick={() => handleLaunch(game.id)}>
                    <Play size={16} fill="currentColor" />
                    Play Now
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
