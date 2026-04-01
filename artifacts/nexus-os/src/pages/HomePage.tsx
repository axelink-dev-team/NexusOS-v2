import { useEffect, useRef, useState } from 'react';
import { Users, Globe, Activity, Zap, Shield, Terminal, Bot, Code2, Star } from 'lucide-react';
import { useNexus } from '@/lib/nexus-context';

export function HomePage() {
  const { user, visitCount, messages, vpn, isAdmin, theme } = useNexus();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [onlineCount] = useState(Math.floor(Math.random() * 50 + 10));
  const [uptime] = useState('99.98%');
  const [animated, setAnimated] = useState(false);

  useEffect(() => {
    setTimeout(() => setAnimated(true), 100);
  }, []);

  // Animated background
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const particles: { x: number; y: number; vx: number; vy: number; r: number; color: string }[] = [];
    for (let i = 0; i < 60; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        r: Math.random() * 2 + 0.5,
        color: ['#7c3aed', '#2563eb', '#a78bfa', '#60a5fa'][Math.floor(Math.random() * 4)],
      });
    }

    let frame: number;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = 0.6;
        ctx.fill();
      });
      // Draw connections
      ctx.globalAlpha = 0.08;
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 100) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = '#7c3aed';
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = 1;
      frame = requestAnimationFrame(draw);
    };
    draw();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const stats = [
    { icon: <Users size={20} />, label: 'Online Users', value: onlineCount.toString(), color: 'from-green-500 to-emerald-600' },
    { icon: <Globe size={20} />, label: 'Total Visits', value: visitCount.toLocaleString(), color: 'from-blue-500 to-cyan-600' },
    { icon: <Activity size={20} />, label: 'System Uptime', value: uptime, color: 'from-purple-500 to-violet-600' },
    { icon: <Zap size={20} />, label: 'Messages Sent', value: messages.length.toString(), color: 'from-yellow-500 to-orange-600' },
    { icon: <Shield size={20} />, label: 'VPN Status', value: vpn.enabled ? 'Active' : 'Inactive', color: vpn.enabled ? 'from-green-500 to-emerald-600' : 'from-gray-500 to-slate-600' },
    { icon: <Star size={20} />, label: 'NexusOS Rating', value: '5.0/5.0', color: 'from-pink-500 to-rose-600' },
  ];

  const features = [
    { icon: <Globe size={18} />, name: 'Nexus Browser', desc: 'Built-in browser with VPN & privacy' },
    { icon: <Bot size={18} />, name: 'Nexus AI', desc: 'ChatBot, Code AI, OSINT AI' },
    { icon: <Code2 size={18} />, name: 'Cloud Editor', desc: 'Full IDE with syntax highlighting' },
    { icon: <Terminal size={18} />, name: 'Cloud Terminal', desc: 'Full bash terminal experience' },
  ];

  return (
    <div className="h-full overflow-y-auto relative">
      {/* Animated canvas background */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none opacity-40" />

      <div className="relative z-10 p-6 space-y-8">
        {/* Hero title */}
        <div className={`text-center transition-all duration-700 ${animated ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <div className="inline-block mb-2">
            <h1
              className="text-6xl md:text-8xl font-black tracking-tighter select-none animate-gradient-shift"
              style={{
                fontFamily: 'Orbitron',
                background: 'linear-gradient(135deg, #a78bfa 0%, #60a5fa 33%, #34d399 66%, #a78bfa 100%)',
                backgroundSize: '200% 200%',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                textShadow: 'none',
                filter: 'drop-shadow(0 0 30px rgba(167,139,250,0.4))',
              }}
            >
              NEXUS
            </h1>
          </div>
          <p className="text-muted-foreground text-base mt-1" style={{ transition: 'all 0.7s 0.2s' }}>
            Your operating system. Your rules.
          </p>
          {user && (
            <p className="text-primary/70 text-sm mt-1">
              Welcome back, <span className="font-semibold text-primary">{user.name}</span>
              {isAdmin && <span className="admin-badge ml-2">ADMIN</span>}
            </p>
          )}
        </div>

        {/* Stats grid */}
        <div className={`grid grid-cols-2 md:grid-cols-3 gap-3 transition-all duration-700 delay-100 ${animated ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          {stats.map((stat, i) => (
            <StatCard key={i} stat={stat} delay={i * 50} />
          ))}
        </div>

        {/* Features */}
        <div className={`transition-all duration-700 delay-200 ${animated ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {features.map((f, i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/8 hover:bg-white/10 transition-all duration-200 hover:scale-[1.02] cursor-default">
                <div className="p-2 rounded-lg bg-primary/10 text-primary">{f.icon}</div>
                <div>
                  <div className="text-sm font-semibold text-foreground">{f.name}</div>
                  <div className="text-xs text-muted-foreground">{f.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent messages */}
        {messages.length > 0 && (
          <div className={`transition-all duration-700 delay-300 ${animated ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Recent Chat</h2>
            <div className="space-y-2">
              {messages.slice(-3).map(msg => (
                <div key={msg.id} className="flex items-center gap-2 p-2 rounded-lg bg-white/5 border border-white/8">
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                    {msg.authorName[0]?.toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-xs font-semibold text-foreground">{msg.authorName}: </span>
                    <span className="text-xs text-muted-foreground truncate">{msg.content}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Version */}
        <div className={`text-center text-xs text-muted-foreground/40 transition-all duration-700 delay-400 ${animated ? 'opacity-100' : 'opacity-0'}`}>
          NexusOS v2.0.0 — Built for the future
        </div>
      </div>
    </div>
  );
}

function StatCard({ stat, delay }: { stat: { icon: React.ReactNode; label: string; value: string; color: string }; delay: number }) {
  const [animated, setAnimated] = useState(false);
  useEffect(() => {
    setTimeout(() => setAnimated(true), delay + 300);
  }, [delay]);

  return (
    <div
      className={`relative overflow-hidden p-4 rounded-xl bg-white/5 border border-white/8 hover-lift group cursor-default transition-all duration-500 ${animated ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}
    >
      <div className={`absolute inset-0 bg-gradient-to-br ${stat.color} opacity-5 group-hover:opacity-10 transition-opacity duration-300`} />
      <div className="relative">
        <div className={`inline-flex p-2 rounded-lg bg-gradient-to-br ${stat.color} text-white mb-2`}>
          {stat.icon}
        </div>
        <div className="text-2xl font-black text-foreground tabular-nums">{stat.value}</div>
        <div className="text-xs text-muted-foreground">{stat.label}</div>
      </div>
    </div>
  );
}
