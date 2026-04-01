import { createContext, useContext, useState, useEffect, useCallback, useRef, ReactNode } from 'react';
import {
  NexusUser, NexusTheme, BrowserTab, ChatMessage, DiscordAccount, VPNState, Notification, BannedUser, EditorFile, EditorFolder,
  loadState, saveState, generateId, VPN_LOCATIONS, ACCENT_COLORS, FONT_OPTIONS, isOffensive, sendToDiscordWebhook
} from './nexus-store';

interface NexusContextType {
  // User
  user: NexusUser | null;
  setUser: (u: NexusUser) => void;
  updateUser: (partial: Partial<NexusUser>) => void;

  // Theme
  theme: NexusTheme;
  setTheme: (t: NexusTheme) => void;
  updateTheme: (partial: Partial<NexusTheme>) => void;
  toggleDarkMode: () => void;

  // App state
  activeTab: string;
  setActiveTab: (t: string) => void;
  sidebarVisible: boolean;
  setSidebarVisible: (v: boolean) => void;

  // Browser
  browserTabs: BrowserTab[];
  activeBrowserTab: string;
  openBrowserTab: (url: string, title?: string) => void;
  closeBrowserTab: (id: string) => void;
  setActiveBrowserTab: (id: string) => void;
  updateBrowserTab: (id: string, partial: Partial<BrowserTab>) => void;

  // Chat
  messages: ChatMessage[];
  addMessage: (msg: Omit<ChatMessage, 'id' | 'timestamp'>) => void;
  deleteMessage: (id: string) => void;
  unreadCount: number;
  markChatRead: () => void;
  typingUsers: string[];
  setTypingUsers: (users: string[]) => void;

  // Discord
  discord: DiscordAccount | null;
  setDiscord: (d: DiscordAccount | null) => void;

  // VPN
  vpn: VPNState;
  toggleVPN: () => void;
  setVPNLocation: (loc: string) => void;

  // Notifications
  notifications: Notification[];
  addNotification: (n: Omit<Notification, 'id' | 'timestamp' | 'read'>) => void;
  markNotificationRead: (id: string) => void;
  clearNotifications: () => void;
  unreadNotifCount: number;

  // Admin
  isAdmin: boolean;
  setIsAdmin: (v: boolean) => void;
  bannedUsers: BannedUser[];
  banUser: (userId: string, reason: string) => void;
  unbanUser: (userId: string) => void;
  isBanned: (userId: string) => boolean;

  // Security
  securityLocked: boolean;
  setSecurityLocked: (v: boolean) => void;
  unlockSecurity: (password: string) => boolean;

  // Editor
  editorFiles: EditorFile[];
  editorFolders: EditorFolder[];
  addEditorFile: (f: EditorFile) => void;
  updateEditorFile: (id: string, partial: Partial<EditorFile>) => void;
  deleteEditorFile: (id: string) => void;
  addEditorFolder: (f: EditorFolder) => void;

  // AI credits
  aiCreditsExhausted: boolean;
  setAiCreditsExhausted: (v: boolean) => void;

  // Weather
  weather: WeatherData | null;
  setWeather: (w: WeatherData) => void;

  // Stats
  visitCount: number;

  // Search
  globalSearch: string;
  setGlobalSearch: (s: string) => void;
}

export interface WeatherData {
  temp: number;
  description: string;
  icon: string;
  city: string;
  humidity: number;
  windSpeed: number;
}

const NexusContext = createContext<NexusContextType | null>(null);

export function useNexus(): NexusContextType {
  const ctx = useContext(NexusContext);
  if (!ctx) throw new Error('useNexus must be used within NexusProvider');
  return ctx;
}

const DEFAULT_THEME: NexusTheme = {
  mode: 'dark',
  accentColor: '250 85% 65%',
  font: "'Inter', sans-serif",
  fontSize: 14,
  cursorType: 'default',
  cursorTrail: false,
  logo: 'default',
  customTheme: null,
};

const DEFAULT_BROWSER_TAB: BrowserTab = {
  id: 'newtab-1',
  url: 'nexus://newtab',
  title: 'New Tab',
  loading: false,
};

export function NexusProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<NexusUser | null>(() => loadState('nexus-user', null));
  const [theme, setThemeState] = useState<NexusTheme>(() => loadState('nexus-theme', DEFAULT_THEME));
  const [activeTab, setActiveTab] = useState('home');
  const [sidebarVisible, setSidebarVisible] = useState(true);
  const [browserTabs, setBrowserTabs] = useState<BrowserTab[]>([DEFAULT_BROWSER_TAB]);
  const [activeBrowserTab, setActiveBrowserTab] = useState('newtab-1');
  const [messages, setMessages] = useState<ChatMessage[]>(() => loadState('nexus-messages', []));
  const [unreadCount, setUnreadCount] = useState(0);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const [discord, setDiscordState] = useState<DiscordAccount | null>(() => loadState('nexus-discord', null));
  const [vpn, setVpnState] = useState<VPNState>({ enabled: false, location: 'New York, US', connecting: false });
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isAdmin, setIsAdminState] = useState(false);
  const [bannedUsers, setBannedUsers] = useState<BannedUser[]>(() => loadState('nexus-banned', []));
  const [securityLocked, setSecurityLocked] = useState(false);
  const [editorFiles, setEditorFiles] = useState<EditorFile[]>(() => loadState('nexus-editor-files', []));
  const [editorFolders, setEditorFolders] = useState<EditorFolder[]>([]);
  const [aiCreditsExhausted, setAiCreditsExhausted] = useState(false);
  const [weather, setWeatherState] = useState<WeatherData | null>(null);
  const [globalSearch, setGlobalSearch] = useState('');
  const [visitCount, setVisitCount] = useState(() => {
    const v = loadState<number>('nexus-visits', 0);
    const newV = v + 1;
    saveState('nexus-visits', newV);
    return newV;
  });

  // Apply theme to DOM
  useEffect(() => {
    const root = document.documentElement;
    if (theme.mode === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    // Apply accent color
    root.style.setProperty('--primary', theme.accentColor);
    root.style.setProperty('--sidebar-primary', theme.accentColor);
    root.style.setProperty('--ring', theme.accentColor);
    // Apply font
    root.style.setProperty('--app-font-sans', theme.font);
    document.body.style.fontFamily = theme.font;
    document.body.style.fontSize = theme.fontSize + 'px';
  }, [theme]);

  // Security: detect DevTools (always on)
  const devToolsRef = useRef(false);
  const sessionUnlocked = useRef(false);
  useEffect(() => {
    let check: ReturnType<typeof setInterval>;
    const detectDevTools = () => {
      const threshold = 200;
      const widthDiff = window.outerWidth - window.innerWidth;
      const heightDiff = window.outerHeight - window.innerHeight;
      const isOpen = widthDiff > threshold || heightDiff > threshold;
      if (isOpen && !devToolsRef.current && !sessionUnlocked.current) {
        devToolsRef.current = true;
        setSecurityLocked(true);
      } else if (!isOpen) {
        devToolsRef.current = false;
      }
    };
    check = setInterval(detectDevTools, 1000);
    // Block view source
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'u' && !sessionUnlocked.current) {
        e.preventDefault();
        setSecurityLocked(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      clearInterval(check);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Sync messages to storage
  useEffect(() => {
    saveState('nexus-messages', messages.slice(-200));
  }, [messages]);

  // Sync Discord to storage
  useEffect(() => {
    saveState('nexus-discord', discord);
  }, [discord]);

  // Clear cookies on unload
  useEffect(() => {
    const handleBeforeUnload = () => {
      // Clear startup-related data so startup always shows
      localStorage.removeItem('nexus-user');
      localStorage.removeItem('nexus-discord');
      localStorage.removeItem('nexus-banned');
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);

  const setUser = useCallback((u: NexusUser) => {
    setUserState(u);
    saveState('nexus-user', u);
  }, []);

  const updateUser = useCallback((partial: Partial<NexusUser>) => {
    setUserState(prev => {
      if (!prev) return prev;
      const next = { ...prev, ...partial };
      saveState('nexus-user', next);
      return next;
    });
  }, []);

  const setTheme = useCallback((t: NexusTheme) => {
    setThemeState(t);
    saveState('nexus-theme', t);
  }, []);

  const updateTheme = useCallback((partial: Partial<NexusTheme>) => {
    setThemeState(prev => {
      const next = { ...prev, ...partial };
      saveState('nexus-theme', next);
      return next;
    });
  }, []);

  const toggleDarkMode = useCallback(() => {
    updateTheme({ mode: theme.mode === 'dark' ? 'light' : 'dark' });
  }, [theme.mode, updateTheme]);

  const openBrowserTab = useCallback((url: string, title = 'Loading...') => {
    const id = generateId();
    const newTab: BrowserTab = { id, url, title, loading: true };
    setBrowserTabs(prev => [...prev, newTab]);
    setActiveBrowserTab(id);
    setActiveTab('browser');
  }, []);

  const closeBrowserTab = useCallback((id: string) => {
    setBrowserTabs(prev => {
      const next = prev.filter(t => t.id !== id);
      if (next.length === 0) {
        const newId = generateId();
        return [{ id: newId, url: 'nexus://newtab', title: 'New Tab', loading: false }];
      }
      return next;
    });
    setActiveBrowserTab(prev => {
      const remaining = browserTabs.filter(t => t.id !== id);
      if (remaining.length > 0) return remaining[remaining.length - 1].id;
      return prev;
    });
  }, [browserTabs]);

  const updateBrowserTab = useCallback((id: string, partial: Partial<BrowserTab>) => {
    setBrowserTabs(prev => prev.map(t => t.id === id ? { ...t, ...partial } : t));
  }, []);

  const addMessage = useCallback((msg: Omit<ChatMessage, 'id' | 'timestamp'>) => {
    const fullMsg: ChatMessage = {
      ...msg,
      id: generateId(),
      timestamp: Date.now(),
      flagged: isOffensive(msg.content),
    };
    setMessages(prev => [...prev, fullMsg]);
    // Increment unread if not viewing chat
    setUnreadCount(prev => prev + 1);
    // Send to Discord webhook
    if (msg.type !== 'system' && discord?.linked) {
      sendToDiscordWebhook(msg.authorName, msg.content, msg.authorAvatar);
    }
    // Add notification for chat
    if (msg.type !== 'system') {
      const notif: Notification = {
        id: generateId(),
        type: 'chat',
        title: '1 Unread Message',
        message: `You have a new message from ${msg.authorName} in #general`,
        timestamp: Date.now(),
        read: false,
        channel: msg.channel,
      };
      setNotifications(prev => [notif, ...prev.slice(0, 49)]);
    }
  }, [discord]);

  const deleteMessage = useCallback((id: string) => {
    setMessages(prev => prev.filter(m => m.id !== id));
  }, []);

  const markChatRead = useCallback(() => {
    setUnreadCount(0);
  }, []);

  const setDiscord = useCallback((d: DiscordAccount | null) => {
    setDiscordState(d);
  }, []);

  const toggleVPN = useCallback(() => {
    if (vpn.enabled) {
      setVpnState(prev => ({ ...prev, enabled: false, connecting: false }));
    } else {
      setVpnState(prev => ({ ...prev, connecting: true }));
      setTimeout(() => {
        const loc = VPN_LOCATIONS[Math.floor(Math.random() * VPN_LOCATIONS.length)];
        setVpnState({ enabled: true, location: loc, connecting: false });
      }, 1500);
    }
  }, [vpn.enabled]);

  const setVPNLocation = useCallback((loc: string) => {
    setVpnState(prev => ({ ...prev, location: loc }));
  }, []);

  const addNotification = useCallback((n: Omit<Notification, 'id' | 'timestamp' | 'read'>) => {
    const notif: Notification = {
      ...n,
      id: generateId(),
      timestamp: Date.now(),
      read: false,
    };
    setNotifications(prev => [notif, ...prev.slice(0, 49)]);
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  }, []);

  const clearNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  const unreadNotifCount = notifications.filter(n => !n.read).length;

  const setIsAdmin = useCallback((v: boolean) => {
    setIsAdminState(v);
  }, []);

  const banUser = useCallback((userId: string, reason: string) => {
    setBannedUsers(prev => {
      const next = [...prev.filter(b => b.userId !== userId), { userId, reason, bannedAt: Date.now() }];
      saveState('nexus-banned', next);
      return next;
    });
  }, []);

  const unbanUser = useCallback((userId: string) => {
    setBannedUsers(prev => {
      const next = prev.filter(b => b.userId !== userId);
      saveState('nexus-banned', next);
      return next;
    });
  }, []);

  const isBanned = useCallback((userId: string) => {
    return bannedUsers.some(b => b.userId === userId);
  }, [bannedUsers]);

  const unlockSecurity = useCallback((password: string) => {
    if (password === 'distro-0') {
      sessionUnlocked.current = true;
      setSecurityLocked(false);
      return true;
    }
    return false;
  }, []);

  const addEditorFile = useCallback((f: EditorFile) => {
    setEditorFiles(prev => {
      const next = [...prev, f];
      saveState('nexus-editor-files', next);
      return next;
    });
  }, []);

  const updateEditorFile = useCallback((id: string, partial: Partial<EditorFile>) => {
    setEditorFiles(prev => {
      const next = prev.map(f => f.id === id ? { ...f, ...partial } : f);
      saveState('nexus-editor-files', next);
      return next;
    });
  }, []);

  const deleteEditorFile = useCallback((id: string) => {
    setEditorFiles(prev => {
      const next = prev.filter(f => f.id !== id);
      saveState('nexus-editor-files', next);
      return next;
    });
  }, []);

  const addEditorFolder = useCallback((f: EditorFolder) => {
    setEditorFolders(prev => [...prev, f]);
  }, []);

  const setWeather = useCallback((w: WeatherData) => {
    setWeatherState(w);
  }, []);

  const value: NexusContextType = {
    user, setUser, updateUser,
    theme, setTheme, updateTheme, toggleDarkMode,
    activeTab, setActiveTab,
    sidebarVisible, setSidebarVisible,
    browserTabs, activeBrowserTab, openBrowserTab, closeBrowserTab, setActiveBrowserTab, updateBrowserTab,
    messages, addMessage, deleteMessage, unreadCount, markChatRead, typingUsers, setTypingUsers,
    discord, setDiscord,
    vpn, toggleVPN, setVPNLocation,
    notifications, addNotification, markNotificationRead, clearNotifications, unreadNotifCount,
    isAdmin, setIsAdmin, bannedUsers, banUser, unbanUser, isBanned,
    securityLocked, setSecurityLocked, unlockSecurity,
    editorFiles, editorFolders, addEditorFile, updateEditorFile, deleteEditorFile, addEditorFolder,
    aiCreditsExhausted, setAiCreditsExhausted,
    weather, setWeather,
    visitCount,
    globalSearch, setGlobalSearch,
  };

  return <NexusContext.Provider value={value}>{children}</NexusContext.Provider>;
}
