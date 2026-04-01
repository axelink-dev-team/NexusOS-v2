import { useState, useEffect, useRef, useCallback } from 'react';

type GameId = 'snake' | 'minesweeper' | 'tetris' | 'pong' | '2048' | null;

const GAMES = [
  { id: 'snake' as GameId, name: 'Snake', emoji: '🐍', desc: 'Classic snake game. Eat food, grow longer!', color: '#10b981' },
  { id: 'minesweeper' as GameId, name: 'Minesweeper', emoji: '💣', desc: 'Find mines using logic. Classic!', color: '#f59e0b' },
  { id: 'tetris' as GameId, name: 'Tetris', emoji: '🧱', desc: 'Stack blocks, clear lines!', color: '#7c3aed' },
  { id: 'pong' as GameId, name: 'Pong', emoji: '🏓', desc: 'Bounce the ball. Beat the AI!', color: '#2563eb' },
  { id: '2048' as GameId, name: '2048', emoji: '🔢', desc: 'Merge tiles to reach 2048!', color: '#ec4899' },
];

// --- Snake Game ---
const SNAKE_CELL = 20;
const SNAKE_W = 20;
const SNAKE_H = 20;

type Dir = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
type Pos = { x: number; y: number };

function SnakeGame() {
  const [snake, setSnake] = useState<Pos[]>([{ x: 10, y: 10 }]);
  const [food, setFood] = useState<Pos>({ x: 5, y: 5 });
  const [dir, setDir] = useState<Dir>('RIGHT');
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [running, setRunning] = useState(false);
  const dirRef = useRef<Dir>('RIGHT');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const newFood = useCallback((snakePos: Pos[]) => {
    let pos: Pos;
    do {
      pos = { x: Math.floor(Math.random() * SNAKE_W), y: Math.floor(Math.random() * SNAKE_H) };
    } while (snakePos.some(s => s.x === pos.x && s.y === pos.y));
    return pos;
  }, []);

  const reset = () => {
    const s = [{ x: 10, y: 10 }];
    setSnake(s);
    setFood(newFood(s));
    setDir('RIGHT');
    dirRef.current = 'RIGHT';
    setScore(0);
    setGameOver(false);
    setRunning(true);
  };

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const map: Record<string, Dir> = { ArrowUp: 'UP', ArrowDown: 'DOWN', ArrowLeft: 'LEFT', ArrowRight: 'RIGHT', w: 'UP', s: 'DOWN', a: 'LEFT', d: 'RIGHT' };
      const newDir = map[e.key];
      if (!newDir) return;
      e.preventDefault();
      const opposites: Record<Dir, Dir> = { UP: 'DOWN', DOWN: 'UP', LEFT: 'RIGHT', RIGHT: 'LEFT' };
      if (opposites[dirRef.current] !== newDir) {
        dirRef.current = newDir;
        setDir(newDir);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  useEffect(() => {
    if (!running || gameOver) return;
    const iv = setInterval(() => {
      setSnake(prev => {
        const head = prev[0];
        const deltas: Record<Dir, Pos> = { UP: { x: 0, y: -1 }, DOWN: { x: 0, y: 1 }, LEFT: { x: -1, y: 0 }, RIGHT: { x: 1, y: 0 } };
        const d = deltas[dirRef.current];
        const newHead = { x: head.x + d.x, y: head.y + d.y };
        if (newHead.x < 0 || newHead.x >= SNAKE_W || newHead.y < 0 || newHead.y >= SNAKE_H || prev.some(s => s.x === newHead.x && s.y === newHead.y)) {
          setGameOver(true);
          setRunning(false);
          return prev;
        }
        const ateFood = newHead.x === food.x && newHead.y === food.y;
        const next = [newHead, ...prev.slice(0, ateFood ? prev.length : prev.length - 1)];
        if (ateFood) {
          setScore(s => s + 10);
          setFood(newFood(next));
        }
        return next;
      });
    }, 120);
    return () => clearInterval(iv);
  }, [running, gameOver, food, newFood]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#0a0a1a';
    ctx.fillRect(0, 0, SNAKE_W * SNAKE_CELL, SNAKE_H * SNAKE_CELL);
    // Draw food
    ctx.fillStyle = '#ef4444';
    ctx.shadowColor = '#ef4444';
    ctx.shadowBlur = 10;
    ctx.fillRect(food.x * SNAKE_CELL + 2, food.y * SNAKE_CELL + 2, SNAKE_CELL - 4, SNAKE_CELL - 4);
    ctx.shadowBlur = 0;
    // Draw snake
    snake.forEach((seg, i) => {
      ctx.fillStyle = i === 0 ? '#10b981' : `rgba(16,185,129,${1 - i / (snake.length + 5)})`;
      ctx.shadowColor = '#10b981';
      ctx.shadowBlur = i === 0 ? 8 : 0;
      ctx.fillRect(seg.x * SNAKE_CELL + 1, seg.y * SNAKE_CELL + 1, SNAKE_CELL - 2, SNAKE_CELL - 2);
    });
    ctx.shadowBlur = 0;
  }, [snake, food]);

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center gap-6">
        <span className="text-white font-bold">Score: {score}</span>
        <button onClick={reset} className="px-4 py-2 rounded-lg text-sm font-medium text-white" style={{ background: 'rgba(16,185,129,0.2)', border: '1px solid rgba(16,185,129,0.3)' }}>
          {running ? 'Restart' : gameOver ? 'Play Again' : 'Start'}
        </button>
      </div>
      <canvas
        ref={canvasRef}
        width={SNAKE_W * SNAKE_CELL}
        height={SNAKE_H * SNAKE_CELL}
        className="rounded-xl"
        style={{ border: '1px solid rgba(16,185,129,0.2)' }}
      />
      {gameOver && <p className="text-red-400 font-bold text-lg animate-pulse">GAME OVER! Score: {score}</p>}
      {!running && !gameOver && <p className="text-gray-400 text-sm">Use WASD or Arrow Keys to play</p>}
    </div>
  );
}

// --- 2048 Game ---
const TILE_COLORS: Record<number, string> = {
  0: 'rgba(255,255,255,0.04)',
  2: '#374151',
  4: '#4b5563',
  8: '#7c3aed',
  16: '#6d28d9',
  32: '#2563eb',
  64: '#1d4ed8',
  128: '#10b981',
  256: '#059669',
  512: '#f59e0b',
  1024: '#d97706',
  2048: '#ef4444',
};

function Game2048() {
  const initBoard = (): number[][] => {
    const b = Array.from({ length: 4 }, () => Array(4).fill(0));
    addRandom(b); addRandom(b);
    return b;
  };

  const addRandom = (b: number[][]) => {
    const empty: [number, number][] = [];
    b.forEach((row, r) => row.forEach((v, c) => { if (!v) empty.push([r, c]); }));
    if (empty.length === 0) return;
    const [r, c] = empty[Math.floor(Math.random() * empty.length)];
    b[r][c] = Math.random() < 0.9 ? 2 : 4;
  };

  const [board, setBoard] = useState<number[][]>(initBoard);
  const [score, setScore] = useState(0);
  const [won, setWon] = useState(false);
  const [lost, setLost] = useState(false);

  const move = useCallback((dir: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT') => {
    setBoard(prev => {
      const b = prev.map(r => [...r]);
      let pts = 0;
      const slideRow = (row: number[]) => {
        const filtered = row.filter(v => v);
        const merged: number[] = [];
        let i = 0;
        while (i < filtered.length) {
          if (i + 1 < filtered.length && filtered[i] === filtered[i + 1]) {
            const val = filtered[i] * 2;
            merged.push(val);
            pts += val;
            i += 2;
          } else {
            merged.push(filtered[i]);
            i++;
          }
        }
        while (merged.length < 4) merged.push(0);
        return merged;
      };

      if (dir === 'LEFT') {
        for (let r = 0; r < 4; r++) b[r] = slideRow(b[r]);
      } else if (dir === 'RIGHT') {
        for (let r = 0; r < 4; r++) b[r] = slideRow([...b[r]].reverse()).reverse();
      } else if (dir === 'UP') {
        for (let c = 0; c < 4; c++) {
          const col = [b[0][c], b[1][c], b[2][c], b[3][c]];
          const slid = slideRow(col);
          for (let r = 0; r < 4; r++) b[r][c] = slid[r];
        }
      } else if (dir === 'DOWN') {
        for (let c = 0; c < 4; c++) {
          const col = [b[3][c], b[2][c], b[1][c], b[0][c]];
          const slid = slideRow(col);
          for (let r = 0; r < 4; r++) b[3 - r][c] = slid[r];
        }
      }

      if (pts > 0) setScore(s => s + pts);
      addRandom(b);
      if (b.some(r => r.some(v => v === 2048))) setWon(true);
      const hasMove = b.some((row, r) => row.some((v, c) =>
        !v || (c < 3 && v === b[r][c + 1]) || (r < 3 && v === b[r + 1][c])
      ));
      if (!hasMove) setLost(true);
      return b;
    });
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const map: Record<string, 'UP' | 'DOWN' | 'LEFT' | 'RIGHT'> = { ArrowUp: 'UP', ArrowDown: 'DOWN', ArrowLeft: 'LEFT', ArrowRight: 'RIGHT' };
      const d = map[e.key];
      if (d) { e.preventDefault(); move(d); }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [move]);

  const reset = () => { setBoard(initBoard()); setScore(0); setWon(false); setLost(false); };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center gap-6">
        <span className="text-white font-bold">Score: {score}</span>
        <button onClick={reset} className="px-4 py-2 rounded-lg text-sm font-medium text-white" style={{ background: 'rgba(236,72,153,0.2)', border: '1px solid rgba(236,72,153,0.3)' }}>
          New Game
        </button>
      </div>
      {(won || lost) && (
        <div className={`text-lg font-bold ${won ? 'text-yellow-400' : 'text-red-400'}`}>
          {won ? '🎉 You reached 2048!' : '💀 Game Over!'} <button onClick={reset} className="underline ml-2">Play again</button>
        </div>
      )}
      <div className="grid grid-cols-4 gap-2 p-4 rounded-2xl" style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.05)' }}>
        {board.map((row, r) => row.map((val, c) => (
          <div
            key={`${r}-${c}`}
            className="w-16 h-16 rounded-xl flex items-center justify-center font-black text-lg text-white transition-all duration-150"
            style={{
              background: TILE_COLORS[val] ?? '#ef4444',
              boxShadow: val > 0 ? `0 0 12px ${TILE_COLORS[val] ?? '#ef4444'}40` : 'none',
              fontSize: val >= 1000 ? '14px' : '18px',
            }}
          >
            {val > 0 ? val : ''}
          </div>
        )))}
      </div>
      <p className="text-gray-500 text-sm">Arrow keys to play</p>
    </div>
  );
}

// --- Pong Game ---
function PongGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef({
    ball: { x: 300, y: 150, vx: 4, vy: 3 },
    paddle1: { y: 100 },
    paddle2: { y: 100 },
    score1: 0,
    score2: 0,
    running: false,
  });
  const [scores, setScores] = useState({ p1: 0, p2: 0 });
  const [running, setRunning] = useState(false);
  const keysRef = useRef<Record<string, boolean>>({});
  const rafRef = useRef<number>(0);

  const W = 600, H = 300, PAD_H = 60, PAD_W = 10;

  const start = () => {
    const s = stateRef.current;
    s.ball = { x: W / 2, y: H / 2, vx: 4 * (Math.random() > 0.5 ? 1 : -1), vy: 3 * (Math.random() > 0.5 ? 1 : -1) };
    s.running = true;
    setRunning(true);
  };

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => { keysRef.current[e.key] = e.type === 'keydown'; };
    window.addEventListener('keydown', handleKey);
    window.addEventListener('keyup', handleKey);
    return () => { window.removeEventListener('keydown', handleKey); window.removeEventListener('keyup', handleKey); };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const loop = () => {
      const s = stateRef.current;
      ctx.fillStyle = '#0a0a1a';
      ctx.fillRect(0, 0, W, H);
      ctx.setLineDash([8, 8]);
      ctx.strokeStyle = 'rgba(255,255,255,0.1)';
      ctx.beginPath(); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H); ctx.stroke();
      ctx.setLineDash([]);

      if (s.running) {
        const keys = keysRef.current;
        if (keys['w'] || keys['W']) s.paddle1.y = Math.max(0, s.paddle1.y - 5);
        if (keys['s'] || keys['S']) s.paddle1.y = Math.min(H - PAD_H, s.paddle1.y + 5);
        // AI
        const aiSpeed = 3;
        if (s.ball.y - PAD_H / 2 > s.paddle2.y + PAD_H / 2) s.paddle2.y = Math.min(H - PAD_H, s.paddle2.y + aiSpeed);
        else if (s.ball.y - PAD_H / 2 < s.paddle2.y) s.paddle2.y = Math.max(0, s.paddle2.y - aiSpeed);

        s.ball.x += s.ball.vx;
        s.ball.y += s.ball.vy;
        if (s.ball.y <= 0 || s.ball.y >= H) s.ball.vy *= -1;

        if (s.ball.x <= 20 && s.ball.y >= s.paddle1.y && s.ball.y <= s.paddle1.y + PAD_H) {
          s.ball.vx = Math.abs(s.ball.vx) * 1.05;
          s.ball.vy += (Math.random() - 0.5) * 2;
        }
        if (s.ball.x >= W - 20 && s.ball.y >= s.paddle2.y && s.ball.y <= s.paddle2.y + PAD_H) {
          s.ball.vx = -Math.abs(s.ball.vx) * 1.05;
          s.ball.vy += (Math.random() - 0.5) * 2;
        }
        if (s.ball.x < 0) {
          s.score2++; setScores({ p1: s.score1, p2: s.score2 });
          s.ball = { x: W / 2, y: H / 2, vx: 4, vy: 3 };
        }
        if (s.ball.x > W) {
          s.score1++; setScores({ p1: s.score1, p2: s.score2 });
          s.ball = { x: W / 2, y: H / 2, vx: -4, vy: -3 };
        }
      }

      // Draw paddles
      ctx.fillStyle = '#7c3aed';
      ctx.shadowColor = '#7c3aed'; ctx.shadowBlur = 12;
      ctx.fillRect(10, s.paddle1.y, PAD_W, PAD_H);
      ctx.fillStyle = '#ef4444';
      ctx.shadowColor = '#ef4444';
      ctx.fillRect(W - 20, s.paddle2.y, PAD_W, PAD_H);
      ctx.shadowBlur = 0;

      // Draw ball
      ctx.fillStyle = '#fff';
      ctx.shadowColor = '#fff'; ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(s.ball.x, s.ball.y, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Scores
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.font = 'bold 32px Orbitron, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(s.score1.toString(), W / 4, 40);
      ctx.fillText(s.score2.toString(), 3 * W / 4, 40);

      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center gap-8">
        <span className="text-purple-400 font-bold">You: {scores.p1}</span>
        <button onClick={start} className="px-4 py-2 rounded-lg text-sm font-medium text-white" style={{ background: 'rgba(37,99,235,0.2)', border: '1px solid rgba(37,99,235,0.3)' }}>
          {running ? 'Restart' : 'Start'}
        </button>
        <span className="text-red-400 font-bold">AI: {scores.p2}</span>
      </div>
      <canvas ref={canvasRef} width={W} height={H} className="rounded-xl" style={{ border: '1px solid rgba(255,255,255,0.08)' }} />
      <p className="text-gray-500 text-sm">W/S to move your paddle (left)</p>
    </div>
  );
}

// --- Minesweeper ---
function MinesweeperGame() {
  const ROWS = 9, COLS = 9, MINES = 10;
  type CellState = { mine: boolean; revealed: boolean; flagged: boolean; count: number };

  const initBoard = (): CellState[][] => {
    const b: CellState[][] = Array.from({ length: ROWS }, () =>
      Array.from({ length: COLS }, () => ({ mine: false, revealed: false, flagged: false, count: 0 }))
    );
    let placed = 0;
    while (placed < MINES) {
      const r = Math.floor(Math.random() * ROWS);
      const c = Math.floor(Math.random() * COLS);
      if (!b[r][c].mine) { b[r][c].mine = true; placed++; }
    }
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      if (b[r][c].mine) continue;
      let cnt = 0;
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && b[nr][nc].mine) cnt++;
      }
      b[r][c].count = cnt;
    }
    return b;
  };

  const [board, setBoard] = useState<CellState[][]>(initBoard);
  const [gameOver, setGameOver] = useState<'win' | 'lose' | null>(null);
  const [flags, setFlags] = useState(0);

  const reveal = (r: number, c: number) => {
    if (gameOver) return;
    setBoard(prev => {
      const b = prev.map(row => row.map(cell => ({ ...cell })));
      const cell = b[r][c];
      if (cell.revealed || cell.flagged) return prev;
      if (cell.mine) { cell.revealed = true; setGameOver('lose'); return b; }
      const floodReveal = (row: number, col: number) => {
        if (row < 0 || row >= ROWS || col < 0 || col >= COLS) return;
        if (b[row][col].revealed || b[row][col].flagged || b[row][col].mine) return;
        b[row][col].revealed = true;
        if (b[row][col].count === 0) for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) floodReveal(row + dr, col + dc);
      };
      floodReveal(r, c);
      const allSafe = b.every(row => row.every(cell => cell.mine || cell.revealed));
      if (allSafe) setGameOver('win');
      return b;
    });
  };

  const flag = (e: React.MouseEvent, r: number, c: number) => {
    e.preventDefault();
    if (gameOver) return;
    setBoard(prev => {
      const b = prev.map(row => row.map(cell => ({ ...cell })));
      if (!b[r][c].revealed) {
        const wasF = b[r][c].flagged;
        b[r][c].flagged = !wasF;
        setFlags(f => wasF ? f - 1 : f + 1);
      }
      return b;
    });
  };

  const numColors = ['', '#2563eb', '#10b981', '#ef4444', '#7c3aed', '#f59e0b', '#06b6d4', '#000', '#6b7280'];

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center gap-6">
        <span className="text-yellow-400 font-bold">💣 {MINES - flags}</span>
        <button onClick={() => { setBoard(initBoard()); setGameOver(null); setFlags(0); }} className="px-4 py-2 rounded-lg text-sm font-medium text-white" style={{ background: 'rgba(245,158,11,0.2)', border: '1px solid rgba(245,158,11,0.3)' }}>
          New Game
        </button>
        {gameOver && <span className={gameOver === 'win' ? 'text-green-400 font-bold' : 'text-red-400 font-bold'}>{gameOver === 'win' ? '🎉 You Win!' : '💥 Game Over!'}</span>}
      </div>
      <div className="grid" style={{ gridTemplateColumns: `repeat(${COLS}, 1fr)`, gap: '2px' }}>
        {board.map((row, r) => row.map((cell, c) => (
          <button
            key={`${r}-${c}`}
            onClick={() => reveal(r, c)}
            onContextMenu={e => flag(e, r, c)}
            className="w-9 h-9 rounded flex items-center justify-center font-bold text-sm transition-all"
            style={{
              background: cell.revealed
                ? cell.mine ? '#ef4444' : 'rgba(255,255,255,0.05)'
                : cell.flagged ? 'rgba(245,158,11,0.2)' : 'rgba(255,255,255,0.08)',
              border: `1px solid ${cell.revealed ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.12)'}`,
              color: cell.count > 0 ? numColors[cell.count] : 'transparent',
            }}
          >
            {cell.flagged && !cell.revealed ? '🚩' : cell.revealed && cell.mine ? '💣' : cell.revealed && cell.count > 0 ? cell.count : ''}
          </button>
        )))}
      </div>
      <p className="text-gray-500 text-xs">Left click to reveal, right click to flag</p>
    </div>
  );
}

export default function GamesPage() {
  const [activeGame, setActiveGame] = useState<GameId>(null);

  return (
    <div className="flex-1 overflow-y-auto p-6" style={{ background: 'var(--nexus-bg)' }}>
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-black text-white mb-2" style={{ fontFamily: 'Orbitron, sans-serif' }}>NexusGames</h1>
          <p className="text-gray-400">Play classic games built directly into NexusOS.</p>
        </div>

        {/* Game selector */}
        {!activeGame && (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {GAMES.map(game => (
              <button
                key={game.id}
                onClick={() => setActiveGame(game.id)}
                className="nexus-card p-6 text-left group hover:scale-105 transition-transform"
                style={{ borderColor: `${game.color}30` }}
              >
                <div className="text-5xl mb-3">{game.emoji}</div>
                <h3 className="text-white font-bold text-lg mb-1">{game.name}</h3>
                <p className="text-gray-500 text-sm">{game.desc}</p>
                <div
                  className="mt-3 px-3 py-1 rounded-full text-xs font-medium inline-block"
                  style={{ background: `${game.color}20`, color: game.color }}
                >
                  Play Now →
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Active game */}
        {activeGame && (
          <div className="nexus-card p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-white font-bold text-xl">
                {GAMES.find(g => g.id === activeGame)?.emoji} {GAMES.find(g => g.id === activeGame)?.name}
              </h2>
              <button
                onClick={() => setActiveGame(null)}
                className="px-4 py-2 rounded-xl text-sm font-medium text-gray-300 hover:text-white transition-colors"
                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
              >
                ← Back to Games
              </button>
            </div>
            <div className="flex justify-center overflow-auto">
              {activeGame === 'snake' && <SnakeGame />}
              {activeGame === '2048' && <Game2048 />}
              {activeGame === 'pong' && <PongGame />}
              {activeGame === 'minesweeper' && <MinesweeperGame />}
              {activeGame === 'tetris' && (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">🧱</div>
                  <p className="text-gray-400">Tetris coming soon!</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
