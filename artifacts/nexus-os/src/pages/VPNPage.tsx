import { useState, useEffect } from 'react';
import { useNexus } from '@/lib/nexus-context';
import { VPN_LOCATIONS } from '@/lib/nexus-store';

const VPN_FLAGS: Record<string, string> = {
  'New York, US': '🇺🇸',
  'London, UK': '🇬🇧',
  'Tokyo, JP': '🇯🇵',
  'Paris, FR': '🇫🇷',
  'Sydney, AU': '🇦🇺',
  'Toronto, CA': '🇨🇦',
  'Frankfurt, DE': '🇩🇪',
  'Singapore, SG': '🇸🇬',
};

const VPN_PINGS: Record<string, number> = {
  'New York, US': 12,
  'London, UK': 87,
  'Tokyo, JP': 156,
  'Paris, FR': 92,
  'Sydney, AU': 201,
  'Toronto, CA': 34,
  'Frankfurt, DE': 78,
  'Singapore, SG': 189,
};

export default function VPNPage() {
  const { vpn, toggleVPN, setVPNLocation } = useNexus();
  const [traffic, setTraffic] = useState({ down: 0, up: 0 });
  const [logs, setLogs] = useState<string[]>([]);
  const [selectedLocation, setSelectedLocation] = useState(vpn.location);

  useEffect(() => {
    if (!vpn.enabled) return;
    const iv = setInterval(() => {
      setTraffic(prev => ({
        down: prev.down + Math.random() * 50 + 10,
        up: prev.up + Math.random() * 20 + 5,
      }));
    }, 1000);
    return () => clearInterval(iv);
  }, [vpn.enabled]);

  useEffect(() => {
    if (vpn.enabled) {
      setLogs(prev => [
        `[${new Date().toLocaleTimeString()}] Connected to ${vpn.location}`,
        `[${new Date().toLocaleTimeString()}] IP masked — traffic encrypted`,
        `[${new Date().toLocaleTimeString()}] AES-256 tunnel established`,
        ...prev,
      ].slice(0, 20));
    } else if (!vpn.connecting) {
      setLogs(prev => [`[${new Date().toLocaleTimeString()}] VPN disconnected`, ...prev].slice(0, 20));
    }
  }, [vpn.enabled, vpn.connecting]);

  const handleConnect = () => {
    setVPNLocation(selectedLocation);
    toggleVPN();
  };

  const formatBytes = (b: number) => {
    if (b < 1024) return b.toFixed(0) + ' B';
    if (b < 1048576) return (b / 1024).toFixed(1) + ' KB';
    return (b / 1048576).toFixed(2) + ' MB';
  };

  return (
    <div className="flex-1 overflow-y-auto p-6" style={{ background: 'var(--nexus-bg)' }}>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-black text-white mb-2" style={{ fontFamily: 'Orbitron, sans-serif' }}>
            NexusVPN
          </h1>
          <p className="text-gray-400">Encrypted tunnel. Anonymous browsing. Maximum privacy.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* VPN Toggle Card */}
          <div className="nexus-card p-6">
            <div className="flex flex-col items-center gap-6">
              {/* Big VPN Toggle */}
              <button
                onClick={handleConnect}
                disabled={vpn.connecting}
                className="relative w-40 h-40 rounded-full transition-all duration-500 flex flex-col items-center justify-center gap-2 group"
                style={{
                  background: vpn.enabled
                    ? 'radial-gradient(circle, rgba(16,185,129,0.3) 0%, rgba(16,185,129,0.1) 100%)'
                    : 'radial-gradient(circle, rgba(124,58,237,0.3) 0%, rgba(124,58,237,0.1) 100%)',
                  border: `3px solid ${vpn.enabled ? '#10b981' : 'rgba(124,58,237,0.5)'}`,
                  boxShadow: vpn.enabled
                    ? '0 0 40px rgba(16,185,129,0.4), 0 0 80px rgba(16,185,129,0.15)'
                    : '0 0 40px rgba(124,58,237,0.3)',
                  animation: vpn.connecting ? 'nexus-pulse 1s ease-in-out infinite' : 'none',
                }}
              >
                <svg className="w-16 h-16" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z"
                    stroke={vpn.enabled ? '#10b981' : '#7c3aed'}
                    strokeWidth="2"
                    fill={vpn.enabled ? 'rgba(16,185,129,0.2)' : 'rgba(124,58,237,0.2)'}
                  />
                  {vpn.enabled && (
                    <path d="M9 12l2 2 4-4" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                  )}
                </svg>
                <span
                  className="text-sm font-bold"
                  style={{ color: vpn.enabled ? '#10b981' : '#a78bfa' }}
                >
                  {vpn.connecting ? 'Connecting...' : vpn.enabled ? 'CONNECTED' : 'CLICK TO CONNECT'}
                </span>
              </button>

              {/* Status */}
              <div className="text-center">
                <div className="flex items-center gap-2 justify-center mb-1">
                  <div
                    className="w-2.5 h-2.5 rounded-full"
                    style={{
                      background: vpn.enabled ? '#10b981' : '#6b7280',
                      boxShadow: vpn.enabled ? '0 0 8px #10b981' : 'none',
                      animation: vpn.connecting ? 'nexus-pulse 1s ease-in-out infinite' : 'none',
                    }}
                  />
                  <span className="font-semibold" style={{ color: vpn.enabled ? '#10b981' : '#9ca3af' }}>
                    {vpn.connecting ? 'Establishing tunnel...' : vpn.enabled ? 'Protected' : 'Unprotected'}
                  </span>
                </div>
                {vpn.enabled && (
                  <p className="text-gray-400 text-sm">
                    {VPN_FLAGS[vpn.location]} {vpn.location}
                    <span className="ml-2 text-green-400">~{VPN_PINGS[vpn.location] ?? 50}ms</span>
                  </p>
                )}
              </div>

              {/* Traffic stats */}
              {vpn.enabled && (
                <div className="w-full grid grid-cols-2 gap-3">
                  <div
                    className="rounded-xl p-3 text-center"
                    style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)' }}
                  >
                    <div className="text-green-400 text-xs mb-1">↓ Download</div>
                    <div className="text-white font-bold text-sm">{formatBytes(traffic.down)}</div>
                  </div>
                  <div
                    className="rounded-xl p-3 text-center"
                    style={{ background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.2)' }}
                  >
                    <div className="text-blue-400 text-xs mb-1">↑ Upload</div>
                    <div className="text-white font-bold text-sm">{formatBytes(traffic.up)}</div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Location Selector */}
          <div className="nexus-card p-6">
            <h3 className="text-white font-bold mb-4">Server Locations</h3>
            <div className="space-y-2 max-h-80 overflow-y-auto custom-scrollbar">
              {VPN_LOCATIONS.map(loc => {
                const isSelected = selectedLocation === loc;
                const isActive = vpn.enabled && vpn.location === loc;
                return (
                  <button
                    key={loc}
                    onClick={() => setSelectedLocation(loc)}
                    className="w-full flex items-center justify-between p-3 rounded-xl transition-all text-left"
                    style={{
                      background: isSelected
                        ? 'rgba(124,58,237,0.2)'
                        : 'rgba(255,255,255,0.03)',
                      border: `1px solid ${isSelected ? 'rgba(124,58,237,0.5)' : 'rgba(255,255,255,0.05)'}`,
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{VPN_FLAGS[loc]}</span>
                      <div>
                        <div className="text-white text-sm font-medium">{loc}</div>
                        <div className="text-gray-500 text-xs">{VPN_PINGS[loc]}ms latency</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {isActive && (
                        <div className="w-2 h-2 rounded-full bg-green-400" style={{ boxShadow: '0 0 6px #10b981' }} />
                      )}
                      {isSelected && (
                        <div className="w-5 h-5 rounded-full flex items-center justify-center" style={{ background: 'rgba(124,58,237,0.5)' }}>
                          <div className="w-2 h-2 rounded-full bg-purple-400" />
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Activity Log */}
          <div className="nexus-card p-6 lg:col-span-2">
            <h3 className="text-white font-bold mb-4">Activity Log</h3>
            <div
              className="font-mono text-xs space-y-1 max-h-40 overflow-y-auto custom-scrollbar"
              style={{ color: '#6b7280' }}
            >
              {logs.length === 0 ? (
                <p className="text-gray-600">No recent activity...</p>
              ) : (
                logs.map((log, i) => (
                  <p key={i} style={{ color: log.includes('Connected') || log.includes('encrypted') || log.includes('established') ? '#10b981' : log.includes('disconnected') ? '#ef4444' : '#6b7280' }}>
                    {log}
                  </p>
                ))
              )}
            </div>
          </div>

          {/* Features */}
          <div className="nexus-card p-6 lg:col-span-2">
            <h3 className="text-white font-bold mb-4">Protection Features</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { icon: '🔒', name: 'AES-256 Encryption', status: true },
                { icon: '🚫', name: 'No Logs Policy', status: true },
                { icon: '💀', name: 'Kill Switch', status: vpn.enabled },
                { icon: '🌐', name: 'DNS Leak Protection', status: vpn.enabled },
                { icon: '🛡️', name: 'WebRTC Block', status: true },
                { icon: '👁️', name: 'Tracker Block', status: true },
                { icon: '📡', name: 'Split Tunneling', status: false },
                { icon: '⚡', name: 'Protocol: WireGuard', status: true },
              ].map(feat => (
                <div
                  key={feat.name}
                  className="rounded-xl p-3 text-center"
                  style={{
                    background: feat.status ? 'rgba(16,185,129,0.08)' : 'rgba(255,255,255,0.03)',
                    border: `1px solid ${feat.status ? 'rgba(16,185,129,0.2)' : 'rgba(255,255,255,0.05)'}`,
                  }}
                >
                  <div className="text-xl mb-1">{feat.icon}</div>
                  <div className="text-xs font-medium" style={{ color: feat.status ? '#10b981' : '#4b5563' }}>
                    {feat.name}
                  </div>
                  <div className="text-xs mt-1" style={{ color: feat.status ? '#6ee7b7' : '#374151' }}>
                    {feat.status ? 'Active' : 'Inactive'}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
