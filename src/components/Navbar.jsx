import { Gamepad2, Home, Trophy, Volume2, VolumeX } from 'lucide-react';
import { GAMES, getGamePath } from '../data/games';
import { playSound } from '../utils/sound';

function isModifiedClick(event) {
  return event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0;
}

export default function Navbar({ activeGame, onSelectGame, totalXP, muted, onToggleMute }) {
  const handleSelect = (event, id) => {
    if (isModifiedClick(event)) return;
    event.preventDefault();
    playSound('click');
    onSelectGame(id);
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <a
          href="/"
          className="brand-btn"
          onClick={(e) => handleSelect(e, null)}
          aria-label="Go to Arcade Lobby"
        >
          <div className="brand-icon">
            <Gamepad2 size={20} />
          </div>
          <div>
            <div className="brand-title">
              NEON <span>ARCADE</span>
            </div>
            <div className="brand-sub">React.js Game Hub</div>
          </div>
        </a>

        <nav className="nav-pills" aria-label="Quick Game Switcher">
          <a
            href="/"
            className={`nav-pill ${activeGame === null ? 'active' : ''}`}
            onClick={(e) => handleSelect(e, null)}
          >
            <Home size={14} />
            Lobby
          </a>
          {GAMES.map((game) => (
            <a
              key={game.id}
              href={getGamePath(game)}
              className={`nav-pill ${activeGame === game.id ? 'active' : ''}`}
              onClick={(e) => handleSelect(e, game.id)}
            >
              {game.title}
            </a>
          ))}
        </nav>

        <div className="nav-actions">
          <div className="xp-badge" title="Total Arcade XP earned from your high scores">
            <Trophy size={14} />
            <span>{totalXP.toLocaleString()} XP</span>
          </div>
          <button
            className={`icon-btn ${muted ? 'muted' : ''}`}
            onClick={onToggleMute}
            title={muted ? 'Unmute Sound Effects' : 'Mute Sound Effects'}
            aria-label={muted ? 'Unmute Sound Effects' : 'Mute Sound Effects'}
          >
            {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>
        </div>
      </div>
    </header>
  );
}
