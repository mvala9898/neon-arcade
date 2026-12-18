import { useCallback, useEffect, useMemo, useState } from 'react';
import './App.css';
import Navbar from './components/Navbar';
import Lobby from './components/Lobby';
import SEO, { GameSeoContent } from './components/SEO';
import NotFound from './components/NotFound';
import SnakeGame from './components/games/SnakeGame';
import Game2048 from './components/games/Game2048';
import MemoryGame from './components/games/MemoryGame';
import TicTacToeGame from './components/games/TicTacToeGame';
import { GAMES, getGameByPath, getGamePath } from './data/games';
import { isSoundMuted, playSound, setSoundMuted } from './utils/sound';
import { getTotalArcadeXP, loadArcadeStats, saveArcadeStats } from './utils/storage';

function readRoute() {
  const pathname = window.location.pathname.replace(/\/+$/, '') || '/';
  if (pathname === '/') return { activeGame: null, notFound: false };
  const game = getGameByPath(pathname);
  return game ? { activeGame: game.id, notFound: false } : { activeGame: null, notFound: true };
}

export default function App() {
  const [route, setRoute] = useState(readRoute);
  const [stats, setStats] = useState(() => loadArcadeStats());
  const [muted, setMuted] = useState(() => isSoundMuted());

  const activeGame = route.activeGame;
  const currentGame = useMemo(
    () => GAMES.find((game) => game.id === activeGame) ?? null,
    [activeGame]
  );
  const totalXP = useMemo(() => getTotalArcadeXP(stats), [stats]);

  const navigate = useCallback((gameId = null) => {
    const game = gameId ? (GAMES.find((item) => item.id === gameId) ?? null) : null;
    const nextPath = getGamePath(game);
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    setRoute({ activeGame: game ? game.id : null, notFound: false });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    const handlePopState = () => setRoute(readRoute());
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    setSoundMuted(next);
    if (!next) playSound('click');
  };

  const recordRunStart = useCallback(() => {
    setStats((prev) => {
      const next = { ...prev, gamesPlayed: prev.gamesPlayed + 1 };
      saveArcadeStats(next);
      return next;
    });
  }, []);

  const recordSnakeScore = useCallback((score) => {
    setStats((prev) => {
      if (score <= prev.snakeBest) return prev;
      return saveArcadeStats({ ...prev, snakeBest: score });
    });
  }, []);

  const record2048Score = useCallback((score) => {
    setStats((prev) => {
      if (score <= prev.game2048Best) return prev;
      return saveArcadeStats({ ...prev, game2048Best: score });
    });
  }, []);

  const recordMemoryScore = useCallback((score) => {
    setStats((prev) => {
      if (score <= prev.memoryBestScore) return prev;
      return saveArcadeStats({ ...prev, memoryBestScore: score });
    });
  }, []);

  const recordTttResult = useCallback((result) => {
    setStats((prev) =>
      saveArcadeStats({
        ...prev,
        tttWins: prev.tttWins + (result === 'win' ? 1 : 0),
        tttDraws: prev.tttDraws + (result === 'draw' ? 1 : 0),
        tttLosses: prev.tttLosses + (result === 'loss' ? 1 : 0),
      })
    );
  }, []);

  const goLobby = useCallback(() => {
    playSound('click');
    navigate(null);
  }, [navigate]);

  return (
    <div className="app-shell">
      <SEO game={currentGame} notFound={route.notFound} />
      <Navbar
        activeGame={activeGame}
        onSelectGame={navigate}
        totalXP={totalXP}
        muted={muted}
        onToggleMute={handleToggleMute}
      />

      <main className="main-content">
        {route.notFound && <NotFound onGoHome={goLobby} />}

        {!route.notFound && activeGame === null && (
          <Lobby stats={stats} totalXP={totalXP} onLaunchGame={navigate} />
        )}

        {!route.notFound && currentGame && (
          <>
            {activeGame === 'snake' && (
              <SnakeGame
                bestScore={stats.snakeBest}
                onRecordScore={recordSnakeScore}
                onGameStart={recordRunStart}
                onBack={goLobby}
              />
            )}
            {activeGame === '2048' && (
              <Game2048
                bestScore={stats.game2048Best}
                onRecordScore={record2048Score}
                onGameStart={recordRunStart}
                onBack={goLobby}
              />
            )}
            {activeGame === 'memory' && (
              <MemoryGame
                bestScore={stats.memoryBestScore}
                onRecordScore={recordMemoryScore}
                onGameStart={recordRunStart}
                onBack={goLobby}
              />
            )}
            {activeGame === 'tictactoe' && (
              <TicTacToeGame
                stats={stats}
                onRecordResult={recordTttResult}
                onGameStart={recordRunStart}
                onBack={goLobby}
              />
            )}
            <GameSeoContent game={currentGame} onNavigate={navigate} />
          </>
        )}
      </main>

      <footer className="footer">
        NEON ARCADE • Free browser mini-games built with React.js • Your scores are saved locally
        in your browser
      </footer>
    </div>
  );
}
