export const SITE_URL = 'https://neon-arcade-jade.vercel.app';

export const GAMES = [
  {
    id: 'snake',
    slug: 'neon-snake',
    title: 'Neon Snake',
    tagline: 'Slither, eat energy cores & dodge walls at 60fps',
    description:
      'Play Neon Snake online for free. Guide your glowing snake, collect energy cores, avoid the walls and beat your personal high score in this fast arcade game.',
    instructions:
      'Use the arrow keys or WASD on a keyboard, or touch the on-screen controls on a phone. Collect energy cores to grow and increase your score. Avoid the walls and your own tail. Try to beat your best score each round.',
    category: 'Action',
    difficulty: 'Dynamic',
    controls: 'Arrows / WASD / Touch',
    accent: 'cyan',
    badge: 'CLASSIC',
    getBestLabel: (stats) => `Best: ${stats.snakeBest} pts`,
  },
  {
    id: '2048',
    slug: 'cyber-2048',
    title: 'Cyber 2048',
    tagline: 'Slide & fuse neon power cells to forge the 2048 core',
    description:
      'Play Cyber 2048 online for free. Slide matching numbered tiles together, combine their values and plan your moves to reach the 2048 tile.',
    instructions:
      'Use the arrow keys, swipe on a touchscreen or tap the direction buttons. Every move shifts the tiles. When two tiles with the same number touch, they merge into one tile with their values added together. Keep space open and plan ahead.',
    category: 'Puzzle',
    difficulty: 'Medium',
    controls: 'Arrows / Swipe / Buttons',
    accent: 'amber',
    badge: 'BRAIN',
    getBestLabel: (stats) => `Best: ${stats.game2048Best} pts`,
  },
  {
    id: 'memory',
    slug: 'memory-matrix',
    title: 'Memory Matrix',
    tagline: 'Flip encrypted tiles and build streak combos against the clock',
    description:
      'Play Memory Matrix online for free. Flip the hidden tiles, remember their positions and match identical pairs to build a high score.',
    instructions:
      'Tap or click a tile to reveal its symbol, then choose another tile. Find matching pairs and remember the positions of symbols you have already seen. Complete the board while aiming for a better score.',
    category: 'Puzzle',
    difficulty: '2 Modes',
    controls: 'Mouse / Tap',
    accent: 'pink',
    badge: 'COMBO',
    getBestLabel: (stats) => `Best: ${stats.memoryBestScore} pts`,
  },
  {
    id: 'tictactoe',
    slug: 'quantum-xo',
    title: 'Quantum X/O',
    tagline: 'Challenge the unbeatable Minimax AI or battle a friend locally',
    description:
      'Play Quantum X/O online for free. Enjoy a classic tic-tac-toe strategy game, challenge the computer or take turns with a friend on the same device.',
    instructions:
      'Choose an empty square to place your mark. Make a line of three marks horizontally, vertically or diagonally to win. Watch your opponent’s moves and block a possible line. You can play against the computer or locally with a friend.',
    category: 'Strategy',
    difficulty: 'AI / 2P',
    controls: 'Mouse / Tap',
    accent: 'violet',
    badge: 'VERSUS',
    getBestLabel: (stats) => `Wins: ${stats.tttWins}`,
  },
];

export const getGameByPath = (pathname) => {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  return GAMES.find((game) => normalized === `/games/${game.slug}`) ?? null;
};

export const getGamePath = (game) => (game ? `/games/${game.slug}` : '/');
