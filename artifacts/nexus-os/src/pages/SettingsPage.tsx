import { useState } from 'react';
import { useNexus } from '@/lib/nexus-context';
import { ACCENT_COLORS, CURSOR_TYPES, FONT_OPTIONS, BACKGROUNDS, PRESET_LOGOS, clearAllState } from '@/lib/nexus-store';

type SettingsSection = 'appearance' | 'privacy' | 'notifications' | 'account' | 'admin' | 'about';

const SECTIONS = [
  { id: 'appearance' as SettingsSection, name: 'Appearance', emoji: '🎨' },
  { id: 'privacy' as SettingsSection, name: 'Privacy & Security', emoji: '🔒' },
  { id: 'notifications' as SettingsSection, name: 'Notifications', emoji: '🔔' },
  { id: 'account' as SettingsSection, name: 'Account', emoji: '👤' },
  { id: 'admin' as SettingsSection, name: 'Admin Panel', emoji: '👑' },
  { id: 'about' as SettingsSection, name: 'About NexusOS', emoji: 'ℹ️' },
];

export default function SettingsPage() {
  const { theme, updateTheme, toggleDarkMode, user, updateUser, isAdmin, setIsAdmin, unlockSecurity, bannedUsers, unbanUser, clearNotifications, addNotification } = useNexus();
  const [section, setSection] = useState<SettingsSection>('appearance');
  const [adminPass, setAdminPass] = useState('');
  const [adminMsg, setAdminMsg] = useState('');
  const [newName, setNewName] = useState(user?.name ?? '');
  const [saved, setSaved] = useState(false);
  const [notifSettings, setNotifSettings] = useState({ chat: true, system: true, updates: true, sound: false });

  const handleAdminLogin = () => {
    if (unlockSecurity(adminPass)) {
      setIsAdmin(true);
      setAdminMsg('✅ Admin access granted!');
    } else {
      setAdminMsg('❌ Incorrect password.');
    }
    setAdminPass('');
    setTimeout(() => setAdminMsg(''), 3000);
  };

  const handleSaveName = () => {
    if (newName.trim()) {
      updateUser({ name: newName.trim() });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
  };

  const Toggle = ({ value, onChange }: { value: boolean; onChange: () => void }) => (
    <button
      onClick={onChange}
      className="relative w-12 h-6 rounded-full transition-all"
      style={{ background: value ? 'rgba(124,58,237,0.8)' : 'rgba(255,255,255,0.1)' }}
    >
      <div
        className="absolute top-1 w-4 h-4 rounded-full bg-white transition-all"
        style={{ left: value ? '28px' : '4px' }}
      />
    </button>
  );

  return (
    <div className="flex-1 flex overflow-hidden" style={{ background: 'var(--nexus-bg)' }}>
      {/* Sidebar */}
      <div
        className="w-56 flex-shrink-0 border-r overflow-y-auto p-3"
        style={{ background: 'rgba(0,0,0,0.3)', borderColor: 'rgba(255,255,255,0.05)' }}
      >
        <h2 className="text-gray-400 text-xs font-bold uppercase tracking-wider px-3 py-2">Settings</h2>
        {SECTIONS.map(s => (
          <button
            key={s.id}
            onClick={() => setSection(s.id)}
            className="w-full text-left flex items-center gap-3 px-3 py-2.5 rounded-xl mb-1 text-sm transition-all"
            style={{
              background: section === s.id ? 'rgba(124,58,237,0.2)' : 'transparent',
              color: section === s.id ? '#a78bfa' : '#6b7280',
            }}
          >
            <span>{s.emoji}</span>
            <span>{s.name}</span>
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        {/* Appearance */}
        {section === 'appearance' && (
          <div className="max-w-2xl space-y-8">
            <h2 className="text-2xl font-bold text-white">Appearance</h2>

            {/* Theme Mode */}
            <div>
              <h3 className="text-white font-semibold mb-4">Theme Mode</h3>
              <div className="grid grid-cols-2 gap-3">
                {['dark', 'light'].map(m => (
                  <button
                    key={m}
                    onClick={() => updateTheme({ mode: m as 'dark' | 'light' })}
                    className="p-4 rounded-xl flex items-center gap-3 transition-all"
                    style={{
                      background: theme.mode === m ? 'rgba(124,58,237,0.2)' : 'rgba(255,255,255,0.04)',
                      border: `2px solid ${theme.mode === m ? 'rgba(124,58,237,0.6)' : 'rgba(255,255,255,0.06)'}`,
                    }}
                  >
                    <span className="text-2xl">{m === 'dark' ? '🌙' : '☀️'}</span>
                    <span className="text-white font-medium capitalize">{m}</span>
                    {theme.mode === m && <span className="ml-auto text-purple-400">✓</span>}
                  </button>
                ))}
              </div>
            </div>

            {/* Accent Color */}
            <div>
              <h3 className="text-white font-semibold mb-4">Accent Color</h3>
              <div className="flex flex-wrap gap-3">
                {ACCENT_COLORS.map(color => (
                  <button
                    key={color.id}
                    onClick={() => updateTheme({ accentColor: color.hsl })}
                    title={color.name}
                    className="w-10 h-10 rounded-full transition-transform hover:scale-110 flex items-center justify-center"
                    style={{
                      background: color.hex,
                      border: theme.accentColor === color.hsl ? '3px solid white' : '3px solid transparent',
                      boxShadow: theme.accentColor === color.hsl ? `0 0 12px ${color.hex}` : 'none',
                    }}
                  >
                    {theme.accentColor === color.hsl && <span className="text-white text-xs">✓</span>}
                  </button>
                ))}
              </div>
            </div>

            {/* Font */}
            <div>
              <h3 className="text-white font-semibold mb-4">Font Family</h3>
              <div className="space-y-2">
                {FONT_OPTIONS.map(font => (
                  <button
                    key={font.id}
                    onClick={() => updateTheme({ font: font.family })}
                    className="w-full flex items-center justify-between p-3 rounded-xl transition-all"
                    style={{
                      background: theme.font === font.family ? 'rgba(124,58,237,0.2)' : 'rgba(255,255,255,0.04)',
                      border: `1px solid ${theme.font === font.family ? 'rgba(124,58,237,0.4)' : 'rgba(255,255,255,0.06)'}`,
                    }}
                  >
                    <span className="text-gray-200 text-sm" style={{ fontFamily: font.family }}>{font.name}</span>
                    <span className="text-gray-500 text-xs" style={{ fontFamily: font.family }}>The quick brown fox</span>
                    {theme.font === font.family && <span className="text-purple-400">✓</span>}
                  </button>
                ))}
              </div>
            </div>

            {/* Font Size */}
            <div>
              <h3 className="text-white font-semibold mb-2">Font Size: {theme.fontSize}px</h3>
              <input
                type="range" min={12} max={20} value={theme.fontSize}
                onChange={e => updateTheme({ fontSize: parseInt(e.target.value) })}
                className="w-full accent-purple-500"
              />
              <div className="flex justify-between text-gray-500 text-xs mt-1"><span>12px</span><span>20px</span></div>
            </div>

            {/* Cursor */}
            <div>
              <h3 className="text-white font-semibold mb-4">Cursor Style</h3>
              <div className="grid grid-cols-3 gap-3">
                {CURSOR_TYPES.slice(0, 6).map(c => (
                  <button
                    key={c.id}
                    onClick={() => updateTheme({ cursorType: c.id })}
                    className="p-3 rounded-xl flex flex-col items-center gap-2 transition-all"
                    style={{
                      background: theme.cursorType === c.id ? 'rgba(124,58,237,0.2)' : 'rgba(255,255,255,0.04)',
                      border: `1px solid ${theme.cursorType === c.id ? 'rgba(124,58,237,0.4)' : 'rgba(255,255,255,0.06)'}`,
                    }}
                  >
                    <span className="text-2xl">{c.emoji}</span>
                    <span className="text-xs text-gray-400">{c.name}</span>
                  </button>
                ))}
              </div>
              <div className="flex items-center justify-between mt-4 p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.04)' }}>
                <span className="text-gray-300 text-sm">Cursor Trail Effect</span>
                <Toggle value={theme.cursorTrail} onChange={() => updateTheme({ cursorTrail: !theme.cursorTrail })} />
              </div>
            </div>
          </div>
        )}

        {/* Privacy */}
        {section === 'privacy' && (
          <div className="max-w-2xl space-y-8">
            <h2 className="text-2xl font-bold text-white">Privacy & Security</h2>
            <div className="space-y-3">
              {[
                { key: 'devtools', label: 'Block DevTools Detection', desc: 'Detect and block developer tools access', value: true },
                { key: 'vsource', label: 'Block View Source', desc: 'Prevent Ctrl+U from showing source code', value: true },
                { key: 'cookies', label: 'Clear on Exit', desc: 'Clear session data when closing NexusOS', value: true },
                { key: 'offwords', label: 'Content Filter', desc: 'Flag offensive words in chat', value: true },
                { key: 'analytics', label: 'Anonymous Analytics', desc: 'Send anonymous usage data', value: false },
              ].map(item => (
                <div key={item.key} className="flex items-center justify-between p-4 rounded-xl" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <div>
                    <div className="text-white text-sm font-medium">{item.label}</div>
                    <div className="text-gray-500 text-xs mt-0.5">{item.desc}</div>
                  </div>
                  <Toggle value={item.value} onChange={() => {}} />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Notifications */}
        {section === 'notifications' && (
          <div className="max-w-2xl space-y-8">
            <h2 className="text-2xl font-bold text-white">Notifications</h2>
            <div className="space-y-3">
              {Object.entries(notifSettings).map(([key, val]) => (
                <div key={key} className="flex items-center justify-between p-4 rounded-xl" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <span className="text-white text-sm capitalize">{key} notifications</span>
                  <Toggle value={val} onChange={() => setNotifSettings(prev => ({ ...prev, [key]: !prev[key as keyof typeof prev] }))} />
                </div>
              ))}
            </div>
            <button onClick={clearNotifications} className="px-5 py-2.5 rounded-xl text-sm font-medium text-red-300" style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)' }}>
              Clear All Notifications
            </button>
          </div>
        )}

        {/* Account */}
        {section === 'account' && (
          <div className="max-w-2xl space-y-8">
            <h2 className="text-2xl font-bold text-white">Account</h2>
            <div className="nexus-card p-6">
              <h3 className="text-white font-semibold mb-4">Display Name</h3>
              <div className="flex gap-3">
                <input
                  value={newName}
                  onChange={e => setNewName(e.target.value)}
                  className="flex-1 px-4 py-3 rounded-xl text-gray-200 text-sm bg-transparent outline-none"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
                  placeholder="Enter your name"
                />
                <button
                  onClick={handleSaveName}
                  className="px-5 py-3 rounded-xl text-white font-medium text-sm"
                  style={{ background: 'rgba(124,58,237,0.4)', border: '1px solid rgba(124,58,237,0.5)' }}
                >
                  {saved ? '✓ Saved!' : 'Save'}
                </button>
              </div>
            </div>

            <div className="nexus-card p-6">
              <h3 className="text-white font-semibold mb-4 text-red-400">Danger Zone</h3>
              <button
                onClick={() => { clearAllState(); window.location.reload(); }}
                className="px-5 py-2.5 rounded-xl text-sm font-medium text-red-300 w-full text-center"
                style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)' }}
              >
                Reset NexusOS (Clear All Data)
              </button>
            </div>
          </div>
        )}

        {/* Admin */}
        {section === 'admin' && (
          <div className="max-w-2xl space-y-8">
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">👑 Admin Panel</h2>

            {!isAdmin ? (
              <div className="nexus-card p-6">
                <h3 className="text-white font-semibold mb-4">Admin Login</h3>
                <p className="text-gray-500 text-sm mb-4">Enter the admin password to access admin features.</p>
                <div className="flex gap-3">
                  <input
                    type="password"
                    value={adminPass}
                    onChange={e => setAdminPass(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleAdminLogin()}
                    placeholder="Admin password"
                    className="flex-1 px-4 py-3 rounded-xl text-gray-200 text-sm bg-transparent outline-none"
                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
                  />
                  <button onClick={handleAdminLogin} className="px-5 rounded-xl text-white font-medium text-sm" style={{ background: 'rgba(124,58,237,0.4)' }}>
                    Login
                  </button>
                </div>
                {adminMsg && <p className="mt-3 text-sm" style={{ color: adminMsg.includes('✅') ? '#10b981' : '#ef4444' }}>{adminMsg}</p>}
              </div>
            ) : (
              <div className="space-y-6">
                <div className="nexus-card p-6">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-green-400 font-bold">✅ Admin Mode Active</span>
                  </div>
                  <p className="text-gray-500 text-sm">You have full admin privileges.</p>
                  <button onClick={() => setIsAdmin(false)} className="mt-4 px-4 py-2 rounded-xl text-sm text-red-400" style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)' }}>
                    Revoke Admin Access
                  </button>
                </div>

                <div className="nexus-card p-6">
                  <h3 className="text-white font-semibold mb-4">Banned Users ({bannedUsers.length})</h3>
                  {bannedUsers.length === 0 ? (
                    <p className="text-gray-500 text-sm">No banned users.</p>
                  ) : (
                    <div className="space-y-2">
                      {bannedUsers.map(b => (
                        <div key={b.userId} className="flex items-center justify-between p-3 rounded-xl" style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.15)' }}>
                          <div>
                            <div className="text-white text-sm font-medium">{b.userId}</div>
                            <div className="text-gray-500 text-xs">Reason: {b.reason}</div>
                            <div className="text-gray-600 text-xs">{new Date(b.bannedAt).toLocaleString()}</div>
                          </div>
                          <button
                            onClick={() => unbanUser(b.userId)}
                            className="px-3 py-1.5 rounded-lg text-xs font-medium text-green-400"
                            style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)' }}
                          >
                            Unban
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="nexus-card p-6">
                  <h3 className="text-white font-semibold mb-4">System Actions</h3>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { label: 'Announce Message', color: '#7c3aed' },
                      { label: 'Clear All Chat', color: '#ef4444' },
                      { label: 'Export Logs', color: '#10b981' },
                      { label: 'System Reset', color: '#f59e0b' },
                    ].map(action => (
                      <button
                        key={action.label}
                        onClick={() => addNotification({ type: 'system', title: 'Admin Action', message: `${action.label} executed.` })}
                        className="p-3 rounded-xl text-sm font-medium text-white transition-all hover:scale-105"
                        style={{ background: `${action.color}22`, border: `1px solid ${action.color}44`, color: action.color }}
                      >
                        {action.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* About */}
        {section === 'about' && (
          <div className="max-w-2xl space-y-6">
            <h2 className="text-2xl font-bold text-white">About NexusOS</h2>
            <div className="nexus-card p-8 text-center">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl mb-6" style={{ background: 'linear-gradient(135deg, #7c3aed, #2563eb)', boxShadow: '0 0 40px rgba(124,58,237,0.4)' }}>
                <span className="text-white font-black text-3xl" style={{ fontFamily: 'Orbitron, sans-serif' }}>N</span>
              </div>
              <h3 className="text-2xl font-black text-white mb-2" style={{ fontFamily: 'Orbitron, sans-serif' }}>NexusOS</h3>
              <p className="text-gray-400 mb-6">Your operating system. Your rules.</p>
              <div className="grid grid-cols-2 gap-4 text-left">
                {[
                  { label: 'Version', value: '2.0.0' },
                  { label: 'Build', value: '2026.04.01' },
                  { label: 'Engine', value: 'React 18 + Vite 7' },
                  { label: 'License', value: 'NexusOS License' },
                  { label: 'Auth', value: 'Replit Auth (OIDC)' },
                  { label: 'Encryption', value: 'AES-256' },
                ].map(item => (
                  <div key={item.label} className="p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.04)' }}>
                    <div className="text-gray-500 text-xs">{item.label}</div>
                    <div className="text-white text-sm font-medium mt-0.5">{item.value}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="nexus-card p-6">
              <h3 className="text-white font-semibold mb-3">Features</h3>
              <div className="grid grid-cols-2 gap-2">
                {['Built-in Browser with Proxy', 'Discord-linked Chat', 'Multi-game Suite', 'Apps Launcher', 'AI Assistant + OSINT', 'Code Editor', 'Linux Terminal', 'VPN System', 'Security Module', 'Admin Mode', 'Custom Themes & Cursors', 'Replit Auth'].map(f => (
                  <div key={f} className="flex items-center gap-2 text-sm text-gray-300">
                    <span className="text-green-400">✓</span> {f}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
