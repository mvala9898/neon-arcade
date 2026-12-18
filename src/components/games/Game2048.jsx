import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  RotateCcw,
  Undo2,
} from 'lucide-react';
import { playSound } from '../../utils/sound';

const SIZE = 4;

function createEmptyBoard() {
  return Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
}

function addRandomTile(board) {
  const empty = [];
  for (let r = 0; r < SIZE; r += 1) {
    for (let c = 0; c < SIZE; c += 1) {
      if (board[r][c] === 0) empty.push([r, c]);
    }
  }
  if (empty.length === 0) return board;
  const [r, c] = empty[Math.floor(Math.random() * empty.length)];
  const next = board.map((row) => [...row]);
  next[r][c] = Math.random() < 0.9 ? 2 : 4;
  return next;
}

function initBoard() {
  return addRandomTile(addRandomTile(createEmptyBoard()));
}

function slideLineLeft(line) {
  const nonZero = line.filter((v) => v !== 0);
  const merged = [];
  let gained = 0;
  let didMerge = false;

  for (let i = 0; i < nonZero.length; i += 1) {
    if (nonZero[i] === nonZero[i + 1]) {
      const val = nonZero[i] * 2;
      merged.push(val);
      gained += val;
      didMerge = true;
      i += 1;
    } else {
      merged.push(nonZero[i]);
    }
  }

  while (merged.length < SIZE) merged.push(0);
  const moved = merged.some((v, idx) => v !== line[idx]);
  return { row: merged, gained, moved, didMerge };
}

function transpose(board) {
  return board[0].map((_, c) => board.map((row) => row[c]));
}

function reverseRows(board) {
  return board.map((row) => [...row].reverse());
}

function moveBoard(board, direction) {
  let working = board.map((r) => [...r]);

  if (direction === 'right') working = reverseRows(working);
  else if (direction === 'up') working = transpose(working);
  else if (direction === 'down') working = reverseRows(transpose(working));

  let totalGained = 0;
  let anyMoved = false;
  let anyMerged = false;

  const slid = working.map((row) => {
    const res = slideLineLeft(row);
    totalGained += res.gained;
    if (res.moved) anyMoved = true;
    if (res.didMerge) anyMerged = true;
    return res.row;
  });

  let restored = slid;
  if (direction === 'right') restored = reverseRows(slid);
  else if (direction === 'up') restored = transpose(slid);
  else if (direction === 'down') restored = transpose(reverseRows(slid));

  return { board: restored, gained: totalGained, moved: anyMoved, merged: anyMerged };
}

function hasMovesLeft(board) {
  for (let r = 0; r < SIZE; r += 1) {
    for (let c = 0; c < SIZE; c += 1) {
      if (board[r][c] === 0) return true;
      if (r + 1 < SIZE && board[r][c] === board[r + 1][c]) return true;
      if (c + 1 < SIZE && board[r][c] === board[r][c + 1]) return true;
    }
  }
  return false;
}

function getTileClass(val) {
  if (val === 0) return '';
  if (val >= 2048) return 'tile-2048-val pop';
  return `tile-${val} pop`;
}

export default function Game2048({ bestScore, onRecordScore, onGameStart, onBack }) {
  const [board, setBoard] = useState(() => initBoard());
  const [score, setScore] = useState(0);
  const [history, setHistory] = useState([]);
  const [wonAcknowledged, setWonAcknowledged] = useState(false);
  const [gameOver, setGameOver] = useState(false);

  const touchStartRef = useRef(null);
  const startedRef = useRef(false);

  const has2048 = board.some((row) => row.some((v) => v >= 2048));

  const restart = useCallback(() => {
    playSound('click');
    setBoard(initBoard());
    setScore(0);
    setHistory([]);
    setWonAcknowledged(false);
    setGameOver(false);
    startedRef.current = false;
  }, []);

  const handleMove = useCallback(
    (direction) => {
      if (gameOver || (has2048 && !wonAcknowledged)) return;

      const result = moveBoard(board, direction);
      if (!result.moved) return;

      if (!startedRef.current) {
        startedRef.current = true;
        onGameStart?.();
      }

      const nextBoard = addRandomTile(result.board);
      const nextScore = score + result.gained;

      setHistory((prev) => [...prev.slice(-9), { board, score }]);
      setBoard(nextBoard);
      setScore(nextScore);
      onRecordScore(nextScore);

      if (result.merged) playSound('merge');
      else playSound('move');

      if (!hasMovesLeft(nextBoard)) {
        setGameOver(true);
        playSound('gameover');
      }
    },
    [board, gameOver, has2048, onGameStart, onRecordScore, score, wonAcknowledged]
  );

  const handleUndo = () => {
    if (history.length === 0) return;
    playSound('click');
    const prev = history[history.length - 1];
    setBoard(prev.board);
    setScore(prev.score);
    setHistory((h) => h.slice(0, -1));
    setGameOver(false);
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      const key = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
        e.preventDefault();
      }
      if (key === 'arrowleft' || key === 'a') handleMove('left');
      else if (key === 'arrowright' || key === 'd') handleMove('right');
      else if (key === 'arrowup' || key === 'w') handleMove('up');
      else if (key === 'arrowdown' || key === 's') handleMove('down');
    };
    window.addEventListener('keydown', onKeyDown, { passive: false });
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleMove]);

  const onTouchStart = (e) => {
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const onTouchEnd = (e) => {
    if (!touchStartRef.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStartRef.current.x;
    const dy = t.clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    if (Math.abs(dx) < 22 && Math.abs(dy) < 22) return;
    if (Math.abs(dx) > Math.abs(dy)) handleMove(dx > 0 ? 'right' : 'left');
    else handleMove(dy > 0 ? 'down' : 'up');
  };

  return (
    <div className="game-arena">
      <div className="arena-header">
        <div className="arena-title-group">
          <button className="back-btn" onClick={onBack}>
            <ArrowLeft size={16} />
            Lobby
          </button>
          <h1 className="arena-title" style={{ color: 'var(--amber)' }}>
            Cyber 2048
          </h1>
        </div>

        <div className="arena-hud">
          <div className="hud-box">
            <div className="hud-label">Score</div>
            <div className="hud-value">{score}</div>
          </div>
          <div className="hud-box">
            <div className="hud-label">Best</div>
            <div className="hud-value" style={{ color: 'var(--amber)' }}>
              {Math.max(bestScore, score)}
            </div>
          </div>
        </div>
      </div>

      <div className="arena-panel">
        <div className="controls-bar">
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
            Merge matching cells to reach <strong style={{ color: 'var(--amber)' }}>2048</strong>
          </p>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              className="btn-secondary"
              onClick={handleUndo}
              disabled={history.length === 0}
              style={{ opacity: history.length === 0 ? 0.45 : 1 }}
            >
              <Undo2 size={15} />
              Undo
            </button>
            <button className="btn-secondary" onClick={restart}>
              <RotateCcw size={15} />
              New Game
            </button>
          </div>
        </div>

        <div className="board-2048-wrap" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
          <div className="grid-2048">
            {board.flatMap((row, r) =>
              row.map((val, c) => (
                <div key={`${r}-${c}-${val}`} className={`tile-2048 ${getTileClass(val)}`}>
                  {val !== 0 ? val : ''}
                </div>
              ))
            )}
          </div>

          {has2048 && !wonAcknowledged && (
            <div className="canvas-overlay">
              <h2 className="overlay-title" style={{ color: 'var(--amber)' }}>
                2048 Forged!
              </h2>
              <p className="overlay-sub">You reached the target core with {score} points.</p>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button
                  className="btn-primary"
                  onClick={() => {
                    playSound('win');
                    setWonAcknowledged(true);
                  }}
                >
                  Keep Playing
                </button>
                <button className="btn-secondary" onClick={restart}>
                  New Game
                </button>
              </div>
            </div>
          )}

          {gameOver && (
            <div className="canvas-overlay">
              <h2 className="overlay-title">Grid Locked</h2>
              <p className="overlay-sub">No valid moves left. Final Score: {score}</p>
              <button className="btn-primary" onClick={restart}>
                <RotateCcw size={15} />
                Try Again
              </button>
            </div>
          )}
        </div>

        <div className="dpad" aria-label="2048 direction controls">
          <div />
          <button className="dpad-btn" onClick={() => handleMove('up')} aria-label="Slide Up">
            <ArrowUp size={20} />
          </button>
          <div />
          <button className="dpad-btn" onClick={() => handleMove('left')} aria-label="Slide Left">
            <ArrowLeft size={20} />
          </button>
          <button className="dpad-btn" onClick={() => handleMove('down')} aria-label="Slide Down">
            <ArrowDown size={20} />
          </button>
          <button className="dpad-btn" onClick={() => handleMove('right')} aria-label="Slide Right">
            <ArrowRight size={20} />
          </button>
        </div>

        <div className="kbd-hints">
          <span>Controls:</span>
          <span className="kbd">WASD</span>
          <span>/</span>
          <span className="kbd">Arrow Keys</span>
          <span>or Swipe on Grid</span>
        </div>
      </div>
    </div>
  );
}
