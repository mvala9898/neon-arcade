import { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  Atom,
  Compass,
  Cpu,
  Crown,
  Flame,
  Gem,
  Ghost,
  Hexagon,
  Rocket,
  RotateCcw,
  Shield,
  Sparkles,
  Zap,
} from 'lucide-react';
import { playSound } from '../../utils/sound';

const SYMBOLS = [
  { id: 'rocket', Icon: Rocket },
  { id: 'cpu', Icon: Cpu },
  { id: 'flame', Icon: Flame },
  { id: 'gem', Icon: Gem },
  { id: 'ghost', Icon: Ghost },
  { id: 'shield', Icon: Shield },
  { id: 'sparkles', Icon: Sparkles },
  { id: 'zap', Icon: Zap },
  { id: 'compass', Icon: Compass },
  { id: 'crown', Icon: Crown },
  { id: 'hexagon', Icon: Hexagon },
  { id: 'atom', Icon: Atom },
];

const MODES = {
  '4x4': { label: '4×4 (8 Pairs)', pairs: 8, cols: 4 },
  '6x4': { label: '6×4 (12 Pairs)', pairs: 12, cols: 6 },
};

function createDeck(pairsCount) {
  const chosen = SYMBOLS.slice(0, pairsCount);
  const deck = [...chosen, ...chosen].map((item, idx) => ({
    uid: `${item.id}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
    symbolId: item.id,
    Icon: item.Icon,
    matched: false,
  }));
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export default function MemoryGame({ bestScore, onRecordScore, onGameStart, onBack }) {
  const [mode, setMode] = useState('4x4');
  const [cards, setCards] = useState(() => createDeck(MODES['4x4'].pairs));
  const [flippedIndices, setFlippedIndices] = useState([]);
  const [locked, setLocked] = useState(false);
  const [moves, setMoves] = useState(0);
  const [streak, setStreak] = useState(0);
  const [score, setScore] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [started, setStarted] = useState(false);
  const [completed, setCompleted] = useState(false);

  const resetGame = useCallback(
    (targetMode = mode) => {
      playSound('click');
      setCards(createDeck(MODES[targetMode].pairs));
      setFlippedIndices([]);
      setLocked(false);
      setMoves(0);
      setStreak(0);
      setScore(0);
      setElapsed(0);
      setStarted(false);
      setCompleted(false);
    },
    [mode]
  );

  useEffect(() => {
    if (!started || completed) return undefined;
    const timer = setInterval(() => setElapsed((t) => t + 1), 1000);
    return () => clearInterval(timer);
  }, [completed, started]);

  const handleFlip = (index) => {
    if (locked || completed) return;
    if (flippedIndices.includes(index) || cards[index].matched) return;

    if (!started) {
      setStarted(true);
      onGameStart?.();
    }

    playSound('flip');
    const nextFlipped = [...flippedIndices, index];
    setFlippedIndices(nextFlipped);

    if (nextFlipped.length < 2) return;

    setMoves((m) => m + 1);
    const [firstIdx, secondIdx] = nextFlipped;
    const firstCard = cards[firstIdx];
    const secondCard = cards[secondIdx];

    if (firstCard.symbolId === secondCard.symbolId) {
      const nextStreak = streak + 1;
      const gained = 100 * nextStreak;
      const updatedCards = cards.map((card, idx) =>
        idx === firstIdx || idx === secondIdx ? { ...card, matched: true } : card
      );
      const allDone = updatedCards.every((c) => c.matched);
      const timeBonus = allDone ? Math.max(0, 300 - elapsed * 3) : 0;
      const nextScore = score + gained + timeBonus;

      setCards(updatedCards);
      setFlippedIndices([]);
      setStreak(nextStreak);
      setScore(nextScore);
      onRecordScore(nextScore);

      if (allDone) {
        setCompleted(true);
        playSound('win');
      } else {
        playSound('match');
      }
    } else {
      setLocked(true);
      setStreak(0);
      setTimeout(() => {
        setFlippedIndices([]);
        setLocked(false);
      }, 650);
    }
  };

  const matchedCount = cards.filter((c) => c.matched).length / 2;
  const totalPairs = MODES[mode].pairs;

  return (
    <div className="game-arena">
      <div className="arena-header">
        <div className="arena-title-group">
          <button className="back-btn" onClick={onBack}>
            <ArrowLeft size={16} />
            Lobby
          </button>
          <h1 className="arena-title" style={{ color: 'var(--pink)' }}>
            Memory Matrix
          </h1>
        </div>

        <div className="arena-hud">
          <div className="hud-box">
            <div className="hud-label">Score</div>
            <div className="hud-value">{score}</div>
          </div>
          <div className="hud-box">
            <div className="hud-label">Moves</div>
            <div className="hud-value">{moves}</div>
          </div>
          <div className="hud-box">
            <div className="hud-label">Time</div>
            <div className="hud-value">{elapsed}s</div>
          </div>
          <div className="hud-box">
            <div className="hud-label">Best</div>
            <div className="hud-value" style={{ color: 'var(--pink)' }}>
              {Math.max(bestScore, score)}
            </div>
          </div>
        </div>
      </div>

      <div className="arena-panel">
        <div className="controls-bar">
          <div className="segmented" aria-label="Grid size">
            {Object.entries(MODES).map(([key, cfg]) => (
              <button
                key={key}
                className={`seg-btn ${mode === key ? 'active' : ''}`}
                onClick={() => {
                  setMode(key);
                  resetGame(key);
                }}
              >
                {cfg.label}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.82rem',
                color: streak > 1 ? 'var(--amber)' : 'var(--text-secondary)',
              }}
            >
              Pairs: {matchedCount}/{totalPairs} {streak > 1 ? `• ${streak}x Combo!` : ''}
            </span>
            <button className="btn-secondary" onClick={() => resetGame(mode)}>
              <RotateCcw size={15} />
              Shuffle
            </button>
          </div>
        </div>

        <div className={`memory-grid cols-${MODES[mode].cols}`}>
          {cards.map((card, idx) => {
            const isFlipped = flippedIndices.includes(idx);
            const { Icon } = card;
            return (
              <button
                key={card.uid}
                className={`mem-card ${isFlipped ? 'flipped' : ''} ${card.matched ? 'matched' : ''}`}
                onClick={() => handleFlip(idx)}
                aria-label={isFlipped || card.matched ? card.symbolId : `Hidden card ${idx + 1}`}
              >
                <div className="mem-card-inner">
                  <div className="mem-face mem-front">
                    <Sparkles size={20} opacity={0.35} />
                  </div>
                  <div className="mem-face mem-back">
                    <Icon size={28} />
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {completed && (
          <div
            style={{
              textAlign: 'center',
              padding: '1rem 1.4rem',
              borderRadius: '14px',
              background: 'rgba(0, 245, 212, 0.08)',
              border: '1px solid rgba(0, 245, 212, 0.35)',
              width: '100%',
              maxWidth: '460px',
            }}
          >
            <h2 className="overlay-title" style={{ fontSize: '1.35rem', color: 'var(--cyan)' }}>
              Matrix Decoded!
            </h2>
            <p className="overlay-sub" style={{ margin: '0.35rem 0 0.9rem' }}>
              Cleared in {moves} moves and {elapsed}s — Total Score: {score}
            </p>
            <button className="btn-primary" onClick={() => resetGame(mode)}>
              <RotateCcw size={15} />
              Play Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
