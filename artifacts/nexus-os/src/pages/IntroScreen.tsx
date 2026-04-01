import { useState, useEffect, useRef } from 'react';
import { useNexus } from '@/lib/nexus-context';

interface IntroScreenProps {
  onComplete: () => void;
}

const NEXUS_ASCII = `
  ███╗   ██╗███████╗██╗  ██╗██╗   ██╗███████╗
  ████╗  ██║██╔════╝╚██╗██╔╝██║   ██║██╔════╝
  ██╔██╗ ██║█████╗   ╚███╔╝ ██║   ██║███████╗
  ██║╚██╗██║██╔══╝   ██╔██╗ ██║   ██║╚════██║
  ██║ ╚████║███████╗██╔╝ ██╗╚██████╔╝███████║
  ╚═╝  ╚═══╝╚══════╝╚═╝  ╚═╝ ╚═════╝ ╚══════╝
                   ██████╗ ███████╗
                  ██╔═══██╗██╔════╝
                  ██║   ██║███████╗
                  ██║   ██║╚════██║
                  ╚██████╔╝███████║
                   ╚═════╝ ╚══════╝
`.trim();

const BOOT_LINES = [
  { text: '[ OK ] Initializing NexusOS v2.0.0...', delay: 0, color: 'text-green-400' },
  { text: '[ OK ] Loading kernel modules...', delay: 300, color: 'text-green-400' },
  { text: '[ OK ] Mounting virtual filesystem...', delay: 500, color: 'text-green-400' },
  { text: '[ ** ] Starting NexusSec security module...', delay: 700, color: 'text-blue-400' },
  { text: '[ OK ] NexusSec active. All systems monitored.', delay: 1000, color: 'text-green-400' },
  { text: '[ OK ] Loading browser engine...', delay: 1200, color: 'text-green-400' },
  { text: '[ OK ] Initializing AI modules... [NEXUS-AI, NEXUS-CODE, NEXUS-OSINT]', delay: 1500, color: 'text-green-400' },
  { text: '[ ** ] Connecting to Nexus network...', delay: 1800, color: 'text-blue-400' },
  { text: '[ OK ] Network connection established.', delay: 2200, color: 'text-green-400' },
  { text: '[ OK ] Loading chat module...', delay: 2500, color: 'text-green-400' },
  { text: '[ OK ] Initializing game engine...', delay: 2700, color: 'text-green-400' },
  { text: '[ OK ] Loading application suite...', delay: 2900, color: 'text-green-400' },
  { text: '', delay: 3200, color: '' },
  { text: 'Are you sure you want to run NexusOS? (y / n)', delay: 3400, color: 'text-yellow-300' },
  { text: 'user@nexus> y', delay: 3900, color: 'text-cyan-400' },
  { text: '', delay: 4100, color: '' },
  { text: 'Entering NexusOS...', delay: 4300, color: 'text-purple-400' },
  { text: '>>> Welcome to NexusOS. Your system. Your rules.', delay: 4700, color: 'text-purple-300' },
];

export function IntroScreen({ onComplete }: IntroScreenProps) {
  const [phase, setPhase] = useState<'boot' | 'done'>('boot');
  const [visibleLines, setVisibleLines] = useState<number[]>([]);
  const [showAscii, setShowAscii] = useState(false);
  const [fade, setFade] = useState(false);

  useEffect(() => {
    // Show ASCII first
    const t0 = setTimeout(() => setShowAscii(true), 200);

    // Show boot lines
    BOOT_LINES.forEach((line, i) => {
      setTimeout(() => {
        setVisibleLines(prev => [...prev, i]);
      }, line.delay + 800);
    });

    // Fade out and complete
    const total = BOOT_LINES[BOOT_LINES.length - 1].delay + 1500;
    const t1 = setTimeout(() => setFade(true), total);
    const t2 = setTimeout(() => onComplete(), total + 600);

    return () => {
      clearTimeout(t0);
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [onComplete]);

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center"
      style={{
        background: '#000',
        fontFamily: "'JetBrains Mono', monospace",
        transition: 'opacity 0.6s ease',
        opacity: fade ? 0 : 1,
      }}
    >
      {/* Matrix rain bg */}
      <MatrixRain />

      <div className="relative z-10 max-w-4xl w-full px-8">
        {/* ASCII Art */}
        <div
          className="text-center mb-8"
          style={{
            transition: 'opacity 0.8s ease, transform 0.8s ease',
            opacity: showAscii ? 1 : 0,
            transform: showAscii ? 'scale(1)' : 'scale(0.9)',
          }}
        >
          <pre
            className="text-xs leading-tight inline-block text-left"
            style={{
              background: 'linear-gradient(135deg, #a78bfa, #60a5fa)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              filter: 'drop-shadow(0 0 12px rgba(167,139,250,0.6))',
              fontSize: '0.55rem',
            }}
          >
            {NEXUS_ASCII}
          </pre>
          <div className="text-xs text-gray-500 mt-1">v2.0.0 — nexus-startup</div>
        </div>

        {/* Boot log */}
        <div className="border border-gray-800 rounded-lg bg-gray-950/80 p-4 max-h-64 overflow-y-auto" style={{ backdropFilter: 'blur(8px)' }}>
          {BOOT_LINES.map((line, i) => (
            visibleLines.includes(i) ? (
              <div
                key={i}
                className={`text-xs leading-relaxed ${line.color || 'text-gray-400'} animate-nexus-fade-in`}
              >
                {line.text || <br />}
                {i === BOOT_LINES.length - 1 && (
                  <span className="ml-1 inline-block w-2 h-4 bg-purple-400 animate-nexus-blink" />
                )}
              </div>
            ) : null
          ))}
        </div>
      </div>
    </div>
  );
}

function MatrixRain() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const fontSize = 14;
    const cols = Math.floor(canvas.width / fontSize);
    const drops: number[] = Array(cols).fill(1);

    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@#$%^&*()NEXUS';

    const draw = () => {
      ctx.fillStyle = 'rgba(0,0,0,0.05)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#1a0a3a';
      ctx.font = fontSize + 'px JetBrains Mono';

      for (let i = 0; i < drops.length; i++) {
        const char = chars[Math.floor(Math.random() * chars.length)];
        ctx.fillStyle = i % 5 === 0 ? '#a78bfa' : '#2d1052';
        ctx.fillText(char, i * fontSize, drops[i] * fontSize);
        if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
          drops[i] = 0;
        }
        drops[i]++;
      }
    };

    const interval = setInterval(draw, 50);
    return () => clearInterval(interval);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 opacity-30"
      style={{ pointerEvents: 'none' }}
    />
  );
}
