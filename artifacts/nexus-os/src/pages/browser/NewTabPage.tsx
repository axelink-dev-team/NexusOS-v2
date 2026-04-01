import { useState, useEffect } from 'react';
import { useNexus } from '@/lib/nexus-context';

const QUICK_LINKS = [
  { name: 'YouTube', url: 'https://youtube.com', emoji: '▶️' },
  { name: 'GitHub', url: 'https://github.com', emoji: '🐙' },
  { name: 'Twitter/X', url: 'https://x.com', emoji: '𝕏' },
  { name: 'Reddit', url: 'https://reddit.com', emoji: '🤖' },
  { name: 'Discord', url: 'https://discord.com/app', emoji: '💬' },
  { name: 'VSCode', url: 'https://vscode.dev', emoji: '💻' },
  { name: 'Spotify', url: 'https://open.spotify.com', emoji: '🎧' },
  { name: 'Replit', url: 'https://replit.com', emoji: '🔁' },
];

const NEXUS_PAGES = [
  { name: 'About NexusOS', url: 'nexus://about', emoji: '🌐' },
  { name: 'NexusOS Home', url: 'nexus://home', emoji: '🏠' },
  { name: 'Announcements', url: 'nexus://announcements', emoji: '📢' },
  { name: 'Updates', url: 'nexus://updates', emoji: '🔄' },
];

export function NewTabPage({ onNavigate }: { onNavigate: (url: string) => void }) {
  const { user, vpn, theme, visitCount } = useNexus();
  const [time, setTime] = useState(new Date());
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const iv = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(iv);
  }, []);

  const handleSearch = () => {
    if (!searchQuery.trim()) return;
    if (searchQuery.startsWith('nexus://') || searchQuery.startsWith('http')) {
      onNavigate(searchQuery);
    } else {
      onNavigate(`https://google.com/search?q=${encodeURIComponent(searchQuery)}`);
    }
    setSearchQuery('');
  };

  const hours = time.getHours();
  const mins = time.getMinutes().toString().padStart(2, '0');
  const secs = time.getSeconds().toString().padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const h12 = (hours % 12 || 12).toString().padStart(2, '0');

  const greeting = hours < 12 ? 'Good Morning' : hours < 17 ? 'Good Afternoon' : 'Good Evening';

  return (
    <div
      className="min-h-full flex flex-col"
      style={{ background: 'linear-gradient(135deg, #0a0a1a 0%, #0d0520 50%, #0a0e1a 100%)' }}
    >
      {/* Animated background orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(5)].map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full opacity-5"
            style={{
              width: '300px', height: '300px',
              left: `${10 + i * 20}%`, top: `${20 + (i % 2) * 40}%`,
              background: 'radial-gradient(circle, #7c3aed, transparent)',
              animation: `nexus-float ${4 + i * 0.7}s ease-in-out infinite`,
              animationDelay: `${i * 0.5}s`,
            }}
          />
        ))}
      </div>

      <div className="flex-1 flex flex-col items-center justify-center gap-10 p-8 relative z-10">
        {/* Clock */}
        <div className="text-center">
          <div
            className="text-7xl font-black text-white mb-2"
            style={{ fontFamily: 'Orbitron, sans-serif', textShadow: '0 0 40px rgba(124,58,237,0.5)' }}
          >
            {h12}:{mins}
            <span className="text-4xl text-purple-400">:{secs}</span>
            <span className="text-3xl ml-2 text-gray-400">{ampm}</span>
          </div>
          <div className="text-gray-500 text-sm">{time.toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
          <div className="mt-2 text-gray-400 text-sm">{greeting}, {user?.name ?? 'User'}!</div>
        </div>

        {/* Search bar */}
        <div className="w-full max-w-xl">
          <div
            className="flex items-center gap-3 px-5 py-4 rounded-2xl"
            style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(12px)' }}
          >
            <span className="text-gray-400 text-lg">🔍</span>
            <input
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSearch()}
              placeholder="Search the web or enter a URL..."
              className="flex-1 bg-transparent outline-none text-gray-200 text-sm"
            />
            <button onClick={handleSearch} className="px-4 py-2 rounded-xl text-white text-sm font-medium" style={{ background: 'linear-gradient(135deg, #7c3aed, #2563eb)' }}>
              Go
            </button>
          </div>
        </div>

        {/* Quick Links */}
        <div className="w-full max-w-2xl">
          <h3 className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-3 text-center">Quick Links</h3>
          <div className="grid grid-cols-4 gap-3">
            {QUICK_LINKS.map(link => (
              <button
                key={link.name}
                onClick={() => onNavigate(link.url)}
                className="flex flex-col items-center gap-2 p-3 rounded-xl transition-all hover:scale-105"
                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.06)' }}
              >
                <span className="text-2xl">{link.emoji}</span>
                <span className="text-gray-400 text-xs">{link.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Nexus Pages */}
        <div className="w-full max-w-2xl">
          <h3 className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-3 text-center">NexusOS Pages</h3>
          <div className="grid grid-cols-4 gap-3">
            {NEXUS_PAGES.map(page => (
              <button
                key={page.name}
                onClick={() => onNavigate(page.url)}
                className="flex flex-col items-center gap-2 p-3 rounded-xl transition-all hover:scale-105"
                style={{ background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(124,58,237,0.2)' }}
              >
                <span className="text-2xl">{page.emoji}</span>
                <span className="text-purple-400 text-xs text-center leading-tight">{page.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Stats row */}
        <div className="flex items-center gap-8 text-xs text-gray-600">
          <span>Visit #{visitCount}</span>
          <span>VPN: {vpn.enabled ? <span className="text-green-400">ON ({vpn.location})</span> : <span className="text-gray-600">OFF</span>}</span>
          <span>Theme: {theme.mode}</span>
        </div>
      </div>
    </div>
  );
}
