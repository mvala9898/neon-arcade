import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { playSound } from '../../utils/sound';

const GRID = 20;
const CELL = 21;
const CANVAS_SIZE = GRID * CELL;

const SPEEDS = {
  chill: { label: 'Chill', ms: 135 },
  arcade: { label: 'Arcade', ms: 100 },
  hyper: { label: 'Hyper', ms: 72 },
};

const INITIAL_SNAKE = [
  { x: 10, y: 10 },
  { x: 9, y: 10 },
  { x: 8, y: 10 },
];

function randomFreeCell(occupied) {
  const taken = new Set(occupied.map((p) => `${p.x},${p.y}`));
  const free = [];
  for (let x = 0; x < GRID; x += 1) {
    for (let y = 0; y < GRID; y += 1) {
      if (!taken.has(`${x},${y}`)) free.push({ x, y });
    }
  }
  return free[Math.floor(Math.random() * free.length)] || { x: 0, y: 0 };
}

export default function SnakeGame({ bestScore, onRecordScore, onGameStart, onBack }) {
  const canvasRef = useRef(null);
  const [speedKey, setSpeedKey] = useState('arcade');
  const [score, setScore] = useState(0);
  const [status, setStatus] = useState('idle'); // idle | playing | paused | gameover

  const stateRef = useRef({
    snake: [...INITIAL_SNAKE],
    dir: { x: 1, y: 0 },
    dirQueue: [],
    food: { x: 15, y: 10 },
    bonus: null,
    particles: [],
    score: 0,
    lastStep: 0,
    speedMs: SPEEDS.arcade.ms,
  });

  const touchStartRef = useRef(null);

  const spawnParticles = (gx, gy, color) => {
    const cx = gx * CELL + CELL / 2;
    const cy = gy * CELL + CELL / 2;
    for (let i = 0; i < 12; i += 1) {
      const angle = (Math.PI * 2 * i) / 12 + Math.random() * 0.4;
      const speed = 1.4 + Math.random() * 2.2;
      stateRef.current.particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        color,
      });
    }
  };

  const resetAndStart = useCallback(
    (overrideSpeedKey = speedKey) => {
      playSound('click');
      const baseSnake = INITIAL_SNAKE.map((s) => ({ ...s }));
      stateRef.current = {
        snake: baseSnake,
        dir: { x: 1, y: 0 },
        dirQueue: [],
        food: randomFreeCell(baseSnake),
        bonus: null,
        particles: [],
        score: 0,
        lastStep: performance.now(),
        speedMs: SPEEDS[overrideSpeedKey].ms,
      };
      setScore(0);
      setStatus('playing');
      onGameStart?.();
    },
    [onGameStart, speedKey]
  );

  const queueDirection = useCallback((nx, ny) => {
    const st = stateRef.current;
    const lastPlanned = st.dirQueue.length > 0 ? st.dirQueue[st.dirQueue.length - 1] : st.dir;
    if (lastPlanned.x + nx === 0 && lastPlanned.y + ny === 0) return;
    if (lastPlanned.x === nx && lastPlanned.y === ny) return;
    if (st.dirQueue.length < 2) {
      st.dirQueue.push({ x: nx, y: ny });
    }
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      const key = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
        e.preventDefault();
      }
      if (key === ' ' || key === 'p') {
        setStatus((prev) => {
          if (prev === 'playing') return 'paused';
          if (prev === 'paused') {
            stateRef.current.lastStep = performance.now();
            return 'playing';
          }
          if (prev === 'idle' || prev === 'gameover') {
            resetAndStart();
            return 'playing';
          }
          return prev;
        });
        return;
      }

      if (status !== 'playing') return;
      if (key === 'arrowup' || key === 'w') queueDirection(0, -1);
      else if (key === 'arrowdown' || key === 's') queueDirection(0, 1);
      else if (key === 'arrowleft' || key === 'a') queueDirection(-1, 0);
      else if (key === 'arrowright' || key === 'd') queueDirection(1, 0);
    };

    window.addEventListener('keydown', handleKeyDown, { passive: false });
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [queueDirection, resetAndStart, status]);

  useEffect(() => {
    let rafId;

    const stepGame = (now) => {
      const st = stateRef.current;
      if (st.dirQueue.length > 0) {
        st.dir = st.dirQueue.shift();
      }

      const head = st.snake[0];
      const next = { x: head.x + st.dir.x, y: head.y + st.dir.y };

      const hitWall = next.x < 0 || next.x >= GRID || next.y < 0 || next.y >= GRID;
      const eatingFood = next.x === st.food.x && next.y === st.food.y;
      const bodyToCheck = eatingFood ? st.snake : st.snake.slice(0, -1);
      const hitSelf = bodyToCheck.some((seg) => seg.x === next.x && seg.y === next.y);

      if (hitWall || hitSelf) {
        playSound('gameover');
        onRecordScore(st.score);
        setStatus('gameover');
        return;
      }

      const nextSnake = [next, ...st.snake];
      let grew = false;

      if (eatingFood) {
        grew = true;
        st.score += 10;
        setScore(st.score);
        onRecordScore(st.score);
        playSound('eat');
        spawnParticles(next.x, next.y, '#00f5d4');
        st.food = randomFreeCell(nextSnake);
        st.speedMs = Math.max(54, st.speedMs - 1.2);

        if (!st.bonus && Math.random() < 0.25) {
          st.bonus = {
            ...randomFreeCell([...nextSnake, st.food]),
            expiresAt: now + 6500,
          };
        }
      } else if (st.bonus && next.x === st.bonus.x && next.y === st.bonus.y) {
        grew = true;
        st.score += 30;
        setScore(st.score);
        onRecordScore(st.score);
        playSound('bonus');
        spawnParticles(next.x, next.y, '#ffbe0b');
        st.bonus = null;
      }

      if (!grew) {
        nextSnake.pop();
      }
      if (st.bonus && now > st.bonus.expiresAt) {
        st.bonus = null;
      }
      st.snake = nextSnake;
    };

    const draw = (now) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const st = stateRef.current;

      ctx.fillStyle = '#070a14';
      ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

      // Subtle grid lines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
      ctx.lineWidth = 1;
      for (let i = 1; i < GRID; i += 1) {
        const p = i * CELL;
        ctx.beginPath();
        ctx.moveTo(p, 0);
        ctx.lineTo(p, CANVAS_SIZE);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, p);
        ctx.lineTo(CANVAS_SIZE, p);
        ctx.stroke();
      }

      // Food orb
      const pulse = 1 + Math.sin(now / 150) * 0.14;
      const fx = st.food.x * CELL + CELL / 2;
      const fy = st.food.y * CELL + CELL / 2;
      ctx.save();
      ctx.shadowColor = '#f72585';
      ctx.shadowBlur = 14;
      ctx.fillStyle = '#f72585';
      ctx.beginPath();
      ctx.arc(fx, fy, (CELL * 0.34) * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Bonus golden orb
      if (st.bonus) {
        const bx = st.bonus.x * CELL + CELL / 2;
        const by = st.bonus.y * CELL + CELL / 2;
        const ratio = Math.max(0, (st.bonus.expiresAt - now) / 6500);
        ctx.save();
        ctx.shadowColor = '#ffbe0b';
        ctx.shadowBlur = 16;
        ctx.fillStyle = '#ffbe0b';
        ctx.beginPath();
        ctx.arc(bx, by, CELL * 0.36, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(bx, by, CELL * 0.45, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
        ctx.stroke();
        ctx.restore();
      }

      // Snake segments
      st.snake.forEach((seg, idx) => {
        const isHead = idx === 0;
        const pad = isHead ? 1.5 : 2.5;
        const x = seg.x * CELL + pad;
        const y = seg.y * CELL + pad;
        const size = CELL - pad * 2;
        const t = idx / Math.max(1, st.snake.length - 1);
        ctx.fillStyle = isHead
          ? '#00f5d4'
          : `rgb(${Math.round(0 + t * 58)}, ${Math.round(235 - t * 100)}, ${Math.round(212 + t * 43)})`;

        ctx.save();
        if (isHead) {
          ctx.shadowColor = '#00f5d4';
          ctx.shadowBlur = 12;
        }
        ctx.beginPath();
        ctx.roundRect(x, y, size, size, isHead ? 6 : 5);
        ctx.fill();
        ctx.restore();
      });

      // Particles
      st.particles = st.particles.filter((p) => p.life > 0.04);
      st.particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.life *= 0.88;
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.6, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
    };

    const loop = (now) => {
      if (status === 'playing') {
        const st = stateRef.current;
        if (now - st.lastStep >= st.speedMs) {
          st.lastStep = now;
          stepGame(now);
        }
      }
      draw(now);
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [onRecordScore, status]);

  const handleTouchStart = (e) => {
    const touch = e.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e) => {
    if (!touchStartRef.current || status !== 'playing') return;
    const touch = e.changedTouches[0];
    const dx = touch.clientX - touchStartRef.current.x;
    const dy = touch.clientY - touchStartRef.current.y;
    if (Math.abs(dx) < 18 && Math.abs(dy) < 18) return;
    if (Math.abs(dx) > Math.abs(dy)) {
      queueDirection(dx > 0 ? 1 : -1, 0);
    } else {
      queueDirection(0, dy > 0 ? 1 : -1);
    }
    touchStartRef.current = null;
  };

  return (
    <div className="game-arena">
      <div className="arena-header">
        <div className="arena-title-group">
          <button className="back-btn" onClick={onBack}>
            <ArrowLeft size={16} />
            Lobby
          </button>
          <h1 className="arena-title" style={{ color: 'var(--cyan)' }}>
            Neon Snake
          </h1>
        </div>

        <div className="arena-hud">
          <div className="hud-box">
            <div className="hud-label">Score</div>
            <div className="hud-value">{score}</div>
          </div>
          <div className="hud-box">
            <div className="hud-label">Best</div>
            <div className="hud-value" style={{ color: 'var(--cyan)' }}>
              {Math.max(bestScore, score)}
            </div>
          </div>
        </div>
      </div>

      <div className="arena-panel">
        <div className="controls-bar">
          <div className="segmented" aria-label="Snake speed">
            {Object.entries(SPEEDS).map(([key, cfg]) => (
              <button
                key={key}
                className={`seg-btn ${speedKey === key ? 'active' : ''}`}
                onClick={() => {
                  setSpeedKey(key);
                  if (status === 'playing' || status === 'paused') {
                    resetAndStart(key);
                  }
                }}
              >
                {cfg.label}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {status === 'playing' || status === 'paused' ? (
              <button
                className="btn-secondary"
                onClick={() => {
                  playSound('click');
                  if (status === 'playing') setStatus('paused');
                  else {
                    stateRef.current.lastStep = performance.now();
                    setStatus('playing');
                  }
                }}
              >
                {status === 'playing' ? <Pause size={15} /> : <Play size={15} />}
                {status === 'playing' ? 'Pause' : 'Resume'}
              </button>
            ) : null}
            <button className="btn-secondary" onClick={() => resetAndStart()}>
              <RotateCcw size={15} />
              Restart
            </button>
          </div>
        </div>

        <div
          className="canvas-wrap"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <canvas
            ref={canvasRef}
            width={CANVAS_SIZE}
            height={CANVAS_SIZE}
            className="snake-canvas"
          />

          {status !== 'playing' && (
            <div className="canvas-overlay">
              <h2 className="overlay-title">
                {status === 'gameover'
                  ? 'System Crash!'
                  : status === 'paused'
                    ? 'Paused'
                    : 'Ready to Slither?'}
              </h2>
              <p className="overlay-sub">
                {status === 'gameover'
                  ? `Final Score: ${score} pts`
                  : 'Collect pink cores (+10) & golden orbs (+30). Avoid walls!'}
              </p>
              <button
                className="btn-primary"
                onClick={() => {
                  if (status === 'paused') {
                    stateRef.current.lastStep = performance.now();
                    setStatus('playing');
                  } else {
                    resetAndStart();
                  }
                }}
              >
                <Play size={16} fill="currentColor" />
                {status === 'paused' ? 'Resume Game' : status === 'gameover' ? 'Play Again' : 'Start Game'}
              </button>
            </div>
          )}
        </div>

        <div className="dpad" aria-label="Touch direction pad">
          <div />
          <button className="dpad-btn" onClick={() => queueDirection(0, -1)} aria-label="Move Up">
            <ArrowUp size={20} />
          </button>
          <div />
          <button className="dpad-btn" onClick={() => queueDirection(-1, 0)} aria-label="Move Left">
            <ArrowLeft size={20} />
          </button>
          <button className="dpad-btn" onClick={() => queueDirection(0, 1)} aria-label="Move Down">
            <ArrowDown size={20} />
          </button>
          <button className="dpad-btn" onClick={() => queueDirection(1, 0)} aria-label="Move Right">
            <ArrowRight size={20} />
          </button>
        </div>

        <div className="kbd-hints">
          <span>Controls:</span>
          <span className="kbd">WASD</span>
          <span>or</span>
          <span className="kbd">Arrow Keys</span>
          <span className="kbd">Space</span>
          <span>Pause / Start</span>
        </div>
      </div>
    </div>
  );
}
