// NexusOS Central State Store
// Uses localStorage for persistence across sessions

export interface NexusUser {
  name: string;
  background: string;
  deviceType: 'desktop' | 'tablet' | 'mobile' | 'other';
  password: string;
  securityEnabled: boolean;
  setupComplete: boolean;
  firstPasswordSet: boolean;
}

export interface NexusTheme {
  mode: 'dark' | 'light';
  accentColor: string;
  font: string;
  fontSize: number;
  cursorType: string;
  cursorTrail: boolean;
  logo: string;
  customTheme: Record<string, string> | null;
}

export interface BrowserTab {
  id: string;
  url: string;
  title: string;
  favicon?: string;
  loading: boolean;
  error?: string;
}

export interface ChatMessage {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar?: string;
  content: string;
  timestamp: number;
  channel: string;
  type: 'text' | 'system' | 'admin';
  adminBadge?: boolean;
  flagged?: boolean;
  embeds?: MessageEmbed[];
}

export interface MessageEmbed {
  type: 'image' | 'video' | 'link';
  url: string;
  title?: string;
}

export interface DiscordAccount {
  id: string;
  username: string;
  discriminator: string;
  avatar?: string;
  linked: boolean;
}

export interface VPNState {
  enabled: boolean;
  location: string;
  connecting: boolean;
}

export interface Notification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error' | 'chat' | 'system';
  title: string;
  message: string;
  timestamp: number;
  read: boolean;
  channel?: string;
}

export interface BannedUser {
  userId: string;
  reason: string;
  bannedAt: number;
}

export interface EditorFile {
  id: string;
  name: string;
  content: string;
  language: string;
  folderId?: string;
}

export interface EditorFolder {
  id: string;
  name: string;
  parentId?: string;
}

export const ADMIN_PASSWORD = 'distro-0';
export const DISCORD_WEBHOOK = 'https://discord.com/api/webhooks/1486893103481884722/742ZQSUAW8cSss74nHR0m9Rea8pwFHVhNyTEl95Vi2qd7YNxmAxGm2NPu8mBCztX-Q12';
export const DISCORD_CHANNEL_ID = '1486865423231222024';

export const VPN_LOCATIONS = [
  'New York, US',
  'London, UK',
  'Tokyo, JP',
  'Paris, FR',
  'Sydney, AU',
  'Toronto, CA',
  'Frankfurt, DE',
  'Singapore, SG',
];

export const CURSOR_TYPES = [
  { id: 'default', name: 'Default Arrow', emoji: '🖱️' },
  { id: 'circle', name: 'Circle', emoji: '⭕' },
  { id: 'cross', name: 'Crosshair', emoji: '✚' },
  { id: 'pointer', name: 'Pointer', emoji: '👆' },
  { id: 'star', name: 'Star', emoji: '⭐' },
  { id: 'diamond', name: 'Diamond', emoji: '💎' },
  { id: 'nexus', name: 'Nexus', emoji: '🔷' },
  { id: 'dot', name: 'Dot', emoji: '•' },
  { id: 'ring', name: 'Ring', emoji: '💍' },
  { id: 'admin', name: 'Admin Crown', emoji: '👑' },
];

export const PRESET_LOGOS = [
  { id: 'default', name: 'Default', gradient: 'from-purple-600 to-blue-600' },
  { id: 'cyan', name: 'Cyan', gradient: 'from-cyan-500 to-blue-500' },
  { id: 'fire', name: 'Fire', gradient: 'from-orange-500 to-red-600' },
  { id: 'green', name: 'Matrix', gradient: 'from-green-500 to-emerald-600' },
  { id: 'gold', name: 'Gold', gradient: 'from-yellow-400 to-orange-500' },
  { id: 'bw', name: 'Black & White', gradient: 'from-gray-200 to-gray-400' },
  { id: 'bwdark', name: 'Dark Mode', gradient: 'from-gray-800 to-gray-900' },
  { id: 'pink', name: 'Pink Neon', gradient: 'from-pink-500 to-purple-600' },
];

export const ACCENT_COLORS = [
  { id: 'purple', name: 'Purple', hsl: '250 85% 65%', hex: '#7c3aed' },
  { id: 'blue', name: 'Blue', hsl: '215 85% 60%', hex: '#2563eb' },
  { id: 'cyan', name: 'Cyan', hsl: '190 85% 55%', hex: '#06b6d4' },
  { id: 'green', name: 'Emerald', hsl: '160 85% 45%', hex: '#10b981' },
  { id: 'orange', name: 'Orange', hsl: '25 85% 55%', hex: '#f59e0b' },
  { id: 'red', name: 'Red', hsl: '0 84% 60%', hex: '#ef4444' },
  { id: 'pink', name: 'Pink', hsl: '330 85% 60%', hex: '#ec4899' },
  { id: 'gold', name: 'Gold', hsl: '45 85% 60%', hex: '#f59e0b' },
];

export const FONT_OPTIONS = [
  { id: 'inter', name: 'Inter', family: "'Inter', sans-serif" },
  { id: 'jetbrains', name: 'JetBrains Mono', family: "'JetBrains Mono', monospace" },
  { id: 'orbitron', name: 'Orbitron', family: "'Orbitron', sans-serif" },
  { id: 'rajdhani', name: 'Rajdhani', family: "'Rajdhani', sans-serif" },
  { id: 'system', name: 'System UI', family: 'system-ui, sans-serif' },
];

export const LANGUAGES = [
  'JavaScript', 'TypeScript', 'Python', 'Rust', 'Go', 'Java', 'C', 'C++',
  'C#', 'PHP', 'Ruby', 'Swift', 'Kotlin', 'Dart', 'Lua', 'Luau',
  'HTML', 'CSS', 'SQL', 'Bash', 'PowerShell', 'R', 'Scala', 'Haskell',
  'Elixir', 'Clojure', 'YAML', 'JSON', 'XML', 'Markdown'
];

export const BACKGROUNDS = [
  { id: 'gradient-dark', name: 'Dark Cosmos', value: 'bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900' },
  { id: 'gradient-blue', name: 'Ocean Deep', value: 'bg-gradient-to-br from-blue-900 via-cyan-900 to-slate-900' },
  { id: 'gradient-fire', name: 'Volcanic', value: 'bg-gradient-to-br from-orange-900 via-red-900 to-rose-900' },
  { id: 'gradient-nature', name: 'Forest', value: 'bg-gradient-to-br from-green-900 via-emerald-900 to-teal-900' },
  { id: 'gradient-aurora', name: 'Aurora', value: 'bg-gradient-to-br from-purple-900 via-pink-900 to-indigo-900' },
  { id: 'solid-black', name: 'Void', value: 'bg-black' },
  { id: 'solid-dark', name: 'Dark', value: 'bg-gray-950' },
];

export const OFFENSIVE_WORDS = ['fuck', 'shit', 'ass', 'bitch', 'damn', 'cunt', 'dick', 'cock', 'pussy', 'asshole'];

export function loadState<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function saveState(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore
  }
}

export function clearAllState(): void {
  const keys = ['nexus-user', 'nexus-theme', 'nexus-messages', 'nexus-discord', 'nexus-banned', 'nexus-editor-files', 'nexus-visited'];
  keys.forEach(k => localStorage.removeItem(k));
}

export function isOffensive(text: string): boolean {
  const lower = text.toLowerCase();
  return OFFENSIVE_WORDS.some(w => lower.includes(w));
}

export function formatTime(d: Date, showSeconds = false): string {
  let h = d.getHours();
  const m = d.getMinutes();
  const s = d.getSeconds();
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  const mm = m.toString().padStart(2, '0');
  const ss = s.toString().padStart(2, '0');
  return showSeconds ? `${h}:${mm}:${ss} ${ampm}` : `${h}:${mm} ${ampm}`;
}

export function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export async function sendToDiscordWebhook(username: string, message: string, avatar?: string): Promise<void> {
  try {
    const body: Record<string, unknown> = {
      username: `${username} via NexusOS`,
      content: message,
    };
    if (avatar) body.avatar_url = avatar;
    await fetch(DISCORD_WEBHOOK, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    // fail silently
  }
}

export function generateId(): string {
  return Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
}
