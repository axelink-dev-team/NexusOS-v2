import { useState, useRef, useEffect } from 'react';
import { generateId } from '@/lib/nexus-store';

interface Msg {
  id: string;
  role: 'user' | 'bot';
  content: string;
}

const QUICK_RESPONSES = [
  "Hi there! I'm the NexusOS assistant. How can I help you today?",
  "I can help you navigate NexusOS, explain features, or answer questions about the system.",
  "Great question! NexusOS has a built-in browser, VPN, chat system, games, AI tools, and more.",
  "You can access any feature from the sidebar on the left side of your screen.",
  "The admin password is required to unlock elevated privileges in NexusOS.",
  "Want to know more about the built-in browser? Just click the Browser tab in the sidebar!",
  "NexusOS includes an OSINT bot, code generator, and AI chatbot — all in the AI tab!",
  "I'm here if you need help with anything in NexusOS! 😊",
];

export default function FloatingChatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([
    { id: '1', role: 'bot', content: "👋 Hi! I'm Nexus Assistant. How can I help you?" }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [hasUnread, setHasUnread] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (!open) {
      const timer = setTimeout(() => setHasUnread(true), 5000);
      return () => clearTimeout(timer);
    } else {
      setHasUnread(false);
    }
  }, [open]);

  const send = () => {
    if (!input.trim() || isTyping) return;
    const userMsg: Msg = { id: generateId(), role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    setTimeout(() => {
      const resp = QUICK_RESPONSES[Math.floor(Math.random() * QUICK_RESPONSES.length)];
      setMessages(prev => [...prev, { id: generateId(), role: 'bot', content: resp }]);
      setIsTyping(false);
    }, 700 + Math.random() * 1000);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
      {/* Chat window */}
      {open && (
        <div
          className="w-80 h-96 rounded-2xl flex flex-col overflow-hidden"
          style={{
            background: 'rgba(10,10,26,0.97)',
            border: '1px solid rgba(124,58,237,0.3)',
            boxShadow: '0 20px 60px rgba(0,0,0,0.6), 0 0 0 1px rgba(124,58,237,0.1)',
            backdropFilter: 'blur(20px)',
            animation: 'nexus-slide-up 0.2s ease',
          }}
        >
          {/* Header */}
          <div className="flex items-center gap-3 px-4 py-3 border-b flex-shrink-0" style={{ borderColor: 'rgba(124,58,237,0.2)', background: 'rgba(124,58,237,0.1)' }}>
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-sm"
              style={{ background: 'linear-gradient(135deg,#7c3aed,#2563eb)' }}
            >
              🤖
            </div>
            <div>
              <div className="text-white text-sm font-semibold">Nexus Assistant</div>
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-green-400" style={{ boxShadow: '0 0 4px #10b981' }} />
                <span className="text-gray-500 text-xs">Online</span>
              </div>
            </div>
            <button onClick={() => setOpen(false)} className="ml-auto text-gray-500 hover:text-gray-300 transition-colors text-lg">✕</button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2 custom-scrollbar">
            {messages.map(msg => (
              <div key={msg.id} className={`flex gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                {msg.role === 'bot' && (
                  <div className="w-6 h-6 rounded-full flex-shrink-0 flex items-center justify-center text-xs" style={{ background: 'linear-gradient(135deg,#7c3aed,#2563eb)' }}>🤖</div>
                )}
                <div
                  className="max-w-[200px] rounded-xl px-3 py-2 text-xs leading-relaxed"
                  style={{
                    background: msg.role === 'bot' ? 'rgba(124,58,237,0.15)' : 'rgba(255,255,255,0.08)',
                    border: `1px solid ${msg.role === 'bot' ? 'rgba(124,58,237,0.2)' : 'rgba(255,255,255,0.1)'}`,
                    color: '#e5e7eb',
                    borderRadius: msg.role === 'user' ? '12px 12px 4px 12px' : '12px 12px 12px 4px',
                  }}
                >
                  {msg.content}
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex gap-2">
                <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs" style={{ background: 'linear-gradient(135deg,#7c3aed,#2563eb)' }}>🤖</div>
                <div className="rounded-xl px-3 py-2 flex gap-1 items-center" style={{ background: 'rgba(124,58,237,0.15)', border: '1px solid rgba(124,58,237,0.2)' }}>
                  {[0, 1, 2].map(i => <div key={i} className="w-1.5 h-1.5 rounded-full bg-purple-400" style={{ animation: `nexus-pulse 1.2s ${i * 0.2}s ease-in-out infinite` }} />)}
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="flex gap-2 p-3 border-t flex-shrink-0" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && send()}
              placeholder="Ask something..."
              className="flex-1 px-3 py-2 rounded-lg text-xs text-gray-200 bg-transparent outline-none"
              style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
            />
            <button
              onClick={send}
              disabled={!input.trim() || isTyping}
              className="px-3 py-2 rounded-lg text-xs text-white font-medium disabled:opacity-40 transition-opacity"
              style={{ background: 'linear-gradient(135deg,#7c3aed,#2563eb)' }}
            >
              ↑
            </button>
          </div>
        </div>
      )}

      {/* Toggle button */}
      <button
        onClick={() => setOpen(!open)}
        className="relative w-14 h-14 rounded-full text-2xl transition-all hover:scale-110 active:scale-95 flex items-center justify-center"
        style={{
          background: open ? 'rgba(124,58,237,0.8)' : 'linear-gradient(135deg, #7c3aed, #2563eb)',
          boxShadow: '0 8px 32px rgba(124,58,237,0.5)',
          animation: 'nexus-float 3s ease-in-out infinite',
        }}
      >
        {open ? '✕' : '🤖'}
        {!open && hasUnread && (
          <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 flex items-center justify-center text-xs text-white font-bold" style={{ fontSize: '10px' }}>!</div>
        )}
      </button>
    </div>
  );
}
