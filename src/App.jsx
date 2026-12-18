import { useCallback, useMemo, useState } from 'react';
import './App.css';
import Navbar from './components/Navbar';
import Lobby from './components/Lobby';
import SnakeGame from './components/games/SnakeGame';
import Game2048 from './components/games/Game2048';
import MemoryGame from './components/games/MemoryGame';
import TicTacToeGame from './components/games/TicTacToeGame';
import { isSoundMuted, playSound, setSoundMuted } from './utils/sound';
import { getTotalArcadeXP, loadArcadeStats, saveArcadeStats } from './utils/storage';

export default function App() {
  const [activeGame, setActiveGame] = useState(null);
  const [stats, setStats] = useState(() => loadArcadeStats());
  const [muted, setMuted] = useState(() => isSoundMuted());

  const totalXP = useMemo(() => getTotalArcadeXP(stats), [stats]);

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

  const goLobby = () => {
    playSound('click');
    setActiveGame(null);
  };

  return (
    <div className="app-shell">
      <Navbar
        activeGame={activeGame}
        onSelectGame={setActiveGame}
        totalXP={totalXP}
        muted={muted}
        onToggleMute={handleToggleMute}
      />

      <main className="main-content">
        {activeGame === null && (
          <Lobby stats={stats} totalXP={totalXP} onLaunchGame={setActiveGame} />
        )}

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
      </main>

      <footer className="footer">
        NEON ARCADE • Built with HTML5, CSS3, JavaScript &amp; React.js • Scores saved locally in
        your browser
      </footer>
    </div>
  );
}
