import { Gamepad2, Home, Trophy, Volume2, VolumeX } from 'lucide-react';
import { GAMES } from '../data/games';
import { playSound } from '../utils/sound';

export default function Navbar({ activeGame, onSelectGame, totalXP, muted, onToggleMute }) {
  const handleSelect = (id) => {
    playSound('click');
    onSelectGame(id);
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <button className="brand-btn" onClick={() => handleSelect(null)} aria-label="Go to Arcade Lobby">
          <div className="brand-icon">
            <Gamepad2 size={20} />
          </div>
          <div>
            <div className="brand-title">
              NEON <span>ARCADE</span>
            </div>
            <div className="brand-sub">React.js Game Hub</div>
          </div>
        </button>

        <nav className="nav-pills" aria-label="Quick Game Switcher">
          <button
            className={`nav-pill ${activeGame === null ? 'active' : ''}`}
            onClick={() => handleSelect(null)}
          >
            <Home size={14} />
            Lobby
          </button>
          {GAMES.map((game) => (
            <button
              key={game.id}
              className={`nav-pill ${activeGame === game.id ? 'active' : ''}`}
              onClick={() => handleSelect(game.id)}
            >
              {game.title}
            </button>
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
