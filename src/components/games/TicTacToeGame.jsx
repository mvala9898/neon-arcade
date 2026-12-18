import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Bot, RotateCcw, Users } from 'lucide-react';
import { playSound } from '../../utils/sound';

const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function evaluateBoard(board) {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line };
    }
  }
  if (board.every(Boolean)) return { winner: 'DRAW', line: [] };
  return null;
}

function minimax(board, depth, isMaximizing) {
  const result = evaluateBoard(board);
  if (result) {
    if (result.winner === 'O') return 10 - depth;
    if (result.winner === 'X') return depth - 10;
    return 0;
  }

  if (isMaximizing) {
    let best = -Infinity;
    for (let i = 0; i < 9; i += 1) {
      if (!board[i]) {
        board[i] = 'O';
        best = Math.max(best, minimax(board, depth + 1, false));
        board[i] = null;
      }
    }
    return best;
  }

  let best = Infinity;
  for (let i = 0; i < 9; i += 1) {
    if (!board[i]) {
      board[i] = 'X';
      best = Math.min(best, minimax(board, depth + 1, true));
      board[i] = null;
    }
  }
  return best;
}

function pickAIMove(board, difficulty) {
  const empty = [];
  for (let i = 0; i < 9; i += 1) {
    if (!board[i]) empty.push(i);
  }
  if (empty.length === 0) return -1;

  if (difficulty === 'casual' && Math.random() < 0.45) {
    return empty[Math.floor(Math.random() * empty.length)];
  }

  let bestScore = -Infinity;
  let bestMove = empty[0];
  const copy = [...board];

  for (const idx of empty) {
    copy[idx] = 'O';
    const score = minimax(copy, 0, false);
    copy[idx] = null;
    if (score > bestScore) {
      bestScore = score;
      bestMove = idx;
    }
  }
  return bestMove;
}

export default function TicTacToeGame({ stats, onRecordResult, onGameStart, onBack }) {
  const [mode, setMode] = useState('ai'); // ai | pvp
  const [difficulty, setDifficulty] = useState('unbeatable'); // casual | unbeatable
  const [board, setBoard] = useState(Array(9).fill(null));
  const [isXNext, setIsXNext] = useState(true);
  const [session, setSession] = useState({ x: 0, draws: 0, o: 0 });
  const [roundStarted, setRoundStarted] = useState(false);

  const outcome = useMemo(() => evaluateBoard(board), [board]);

  const finishRound = (nextOutcome) => {
    if (!nextOutcome) return;
    if (nextOutcome.winner === 'X') {
      playSound('win');
      setSession((s) => ({ ...s, x: s.x + 1 }));
      onRecordResult('win');
    } else if (nextOutcome.winner === 'O') {
      playSound(mode === 'ai' ? 'gameover' : 'win');
      setSession((s) => ({ ...s, o: s.o + 1 }));
      onRecordResult(mode === 'ai' ? 'loss' : 'win');
    } else {
      playSound('click');
      setSession((s) => ({ ...s, draws: s.draws + 1 }));
      onRecordResult('draw');
    }
  };

  const resetRound = () => {
    playSound('click');
    setBoard(Array(9).fill(null));
    setIsXNext(true);
    setRoundStarted(false);
  };

  const handleCellClick = (idx) => {
    if (board[idx] || outcome) return;
    if (mode === 'ai' && !isXNext) return;

    if (!roundStarted) {
      setRoundStarted(true);
      onGameStart?.();
    }

    const mark = isXNext ? 'X' : 'O';
    const nextBoard = [...board];
    nextBoard[idx] = mark;
    playSound('move');
    setBoard(nextBoard);

    const nextOutcome = evaluateBoard(nextBoard);
    if (nextOutcome) {
      finishRound(nextOutcome);
    } else {
      setIsXNext(!isXNext);
    }
  };

  useEffect(() => {
    if (mode !== 'ai' || isXNext || outcome) return undefined;

    const timer = setTimeout(() => {
      const move = pickAIMove(board, difficulty);
      if (move === -1) return;
      const nextBoard = [...board];
      nextBoard[move] = 'O';
      playSound('move');
      setBoard(nextBoard);

      const nextOutcome = evaluateBoard(nextBoard);
      if (nextOutcome) {
        finishRound(nextOutcome);
      } else {
        setIsXNext(true);
      }
    }, 320);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [board, difficulty, isXNext, mode, outcome]);

  let statusText = '';
  if (outcome) {
    if (outcome.winner === 'DRAW') statusText = 'Quantum Draw!';
    else if (mode === 'ai') {
      statusText = outcome.winner === 'X' ? 'You Defeated the AI!' : 'AI Wins This Round';
    } else {
      statusText = `Player ${outcome.winner} Wins!`;
    }
  } else if (mode === 'ai') {
    statusText = isXNext ? 'Your Turn (X)' : 'AI Thinking (O)...';
  } else {
    statusText = `Player ${isXNext ? 'X' : 'O'}'s Turn`;
  }

  return (
    <div className="game-arena">
      <div className="arena-header">
        <div className="arena-title-group">
          <button className="back-btn" onClick={onBack}>
            <ArrowLeft size={16} />
            Lobby
          </button>
          <h1 className="arena-title" style={{ color: 'var(--violet)' }}>
            Quantum X/O
          </h1>
        </div>

        <div className="arena-hud">
          <div className="hud-box">
            <div className="hud-label">{mode === 'ai' ? 'You (X)' : 'P1 (X)'}</div>
            <div className="hud-value" style={{ color: 'var(--cyan)' }}>
              {session.x}
            </div>
          </div>
          <div className="hud-box">
            <div className="hud-label">Draws</div>
            <div className="hud-value">{session.draws}</div>
          </div>
          <div className="hud-box">
            <div className="hud-label">{mode === 'ai' ? 'AI (O)' : 'P2 (O)'}</div>
            <div className="hud-value" style={{ color: 'var(--pink)' }}>
              {session.o}
            </div>
          </div>
          <div className="hud-box">
            <div className="hud-label">Career Wins</div>
            <div className="hud-value" style={{ color: 'var(--violet)' }}>
              {stats.tttWins}
            </div>
          </div>
        </div>
      </div>

      <div className="arena-panel">
        <div className="controls-bar">
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <div className="segmented" aria-label="Game mode">
              <button
                className={`seg-btn ${mode === 'ai' ? 'active' : ''}`}
                onClick={() => {
                  setMode('ai');
                  setSession({ x: 0, draws: 0, o: 0 });
                  setBoard(Array(9).fill(null));
                  setIsXNext(true);
                }}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
              >
                <Bot size={14} /> vs AI
              </button>
              <button
                className={`seg-btn ${mode === 'pvp' ? 'active' : ''}`}
                onClick={() => {
                  setMode('pvp');
                  setSession({ x: 0, draws: 0, o: 0 });
                  setBoard(Array(9).fill(null));
                  setIsXNext(true);
                }}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
              >
                <Users size={14} /> 2 Players
              </button>
            </div>

            {mode === 'ai' && (
              <div className="segmented" aria-label="AI difficulty">
                <button
                  className={`seg-btn ${difficulty === 'casual' ? 'active' : ''}`}
                  onClick={() => {
                    setDifficulty('casual');
                    resetRound();
                  }}
                >
                  Casual
                </button>
                <button
                  className={`seg-btn ${difficulty === 'unbeatable' ? 'active' : ''}`}
                  onClick={() => {
                    setDifficulty('unbeatable');
                    resetRound();
                  }}
                >
                  Unbeatable
                </button>
              </div>
            )}
          </div>

          <button className="btn-secondary" onClick={resetRound}>
            <RotateCcw size={15} />
            New Round
          </button>
        </div>

        <div className="ttt-status">{statusText}</div>

        <div className="ttt-board" role="grid" aria-label="Tic Tac Toe board">
          {board.map((val, idx) => {
            const isWinCell = outcome?.line?.includes(idx);
            return (
              <button
                key={idx}
                className={`ttt-cell ${val === 'X' ? 'x' : val === 'O' ? 'o' : ''} ${isWinCell ? 'win' : ''}`}
                onClick={() => handleCellClick(idx)}
                disabled={Boolean(val) || Boolean(outcome)}
                aria-label={`Square ${idx + 1} ${val || 'empty'}`}
              >
                {val}
              </button>
            );
          })}
        </div>

        {outcome && (
          <button className="btn-primary" onClick={resetRound}>
            <RotateCcw size={16} />
            Play Rematch
          </button>
        )}
      </div>
    </div>
  );
}
