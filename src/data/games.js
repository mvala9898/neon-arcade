export const SITE_URL = 'https://neon-arcade-jade.vercel.app';

export const HOME_SEO = {
  title: 'Neon Arcade - Play Free Online Games | Arcade & Puzzle Games',
  description:
    'Play free online games at Neon Arcade! Enjoy exciting arcade games, 2048 puzzles, memory games and more. No downloads required. Start playing now!',
  keywords:
    'free online games, play games online, browser games, free arcade games, online mini games, no download games, HTML5 games, online puzzle games, fun games online, casual browser games, free web games, mobile browser games, instant play games',
};

export const HOME_FAQS = [
  {
    question: 'Can I play these free online games without downloading?',
    answer:
      'Yes! Every game on Neon Arcade is a no-download HTML5 browser game. You can play arcade games, 2048 puzzles, memory matching games, and tic tac toe instantly in your web browser without installing anything.',
  },
  {
    question: 'Do Neon Arcade browser games work on both mobile and PC?',
    answer:
      'Yes. All games are built with responsive HTML5, CSS3, and JavaScript so they work smoothly on desktop PC browsers with keyboard/mouse controls and on mobile browsers with touch and swipe support.',
  },
  {
    question: 'What types of free web games are available here?',
    answer:
      'You can play Neon Snake (retro HTML5 arcade game), Cyber 2048 (number puzzle & brain training game), Memory Matrix (memory matching & concentration game), and Quantum X/O (classic strategy tic tac toe vs computer AI or 2-player local multiplayer).',
  },
  {
    question: 'Are my high scores saved without creating an account?',
    answer:
      'Yes. Your personal best scores, wins, and Arcade XP are saved locally in your browser automatically so you can jump straight into quick casual games during free time.',
  },
];

export const GAMES = [
  {
    id: 'snake',
    slug: 'neon-snake',
    title: 'Neon Snake',
    seoTitle: 'Neon Snake - Free Arcade Game Online | Retro HTML5 Snake | Neon Arcade',
    seoDescription:
      'Play Neon Snake free online! Enjoy this retro HTML5 arcade game in your browser with no download. Collect energy cores, dodge walls, and beat high scores on PC or mobile.',
    seoKeywords:
      'free arcade games online, retro arcade games, neon arcade games, online HTML5 arcade games, classic arcade games, casual arcade games, quick browser games, fun mini games',
    tagline: 'Slither, eat energy cores & dodge walls in this retro HTML5 arcade game',
    description:
      'Play Neon Snake online for free—a fast-paced retro arcade game built for instant play in your browser. Guide your glowing neon snake, collect energy cores and bonus golden orbs, and set new high scores with zero downloads required.',
    rules: [
      'Guide your neon snake across the 20×20 cyber grid without hitting the outer walls or your own tail.',
      'Eat pink energy cores (+10 points) to grow longer and gradually boost your speed.',
      'Grab timed golden bonus orbs (+30 points) before their countdown ring runs out.',
      'Choose Chill, Arcade, or Hyper speed mode to match your skill level.',
    ],
    instructions:
      'Use the Arrow keys or WASD on a PC keyboard, press Space to pause or start, or swipe and tap the on-screen D-pad on mobile browsers. Plan turns ahead as your snake grows longer to survive and beat your best arcade score.',
    category: 'Action',
    difficulty: 'Dynamic',
    controls: 'Arrows / WASD / Touch',
    accent: 'cyan',
    badge: 'ARCADE',
    getBestLabel: (stats) => `Best: ${stats.snakeBest} pts`,
  },
  {
    id: '2048',
    slug: 'cyber-2048',
    title: 'Cyber 2048',
    seoTitle: 'Cyber 2048 - Play Free 2048 Puzzle Game Online (No Download) | Neon Arcade',
    seoDescription:
      'Play Cyber 2048 online for free! Slide and merge tiles in this neon 2048 number puzzle and brain training strategy game. No download required on PC or mobile.',
    seoKeywords:
      'free 2048 game, play 2048 online, 2048 puzzle game, 2048 number puzzle, online number games, brain training puzzle, 2048 game no download, best 2048 strategy game, cyber 2048 game, neon 2048 game, futuristic puzzle game, neon number puzzle, online 2048 arcade',
    tagline: 'Slide & merge neon power cells to forge 2048 in this brain training puzzle',
    description:
      'Play Cyber 2048 online for free—a futuristic neon 2048 number puzzle designed for browser play without downloading. Combine matching number tiles, sharpen your logic, and use smart 2048 strategy to reach the 2048 core and beyond.',
    rules: [
      'Every move slides all tiles on the 4×4 grid as far as possible in your chosen direction.',
      'When two tiles with the same number collide, they merge into one tile with double the value (e.g., 2+2=4, 1024+1024=2048).',
      'A new 2 or 4 tile spawns after each valid move; use Undo (up to 10 moves) to recover from missteps.',
      'The puzzle ends if the grid fills up and no adjacent tiles can merge.',
    ],
    instructions:
      'Use Arrow keys or WASD on desktop, swipe on touchscreen devices, or tap the on-screen arrow buttons. A winning 2048 strategy is keeping your highest-value tile anchored in one corner and building descending chains beside it.',
    category: 'Puzzle',
    difficulty: 'Medium',
    controls: 'Arrows / Swipe / Buttons',
    accent: 'amber',
    badge: '2048 PUZZLE',
    getBestLabel: (stats) => `Best: ${stats.game2048Best} pts`,
  },
  {
    id: 'memory',
    slug: 'memory-matrix',
    title: 'Memory Matrix',
    seoTitle: 'Memory Matrix - Free Memory Matching & Brain Training Game Online | Neon Arcade',
    seoDescription:
      'Play Memory Matrix free online! Test your focus with this memory matching game and online brain training puzzle. Improve concentration with no download required.',
    seoKeywords:
      'free memory games online, memory matching game, brain memory games, online matching puzzles, memory test game, brain training games, concentration games online, memory puzzle for adults',
    tagline: 'Flip encrypted tiles and train your focus with streak combo multipliers',
    description:
      'Play Memory Matrix online for free—an engaging memory matching game and brain training puzzle for adults and students. Flip neon tiles, test your recall, and build consecutive match streaks to score big.',
    rules: [
      'Choose between 4×4 (8 pairs) for a quick test or 6×4 (12 pairs) for a deeper concentration challenge.',
      'Flip two hidden cards per turn; matching symbols stay revealed and lock in.',
      'Consecutive matches build a Streak Multiplier (1x, 2x, 3x...) worth 100 × streak points per pair.',
      'Finish faster to earn a speed bonus added to your final memory score.',
    ],
    instructions:
      'Click or tap any hidden card to flip it over, then select a second card to find its match. Memorize each revealed symbol position even when pairs do not match so you can chain combos on your next turns.',
    category: 'Puzzle',
    difficulty: '2 Modes',
    controls: 'Mouse / Tap',
    accent: 'pink',
    badge: 'MEMORY',
    getBestLabel: (stats) => `Best: ${stats.memoryBestScore} pts`,
  },
  {
    id: 'tictactoe',
    slug: 'quantum-xo',
    title: 'Quantum X/O',
    seoTitle: 'Quantum X/O - Play Free Tic Tac Toe Online vs AI or 2 Player | Neon Arcade',
    seoDescription:
      'Play Tic Tac Toe online for free at Neon Arcade! Enjoy this classic X and O strategy game vs computer AI or in 2 player multiplayer mode with no download.',
    seoKeywords:
      'play tic tac toe online, free tic tac toe game, online X and O game, tic tac toe vs computer, two player tic tac toe, classic strategy games, multiplayer board games',
    tagline: 'Play classic Tic Tac Toe vs unbeatable Minimax AI or 2-player local mode',
    description:
      'Play Quantum X/O online for free—a sleek digital take on the classic X and O strategy board game. Challenge the computer in Casual or Unbeatable Minimax AI mode, or play two-player tic tac toe locally with a friend.',
    rules: [
      'Players take turns placing X or O marks into empty squares on the 3×3 grid.',
      'The first player to align three identical marks horizontally, vertically, or diagonally wins the round.',
      'If all 9 squares fill without a three-in-a-row line, the match ends in a draw.',
      'Switch anytime between vs AI (Casual / Unbeatable) and 2-Player local multiplayer mode.',
    ],
    instructions:
      'Click or tap any empty square to place your X or O. Watch for two-in-a-row threats from your opponent and block them while setting up double-threat forks of your own.',
    category: 'Strategy',
    difficulty: 'AI / 2P',
    controls: 'Mouse / Tap',
    accent: 'violet',
    badge: 'MULTIPLAYER',
    getBestLabel: (stats) => `Wins: ${stats.tttWins}`,
  },
];

export const getGameByPath = (pathname) => {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  return GAMES.find((game) => normalized === `/games/${game.slug}`) ?? null;
};

export const getGamePath = (game) => (game ? `/games/${game.slug}` : '/');
