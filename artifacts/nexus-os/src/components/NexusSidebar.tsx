import { Globe, Shield, MessageSquare, Gamepad2, Grid3X3, Bot, Terminal, Code, Settings, Home, Monitor } from 'lucide-react';
import { useNexus } from '@/lib/nexus-context';

interface SidebarItem {
  id: string;
  icon: React.ReactNode;
  label: string;
  badge?: number;
  pulse?: boolean;
}

export function NexusSidebar() {
  const { activeTab, setActiveTab, unreadCount, unreadNotifCount, sidebarVisible, isAdmin } = useNexus();

  const items: SidebarItem[] = [
    { id: 'home', icon: <Home size={18} />, label: 'Home' },
    { id: 'browser', icon: <Globe size={18} />, label: 'Browser' },
    { id: 'vpn', icon: <Shield size={18} />, label: 'VPN' },
    { id: 'chat', icon: <MessageSquare size={18} />, label: 'Chat', badge: unreadCount },
    { id: 'games', icon: <Gamepad2 size={18} />, label: 'Games' },
    { id: 'apps', icon: <Grid3X3 size={18} />, label: 'Apps' },
    { id: 'ai', icon: <Bot size={18} />, label: 'AI' },
    { id: 'editor', icon: <Code size={18} />, label: 'Editor' },
    { id: 'terminal', icon: <Terminal size={18} />, label: 'Terminal' },
    { id: 'emulator', icon: <Monitor size={18} />, label: 'Emulator' },
    { id: 'osint', icon: <Globe size={18} />, label: 'OSINT' },
    { id: 'settings', icon: <Settings size={18} />, label: 'Settings' },
  ];

  if (!sidebarVisible) return null;

  return (
    <div
      className="sidebar-visible flex flex-col h-full"
      style={{
        width: 56,
        background: 'hsl(var(--sidebar))',
        borderRight: '1px solid hsl(var(--border))',
        flexShrink: 0,
      }}
    >
      <div className="flex flex-col gap-0.5 p-1.5 flex-1">
        {items.map(item => (
          <SidebarButton
            key={item.id}
            item={item}
            active={activeTab === item.id}
            onClick={() => setActiveTab(item.id)}
            isAdmin={isAdmin}
          />
        ))}
      </div>
    </div>
  );
}

function SidebarButton({ item, active, onClick, isAdmin }: {
  item: SidebarItem;
  active: boolean;
  onClick: () => void;
  isAdmin: boolean;
}) {
  return (
    <button
      onClick={onClick}
      title={item.label}
      data-testid={`button-sidebar-${item.id}`}
      className={`
        relative flex flex-col items-center justify-center gap-0.5 rounded-lg py-2 px-1 w-full
        transition-all duration-200 group
        ${active
          ? 'bg-primary/15 text-primary shadow-sm'
          : 'text-muted-foreground hover:bg-white/8 hover:text-foreground'
        }
        ${isAdmin && active ? '!bg-orange-500/20 !text-orange-400' : ''}
      `}
      style={{
        minHeight: 44,
      }}
    >
      {/* Active indicator */}
      {active && (
        <div
          className="absolute left-0 top-2 bottom-2 w-0.5 rounded-r-full"
          style={{ background: isAdmin ? '#f97316' : 'hsl(var(--primary))' }}
        />
      )}

      <div className={`transition-all duration-200 ${active ? 'scale-110' : 'group-hover:scale-110'}`}>
        {item.icon}
      </div>
      <span className="text-[9px] font-medium leading-tight">{item.label}</span>

      {/* Badge */}
      {item.badge !== undefined && item.badge > 0 && (
        <div className="notification-dot">
          {item.badge > 9 ? '9+' : item.badge}
        </div>
      )}
    </button>
  );
}
