import { useState, useEffect, useRef } from 'react';
import { Bell, Megaphone, RefreshCw, AlertTriangle, Wifi, WifiOff, Shield, Search, Sun, Moon, Menu } from 'lucide-react';
import { useNexus } from '@/lib/nexus-context';
import { formatTime, getGreeting, PRESET_LOGOS } from '@/lib/nexus-store';

interface NetworkStats {
  ping: number;
  fps: number;
  status: string;
}

export function NexusTopbar() {
  const { user, theme, toggleDarkMode, activeTab, setActiveTab, vpn, addNotification, unreadNotifCount, isAdmin, sidebarVisible, setSidebarVisible, weather, globalSearch, setGlobalSearch } = useNexus();
  const [now, setNow] = useState(new Date());
  const [showSeconds, setShowSeconds] = useState(false);
  const [clockHovered, setClockHovered] = useState(false);
  const [net, setNet] = useState<NetworkStats>({ ping: 24, fps: 60, status: 'connected' });
  const [showSearch, setShowSearch] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  // Clock update
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 500);
    return () => clearInterval(t);
  }, []);

  // Network stats update every 500ms
  useEffect(() => {
    const t = setInterval(() => {
      setNet({
        ping: Math.floor(Math.random() * 30 + 8),
        fps: Math.floor(Math.random() * 10 + 55),
        status: navigator.onLine ? 'connected' : 'offline',
      });
    }, 500);
    return () => clearInterval(t);
  }, []);

  const logo = PRESET_LOGOS.find(l => l.id === theme.logo) || PRESET_LOGOS[0];

  const greeting = getGreeting();
  const name = user?.name || 'User';

  const handleLogoClick = () => {
    setActiveTab('home');
  };

  const handleClockEnter = () => {
    setShowSeconds(true);
    setClockHovered(true);
  };
  const handleClockLeave = () => {
    setShowSeconds(false);
    setClockHovered(false);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (globalSearch.trim()) {
      // If we're not in browser, open browser
      setActiveTab('browser');
    }
  };

  return (
    <div className="nexus-topbar select-none" style={{ background: isAdmin ? 'linear-gradient(90deg, #1a0a00, #2d1000)' : undefined }}>
      {/* Logo */}
      <button
        onClick={handleLogoClick}
        className="nexus-logo flex items-center gap-1.5 mr-2"
        data-testid="button-nexus-logo"
      >
        <div className={`w-7 h-7 rounded-md bg-gradient-to-br ${logo.gradient} flex items-center justify-center shadow-md`}
          style={{ boxShadow: '0 0 12px rgba(120,80,255,0.5)' }}>
          <span className="text-white font-black text-xs" style={{ fontFamily: 'Orbitron' }}>N</span>
        </div>
        <span className="font-black text-sm hidden sm:block" style={{ fontFamily: 'Orbitron', background: 'linear-gradient(90deg, #a78bfa, #60a5fa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          NexusOS
        </span>
        {isAdmin && <span className="admin-badge hidden sm:block">ADMIN</span>}
      </button>

      {/* Sidebar toggle */}
      <button
        onClick={() => setSidebarVisible(!sidebarVisible)}
        className="p-1.5 rounded-md hover:bg-white/10 transition-all duration-200 hover:scale-110"
        title="Toggle sidebar"
        data-testid="button-toggle-sidebar"
      >
        <Menu size={15} className="text-muted-foreground" />
      </button>

      {/* Greeting */}
      <span className="text-xs text-muted-foreground hidden md:block ml-1 whitespace-nowrap">
        {greeting}, <span className="text-foreground font-medium">{name}</span>
        {isAdmin && <span className="admin-badge ml-1">ADMIN</span>}
      </span>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Search bar */}
      <div className="hidden sm:flex items-center relative">
        {showSearch ? (
          <form onSubmit={handleSearchSubmit} className="flex items-center gap-1">
            <input
              ref={searchRef}
              autoFocus
              value={globalSearch}
              onChange={e => setGlobalSearch(e.target.value)}
              placeholder="Search NexusOS or browse..."
              className="bg-white/10 border border-white/10 rounded-md text-xs px-3 py-1 w-48 focus:outline-none focus:border-primary/50"
              onBlur={() => { if (!globalSearch) setShowSearch(false); }}
            />
          </form>
        ) : (
          <button
            onClick={() => setShowSearch(true)}
            className="p-1.5 rounded-md hover:bg-white/10 transition-all duration-200 hover:scale-110"
            title="Search"
          >
            <Search size={15} className="text-muted-foreground" />
          </button>
        )}
      </div>

      {/* Weather */}
      {weather && (
        <div className="hidden lg:flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/5 text-xs text-muted-foreground">
          <span>{weather.icon}</span>
          <span>{Math.round(weather.temp)}°F</span>
          <span className="hidden xl:block">{weather.city}</span>
        </div>
      )}

      {/* VPN indicator */}
      {vpn.enabled && (
        <div className="vpn-indicator whitespace-nowrap text-xs px-2 py-0.5">
          VPN: ON ({vpn.location.split(',')[0]})
        </div>
      )}
      {vpn.connecting && (
        <div className="text-xs text-yellow-400 flex items-center gap-1">
          <RefreshCw size={10} className="animate-spin" />
          Connecting...
        </div>
      )}

      {/* Network stats */}
      <div className="hidden sm:flex items-center gap-1 text-xs text-muted-foreground px-2 py-0.5 rounded-md bg-white/5" title="Network stats">
        {net.status === 'connected' ? <Wifi size={11} className="text-green-400" /> : <WifiOff size={11} className="text-red-400" />}
        <span className="tabular-nums">{net.ping}ms</span>
        <span className="text-white/30">|</span>
        <span className="tabular-nums">{net.fps}FPS</span>
      </div>

      {/* Clock */}
      <div
        className="nexus-clock text-xs font-mono tabular-nums text-foreground px-2 py-0.5 rounded-md bg-white/5 cursor-default"
        onMouseEnter={handleClockEnter}
        onMouseLeave={handleClockLeave}
        data-testid="display-clock"
        style={{ minWidth: clockHovered ? '90px' : '58px', transition: 'min-width 0.4s ease, transform 0.4s cubic-bezier(0.34,1.56,0.64,1)' }}
      >
        {formatTime(now, showSeconds)}
      </div>

      {/* Dark mode toggle */}
      <button
        onClick={toggleDarkMode}
        className="p-1.5 rounded-md hover:bg-white/10 transition-all duration-200 hover:scale-110"
        title="Toggle theme"
        data-testid="button-theme-toggle"
      >
        {theme.mode === 'dark' ? <Sun size={15} className="text-yellow-300" /> : <Moon size={15} className="text-blue-400" />}
      </button>

      {/* Divider */}
      <div className="w-px h-5 bg-border" />

      {/* Notification buttons */}
      <TopbarButton
        icon={<Bell size={14} />}
        label="Notifications"
        badge={unreadNotifCount}
        active={activeTab === 'notifications'}
        onClick={() => setActiveTab('notifications')}
        testId="button-notifications"
      />
      <TopbarButton
        icon={<Megaphone size={14} />}
        label="Announcements"
        active={activeTab === 'announcements'}
        onClick={() => setActiveTab('announcements')}
        testId="button-announcements"
      />
      <TopbarButton
        icon={<RefreshCw size={14} />}
        label="Updates"
        active={activeTab === 'updates'}
        onClick={() => setActiveTab('updates')}
        testId="button-updates"
      />
      <TopbarButton
        icon={<AlertTriangle size={14} />}
        label="Errors"
        active={activeTab === 'errors'}
        onClick={() => setActiveTab('errors')}
        testId="button-errors"
      />
      <TopbarButton
        icon={<Shield size={14} />}
        label="VPN"
        active={activeTab === 'vpn'}
        onClick={() => setActiveTab('vpn')}
        testId="button-vpn-topbar"
      />
    </div>
  );
}

function TopbarButton({ icon, label, badge, active, onClick, testId }: {
  icon: React.ReactNode;
  label: string;
  badge?: number;
  active: boolean;
  onClick: () => void;
  testId?: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`relative p-1.5 rounded-md transition-all duration-200 hover:scale-110 ${active ? 'bg-primary/20 text-primary' : 'text-muted-foreground hover:bg-white/10 hover:text-foreground'}`}
      title={label}
      data-testid={testId}
    >
      {icon}
      {badge !== undefined && badge > 0 && (
        <div className="notification-dot animate-notification-dot">{badge > 9 ? '9+' : badge}</div>
      )}
    </button>
  );
}
