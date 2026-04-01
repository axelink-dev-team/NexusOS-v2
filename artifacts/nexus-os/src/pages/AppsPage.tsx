import { useNexus } from '@/lib/nexus-context';

const APPS = [
  { id: 'youtube', name: 'YouTube', emoji: '▶️', color: '#ef4444', url: 'https://youtube.com', desc: 'Watch videos' },
  { id: 'tiktok', name: 'TikTok', emoji: '🎵', color: '#000', url: 'https://tiktok.com', desc: 'Short videos' },
  { id: 'twitter', name: 'X (Twitter)', emoji: '𝕏', color: '#1a1a1a', url: 'https://x.com', desc: 'Social media' },
  { id: 'amazon', name: 'Amazon', emoji: '📦', color: '#f59e0b', url: 'https://amazon.com', desc: 'Shop online' },
  { id: 'github', name: 'GitHub', emoji: '🐙', color: '#6b7280', url: 'https://github.com', desc: 'Code repository' },
  { id: 'vscode', name: 'VSCode Web', emoji: '💻', color: '#2563eb', url: 'https://vscode.dev', desc: 'Code editor' },
  { id: 'reddit', name: 'Reddit', emoji: '🤖', color: '#ef4444', url: 'https://reddit.com', desc: 'Forum & community' },
  { id: 'twitch', name: 'Twitch', emoji: '🟣', color: '#7c3aed', url: 'https://twitch.tv', desc: 'Live streaming' },
  { id: 'spotify', name: 'Spotify', emoji: '🎧', color: '#10b981', url: 'https://open.spotify.com', desc: 'Stream music' },
  { id: 'discord', name: 'Discord', emoji: '💬', color: '#5865f2', url: 'https://discord.com/app', desc: 'Chat platform' },
  { id: 'netflix', name: 'Netflix', emoji: '🎬', color: '#ef4444', url: 'https://netflix.com', desc: 'Stream movies' },
  { id: 'notion', name: 'Notion', emoji: '📓', color: '#ffffff', url: 'https://notion.so', desc: 'Notes & docs' },
  { id: 'figma', name: 'Figma', emoji: '🎨', color: '#f59e0b', url: 'https://figma.com', desc: 'Design tool' },
  { id: 'google', name: 'Google', emoji: '🔍', color: '#4285f4', url: 'https://google.com', desc: 'Search engine' },
  { id: 'gmail', name: 'Gmail', emoji: '📧', color: '#ef4444', url: 'https://mail.google.com', desc: 'Email' },
  { id: 'drive', name: 'Google Drive', emoji: '☁️', color: '#34a853', url: 'https://drive.google.com', desc: 'Cloud storage' },
  { id: 'maps', name: 'Google Maps', emoji: '🗺️', color: '#10b981', url: 'https://maps.google.com', desc: 'Navigation' },
  { id: 'wikipedia', name: 'Wikipedia', emoji: '📚', color: '#6b7280', url: 'https://wikipedia.org', desc: 'Encyclopedia' },
  { id: 'codepen', name: 'CodePen', emoji: '✏️', color: '#06b6d4', url: 'https://codepen.io', desc: 'Live code editor' },
  { id: 'replit', name: 'Replit', emoji: '🔁', color: '#f59e0b', url: 'https://replit.com', desc: 'Online IDE' },
];

const CATEGORIES = [
  { id: 'all', name: 'All Apps', emoji: '📱' },
  { id: 'social', name: 'Social', emoji: '💬', ids: ['twitter', 'reddit', 'discord', 'tiktok'] },
  { id: 'productivity', name: 'Work', emoji: '💼', ids: ['vscode', 'github', 'notion', 'figma', 'replit', 'codepen', 'drive', 'gmail'] },
  { id: 'entertainment', name: 'Entertainment', emoji: '🎬', ids: ['youtube', 'netflix', 'spotify', 'twitch'] },
  { id: 'tools', name: 'Tools', emoji: '🔧', ids: ['google', 'maps', 'wikipedia', 'amazon'] },
];

export default function AppsPage() {
  const { openBrowserTab, setActiveTab } = useNexus();

  const handleOpen = (app: typeof APPS[0]) => {
    openBrowserTab(app.url, app.name);
    setActiveTab('browser');
  };

  return (
    <div className="flex-1 overflow-y-auto p-6" style={{ background: 'var(--nexus-bg)' }}>
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-black text-white mb-2" style={{ fontFamily: 'Orbitron, sans-serif' }}>NexusApps</h1>
          <p className="text-gray-400">All your favourite apps in one place. Opens in the built-in browser.</p>
        </div>

        {CATEGORIES.map(cat => {
          const catApps = cat.id === 'all' ? APPS : APPS.filter(a => cat.ids?.includes(a.id));
          return (
            <div key={cat.id} className="mb-10">
              <h2 className="text-gray-400 text-sm font-bold uppercase tracking-wider mb-4">
                {cat.emoji} {cat.name}
              </h2>
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-4">
                {catApps.map(app => (
                  <button
                    key={app.id}
                    onClick={() => handleOpen(app)}
                    className="group flex flex-col items-center gap-2 p-4 rounded-2xl transition-all hover:scale-105"
                    style={{
                      background: 'rgba(255,255,255,0.03)',
                      border: '1px solid rgba(255,255,255,0.05)',
                    }}
                  >
                    <div
                      className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl transition-all group-hover:shadow-lg"
                      style={{
                        background: `${app.color}22`,
                        border: `2px solid ${app.color}33`,
                      }}
                    >
                      {app.emoji}
                    </div>
                    <div className="text-center">
                      <div className="text-white text-xs font-medium leading-tight">{app.name}</div>
                      <div className="text-gray-600 text-xs mt-0.5 hidden group-hover:block">{app.desc}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
