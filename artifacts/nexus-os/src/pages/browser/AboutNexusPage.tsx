export function AboutNexusPage() {
  return (
    <div className="min-h-full p-8" style={{ background: 'linear-gradient(135deg, #0a0a1a, #0d0520)', color: '#e5e7eb' }}>
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <div
            className="inline-flex items-center justify-center w-20 h-20 rounded-2xl mb-6"
            style={{ background: 'linear-gradient(135deg, #7c3aed, #2563eb)', boxShadow: '0 0 40px rgba(124,58,237,0.5)' }}
          >
            <span className="text-white font-black text-3xl" style={{ fontFamily: 'Orbitron, sans-serif' }}>N</span>
          </div>
          <h1 className="text-4xl font-black text-white mb-2" style={{ fontFamily: 'Orbitron, sans-serif' }}>NexusOS</h1>
          <p className="text-gray-400">Version 2.0.0 — Your Operating System, Your Rules.</p>
        </div>

        {/* About */}
        <div className="space-y-6">
          <div className="p-6 rounded-2xl" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <h2 className="text-lg font-bold text-white mb-3">What is NexusOS?</h2>
            <p className="text-gray-400 leading-relaxed">
              NexusOS is a browser-based operating system built with React and Vite. It provides a Windows-like
              experience directly in your browser, complete with a built-in browser, Discord chat integration,
              games, apps launcher, AI assistant, code editor, and Linux terminal.
            </p>
          </div>

          <div className="p-6 rounded-2xl" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <h2 className="text-lg font-bold text-white mb-3">Technical Info</h2>
            <div className="space-y-2">
              {[
                ['URL Scheme', 'nexus://'],
                ['Rendering Engine', 'React 18 + Vite 7'],
                ['Auth', 'Replit Auth (OpenID Connect)'],
                ['Database', 'PostgreSQL (Drizzle ORM)'],
                ['VPN', 'WireGuard Protocol (simulated)'],
                ['Encryption', 'AES-256-GCM'],
                ['DNS', 'Cloudflare 1.1.1.1'],
              ].map(([key, val]) => (
                <div key={key} className="flex items-center justify-between py-2 border-b" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
                  <span className="text-gray-500 text-sm">{key}</span>
                  <span className="text-gray-200 text-sm font-mono">{val}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="p-6 rounded-2xl" style={{ background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(124,58,237,0.2)' }}>
            <h2 className="text-lg font-bold text-white mb-3">nexus:// URL Scheme</h2>
            <p className="text-gray-400 text-sm mb-3">NexusOS uses its own URL scheme for internal pages:</p>
            <div className="space-y-1 font-mono text-sm">
              {['nexus://newtab', 'nexus://about', 'nexus://home', 'nexus://announcements', 'nexus://updates', 'nexus://error'].map(url => (
                <div key={url} className="text-purple-400">{url}</div>
              ))}
            </div>
          </div>

          <div className="text-center text-gray-600 text-xs py-4">
            NexusOS © 2026 — All rights reserved. Powered by Replit.
          </div>
        </div>
      </div>
    </div>
  );
}
