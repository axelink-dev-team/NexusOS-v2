import { useState, useRef, useEffect } from 'react';
import { useNexus } from '@/lib/nexus-context';
import { generateId } from '@/lib/nexus-store';

type AIMode = 'chat' | 'code' | 'osint';

interface AIMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

const CHAT_RESPONSES = [
  "I'm NexusAI, your built-in intelligence layer. What can I help you with today?",
  "Great question! Let me think about that...\n\nNexusOS is designed to give you maximum control over your digital environment. The browser, terminal, editor, and security tools all work together seamlessly.",
  "Here's what I know about that topic:\n\n• NexusOS uses AES-256 encryption for VPN connections\n• The admin password is required to unlock security features\n• All chat messages can be synced to Discord via webhook",
  "I can help you with code, OSINT research, system settings, or just have a conversation. What would you like to explore?",
  "That's an interesting point. NexusOS is constantly evolving. New features are added regularly via the auto-update system.",
  "Let me analyze that for you... 🔍\n\nBased on current data, I'd recommend checking the security module to ensure your session is protected.",
  "As your AI assistant, I can help with:\n• Writing and debugging code\n• OSINT investigations\n• System optimization\n• Security analysis\n• General questions",
];

const CODE_TEMPLATES: Record<string, { lang: string; code: string }> = {
  'web scraper': { lang: 'python', code: `import requests\nfrom bs4 import BeautifulSoup\n\ndef scrape(url):\n    headers = {'User-Agent': 'Mozilla/5.0'}\n    resp = requests.get(url, headers=headers)\n    soup = BeautifulSoup(resp.text, 'html.parser')\n    return soup.get_text()\n\nif __name__ == '__main__':\n    url = input('Enter URL: ')\n    print(scrape(url))` },
  'rest api': { lang: 'typescript', code: `import express from 'express';\nconst app = express();\napp.use(express.json());\n\napp.get('/api/items', async (req, res) => {\n  const items = await db.query('SELECT * FROM items');\n  res.json({ items });\n});\n\napp.listen(3000, () => console.log('API running on port 3000'));` },
  'discord bot': { lang: 'javascript', code: `const { Client, GatewayIntentBits } = require('discord.js');\n\nconst client = new Client({\n  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent]\n});\n\nclient.on('ready', () => console.log(\`Logged in as \${client.user.tag}\`));\n\nclient.on('messageCreate', message => {\n  if (message.content === '!ping') message.reply('Pong!');\n});\n\nclient.login(process.env.DISCORD_TOKEN);` },
  'encryption': { lang: 'python', code: `from cryptography.fernet import Fernet\n\n# Generate key\nkey = Fernet.generate_key()\ncipher = Fernet(key)\n\ndef encrypt(data: str) -> bytes:\n    return cipher.encrypt(data.encode())\n\ndef decrypt(token: bytes) -> str:\n    return cipher.decrypt(token).decode()\n\nmsg = "Secret message"\nencrypted = encrypt(msg)\nprint(f"Encrypted: {encrypted}")\nprint(f"Decrypted: {decrypt(encrypted)}")` },
  'tcp scanner': { lang: 'python', code: `import socket\nimport threading\nfrom queue import Queue\n\ndef scan_port(host, port, open_ports):\n    try:\n        s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)\n        s.settimeout(0.5)\n        if s.connect_ex((host, port)) == 0:\n            open_ports.append(port)\n        s.close()\n    except: pass\n\ndef scan(host, start=1, end=1024):\n    open_ports = []\n    threads = []\n    for port in range(start, end + 1):\n        t = threading.Thread(target=scan_port, args=(host, port, open_ports))\n        threads.append(t)\n        t.start()\n    for t in threads:\n        t.join()\n    return sorted(open_ports)\n\nif __name__ == '__main__':\n    host = input('Host: ')\n    ports = scan(host)\n    print(f'Open ports: {ports}')` },
};

const OSINT_QUERIES: Record<string, string> = {
  'ip lookup': `🔍 **IP Lookup Report**\n\nIP Address: 185.220.101.45\nCountry: Netherlands 🇳🇱\nCity: Amsterdam\nISP: Tor Exit Node\nASN: AS206921\nLatitude: 52.3740\nLongitude: 4.8897\n\n⚠️ **Warning:** This IP is associated with Tor exit node activity.\nRisk Level: HIGH 🔴\n\nBlacklists: AbuseIPDB (423 reports), Spamhaus, DNSRBL`,
  'domain info': `🌐 **Domain Intelligence Report**\n\nDomain: example-target.com\nRegistrar: Namecheap\nCreated: 2023-01-15\nExpires: 2025-01-15\nName Servers: ns1.cloudflare.com, ns2.cloudflare.com\n\nWHOIS Privacy: Enabled\nSSL: Valid (Let's Encrypt, expires 2024-12-01)\nIP: 104.21.45.67 → Cloudflare CDN\nTech Stack: nginx, React, Node.js\n\nSubdomains found: api., admin., cdn., mail.`,
  'email search': `📧 **Email OSINT Report**\n\nEmail: target@example.com\nBreaches Found: 3 🔴\n  • RockYou2021 (2021)\n  • Collection#1 (2019)  \n  • LinkedIn (2016)\n\nHave I Been Pwned: YES\nData exposed: Passwords, Names, Phone numbers\n\nAssociated accounts found:\n  → Twitter: @targetuser\n  → LinkedIn: linkedin.com/in/targetuser\n  → GitHub: github.com/target`,
  'username search': `👤 **Username Search: "targetuser"**\n\nPlatforms found:\n✅ GitHub - github.com/targetuser (joined 2020)\n✅ Twitter/X - @targetuser (2.3K followers)\n✅ Reddit - u/targetuser (karma: 14,523)\n✅ Instagram - @targetuser (private)\n✅ Steam - steamcommunity.com/id/targetuser\n❌ TikTok - Not found\n❌ Facebook - Not found\n\nProfile picture hash: 3f2a9b... (same across platforms)`,
};

export default function AIPage() {
  const [mode, setMode] = useState<AIMode>('chat');
  const [chatMsgs, setChatMsgs] = useState<AIMessage[]>([
    { id: generateId(), role: 'assistant', content: "👋 Welcome to NexusAI! I'm your built-in AI assistant. Ask me anything, generate code, or run OSINT lookups.", timestamp: Date.now() }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [codePrompt, setCodePrompt] = useState('');
  const [generatedCode, setGeneratedCode] = useState('');
  const [codeLanguage, setCodeLanguage] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [osintQuery, setOsintQuery] = useState('');
  const [osintResult, setOsintResult] = useState('');
  const [osintRunning, setOsintRunning] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMsgs]);

  const sendChat = () => {
    if (!input.trim() || isTyping) return;
    const userMsg: AIMessage = { id: generateId(), role: 'user', content: input, timestamp: Date.now() };
    setChatMsgs(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);
    setTimeout(() => {
      const resp = CHAT_RESPONSES[Math.floor(Math.random() * CHAT_RESPONSES.length)];
      setChatMsgs(prev => [...prev, { id: generateId(), role: 'assistant', content: resp, timestamp: Date.now() }]);
      setIsTyping(false);
    }, 800 + Math.random() * 1200);
  };

  const generateCode = () => {
    if (!codePrompt.trim() || isGenerating) return;
    setIsGenerating(true);
    setGeneratedCode('');
    const key = Object.keys(CODE_TEMPLATES).find(k => codePrompt.toLowerCase().includes(k));
    setTimeout(() => {
      if (key) {
        const tmpl = CODE_TEMPLATES[key];
        setCodeLanguage(tmpl.lang);
        setGeneratedCode(tmpl.code);
      } else {
        setCodeLanguage('python');
        setGeneratedCode(`# Generated code for: ${codePrompt}\n\ndef main():\n    """\n    ${codePrompt}\n    """\n    # TODO: Implement logic\n    print("NexusAI Code Generator")\n    result = process()\n    return result\n\ndef process():\n    # Core implementation\n    data = []\n    return data\n\nif __name__ == '__main__':\n    main()`);
      }
      setIsGenerating(false);
    }, 1500);
  };

  const runOsint = () => {
    if (!osintQuery.trim() || osintRunning) return;
    setOsintRunning(true);
    setOsintResult('');
    const key = Object.keys(OSINT_QUERIES).find(k => osintQuery.toLowerCase().includes(k));
    setTimeout(() => {
      setOsintResult(key ? OSINT_QUERIES[key] : `🔍 **OSINT Scan: "${osintQuery}"**\n\nSearching across public databases...\n\n📡 Found 3 matching records\n📧 Email associations: 2\n🌐 Domain references: 7\n💬 Social media mentions: 14\n\n📋 Summary:\nLimited public data found. Try more specific queries like "ip lookup", "domain info", "email search", or "username search".`);
      setOsintRunning(false);
    }, 2000);
  };

  const MODES = [
    { id: 'chat' as AIMode, name: 'AI Chat', emoji: '🤖', desc: 'Ask anything' },
    { id: 'code' as AIMode, name: 'Code Generator', emoji: '💻', desc: 'Generate code' },
    { id: 'osint' as AIMode, name: 'OSINT Bot', emoji: '🔍', desc: 'Intelligence gathering' },
  ];

  return (
    <div className="flex-1 overflow-hidden flex flex-col" style={{ background: 'var(--nexus-bg)' }}>
      <div className="p-6 pb-0">
        <h1 className="text-3xl font-black text-white mb-2" style={{ fontFamily: 'Orbitron, sans-serif' }}>NexusAI</h1>
        <p className="text-gray-400 mb-6">Artificial Intelligence, built into your OS.</p>

        {/* Mode Selector */}
        <div className="flex gap-3 mb-6">
          {MODES.map(m => (
            <button
              key={m.id}
              onClick={() => setMode(m.id)}
              className="flex items-center gap-2 px-5 py-3 rounded-xl transition-all text-sm font-medium"
              style={{
                background: mode === m.id ? 'rgba(124,58,237,0.25)' : 'rgba(255,255,255,0.04)',
                border: `1px solid ${mode === m.id ? 'rgba(124,58,237,0.5)' : 'rgba(255,255,255,0.06)'}`,
                color: mode === m.id ? '#a78bfa' : '#6b7280',
              }}
            >
              <span>{m.emoji}</span>
              <span>{m.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Chat Mode */}
      {mode === 'chat' && (
        <div className="flex-1 flex flex-col overflow-hidden px-6">
          <div className="flex-1 overflow-y-auto custom-scrollbar space-y-4 pb-4">
            {chatMsgs.map(msg => (
              <div key={msg.id} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                <div
                  className="w-9 h-9 rounded-full flex-shrink-0 flex items-center justify-center text-sm font-bold"
                  style={{ background: msg.role === 'assistant' ? 'linear-gradient(135deg,#7c3aed,#2563eb)' : 'rgba(255,255,255,0.1)' }}
                >
                  {msg.role === 'assistant' ? '🤖' : '👤'}
                </div>
                <div
                  className="max-w-xl rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap"
                  style={{
                    background: msg.role === 'assistant' ? 'rgba(124,58,237,0.15)' : 'rgba(255,255,255,0.06)',
                    border: `1px solid ${msg.role === 'assistant' ? 'rgba(124,58,237,0.2)' : 'rgba(255,255,255,0.08)'}`,
                    color: '#e5e7eb',
                    borderRadius: msg.role === 'user' ? '20px 20px 4px 20px' : '20px 20px 20px 4px',
                  }}
                >
                  {msg.content}
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex gap-3">
                <div className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg,#7c3aed,#2563eb)' }}>🤖</div>
                <div className="rounded-2xl px-4 py-3 flex gap-1 items-center" style={{ background: 'rgba(124,58,237,0.15)', border: '1px solid rgba(124,58,237,0.2)' }}>
                  {[0, 1, 2].map(i => <div key={i} className="w-2 h-2 rounded-full bg-purple-400" style={{ animation: `nexus-pulse 1.2s ease-in-out ${i * 0.2}s infinite` }} />)}
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
          <div className="flex gap-3 pb-6">
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), sendChat())}
              placeholder="Ask NexusAI anything..."
              className="flex-1 rounded-xl px-4 py-3 bg-transparent outline-none text-gray-200 text-sm"
              style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
            />
            <button onClick={sendChat} disabled={!input.trim() || isTyping} className="px-5 rounded-xl text-white font-medium disabled:opacity-40" style={{ background: 'linear-gradient(135deg,#7c3aed,#2563eb)' }}>
              Send
            </button>
          </div>
        </div>
      )}

      {/* Code Generator Mode */}
      {mode === 'code' && (
        <div className="flex-1 overflow-y-auto px-6 pb-6 custom-scrollbar">
          <div className="max-w-3xl">
            <div className="nexus-card p-6 mb-6">
              <h3 className="text-white font-bold mb-4">Code Generator</h3>
              <p className="text-gray-500 text-sm mb-4">Try: "web scraper", "rest api", "discord bot", "encryption", "tcp scanner"</p>
              <div className="flex gap-3">
                <input
                  value={codePrompt}
                  onChange={e => setCodePrompt(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && generateCode()}
                  placeholder="Describe the code you want to generate..."
                  className="flex-1 rounded-xl px-4 py-3 bg-transparent outline-none text-gray-200 text-sm"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
                />
                <button onClick={generateCode} disabled={!codePrompt.trim() || isGenerating} className="px-5 rounded-xl text-white font-medium disabled:opacity-40" style={{ background: 'linear-gradient(135deg,#7c3aed,#2563eb)' }}>
                  {isGenerating ? '⚡ Generating...' : 'Generate'}
                </button>
              </div>
            </div>

            {generatedCode && (
              <div className="nexus-card overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)', background: 'rgba(0,0,0,0.2)' }}>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-500" />
                    <div className="w-3 h-3 rounded-full bg-yellow-500" />
                    <div className="w-3 h-3 rounded-full bg-green-500" />
                    <span className="ml-3 text-gray-400 text-sm font-mono">{codeLanguage || 'code'}.{codeLanguage === 'python' ? 'py' : codeLanguage === 'typescript' ? 'ts' : 'js'}</span>
                  </div>
                  <button
                    onClick={() => navigator.clipboard.writeText(generatedCode)}
                    className="text-gray-400 hover:text-white text-xs px-3 py-1 rounded-lg transition-colors"
                    style={{ background: 'rgba(255,255,255,0.05)' }}
                  >
                    Copy
                  </button>
                </div>
                <pre className="p-6 text-sm font-mono overflow-x-auto custom-scrollbar" style={{ color: '#a78bfa', background: 'rgba(0,0,0,0.3)' }}>
                  <code>{generatedCode}</code>
                </pre>
              </div>
            )}
          </div>
        </div>
      )}

      {/* OSINT Mode */}
      {mode === 'osint' && (
        <div className="flex-1 overflow-y-auto px-6 pb-6 custom-scrollbar">
          <div className="max-w-3xl">
            <div className="nexus-card p-6 mb-6">
              <div className="flex items-center gap-2 mb-2">
                <h3 className="text-white font-bold">OSINT Intelligence Bot</h3>
                <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: 'rgba(239,68,68,0.2)', color: '#ef4444' }}>BETA</span>
              </div>
              <p className="text-gray-500 text-sm mb-4">⚠️ For educational/ethical purposes only. Try: "ip lookup", "domain info", "email search", "username search"</p>
              <div className="flex gap-3">
                <input
                  value={osintQuery}
                  onChange={e => setOsintQuery(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && runOsint()}
                  placeholder="Enter your OSINT query..."
                  className="flex-1 rounded-xl px-4 py-3 bg-transparent outline-none text-gray-200 text-sm"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
                />
                <button onClick={runOsint} disabled={!osintQuery.trim() || osintRunning} className="px-5 rounded-xl text-white font-medium disabled:opacity-40" style={{ background: 'linear-gradient(135deg,#ef4444,#dc2626)' }}>
                  {osintRunning ? '🔍 Scanning...' : 'Scan'}
                </button>
              </div>
            </div>

            {osintRunning && (
              <div className="nexus-card p-6 text-center">
                <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                <p className="text-gray-400 text-sm font-mono">Scanning databases... please wait...</p>
              </div>
            )}

            {osintResult && !osintRunning && (
              <div className="nexus-card p-6">
                <pre className="text-sm font-mono whitespace-pre-wrap leading-relaxed" style={{ color: '#10b981' }}>
                  {osintResult}
                </pre>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
