import { useState, useRef, useEffect } from 'react';
import { useNexus } from '@/lib/nexus-context';
import { generateId, isOffensive } from '@/lib/nexus-store';
import type { ChatMessage } from '@/lib/nexus-store';

const CHANNELS = [
  { id: 'general', name: '# general', emoji: '💬' },
  { id: 'announcements', name: '📢 announcements', emoji: '📢' },
  { id: 'off-topic', name: '# off-topic', emoji: '🎲' },
  { id: 'memes', name: '# memes', emoji: '😂' },
  { id: 'gaming', name: '🎮 gaming', emoji: '🎮' },
  { id: 'music', name: '🎵 music', emoji: '🎵' },
  { id: 'admin', name: '🔒 admin', emoji: '🔒' },
];

const SYSTEM_BOTS = ['NexusBot', 'Moderator', 'System'];

const BOT_RESPONSES: string[] = [
  'Hey there! Welcome to NexusOS! 🚀',
  'This chat is powered by NexusOS with Discord integration!',
  'Type /help to see available commands.',
  'Remember to follow the community guidelines!',
  'NexusOS v2.0 is live! Check the announcements channel.',
  'Don\'t forget to check out the new AI features!',
  'The VPN is always watching... just kidding 😄',
  'Gaming channel is getting spicy today!',
  'Pro tip: You can use /ban [user] to ban someone (admin only)',
];

const EMOJIS = ['😀', '😂', '🔥', '💯', '👍', '❤️', '🚀', '⭐', '💎', '🎮', '🌟', '😎', '🤔', '👀', '💀', '🗿'];

export default function ChatPage() {
  const { user, messages, addMessage, deleteMessage, markChatRead, isAdmin, banUser, isBanned, addNotification } = useNexus();
  const [channel, setChannel] = useState('general');
  const [input, setInput] = useState('');
  const [showEmoji, setShowEmoji] = useState(false);
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const channelMessages = messages.filter(m => m.channel === channel);

  useEffect(() => {
    markChatRead();
    scrollToBottom();
  }, [channel, messages.length]);

  useEffect(() => {
    // Add welcome message on first load
    if (messages.length === 0) {
      addMessage({
        authorId: 'system',
        authorName: 'NexusBot',
        content: '👋 Welcome to NexusOS Chat! Your messages are synced with Discord. Say hello!',
        channel: 'general',
        type: 'system',
      });
    }
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSend = () => {
    if (!input.trim() || !user) return;

    // Handle commands
    if (input.startsWith('/')) {
      const [cmd, ...args] = input.slice(1).split(' ');
      handleCommand(cmd.toLowerCase(), args);
      setInput('');
      return;
    }

    if (isBanned(user.name)) {
      addNotification({ type: 'error', title: 'Banned', message: 'You are banned from the chat.' });
      return;
    }

    addMessage({
      authorId: user.name,
      authorName: user.name,
      content: input.trim(),
      channel,
      type: 'text',
      adminBadge: isAdmin,
    });
    setInput('');
    setReplyTo(null);
    scrollToBottom();

    // Simulate bot response
    if (Math.random() < 0.25) {
      setTimeout(() => {
        addMessage({
          authorId: 'nexusbot',
          authorName: SYSTEM_BOTS[Math.floor(Math.random() * 3)],
          content: BOT_RESPONSES[Math.floor(Math.random() * BOT_RESPONSES.length)],
          channel,
          type: 'system',
        });
        scrollToBottom();
      }, 800 + Math.random() * 2000);
    }
  };

  const handleCommand = (cmd: string, args: string[]) => {
    if (cmd === 'help') {
      addMessage({
        authorId: 'system',
        authorName: 'NexusBot',
        content: '📋 **Commands:** /help, /clear, /ban [user], /meme, /ping, /whois [user]',
        channel,
        type: 'system',
      });
    } else if (cmd === 'clear') {
      if (isAdmin) {
        addMessage({ authorId: 'system', authorName: 'NexusBot', content: '🗑️ Chat cleared by admin.', channel, type: 'system' });
      } else {
        addMessage({ authorId: 'system', authorName: 'NexusBot', content: '❌ Permission denied. Admin only.', channel, type: 'system' });
      }
    } else if (cmd === 'ban' && args[0]) {
      if (isAdmin) {
        banUser(args[0], 'Banned via chat command');
        addMessage({ authorId: 'system', authorName: 'NexusBot', content: `🔨 ${args[0]} has been banned.`, channel, type: 'system' });
      } else {
        addMessage({ authorId: 'system', authorName: 'NexusBot', content: '❌ Permission denied. Admin only.', channel, type: 'system' });
      }
    } else if (cmd === 'ping') {
      addMessage({ authorId: 'system', authorName: 'NexusBot', content: `🏓 Pong! Latency: ${Math.floor(Math.random() * 50 + 5)}ms`, channel, type: 'system' });
    } else if (cmd === 'meme') {
      const memes = ['(ノ°∀°)ノ', '¯\\_(ツ)_/¯', '( ͡° ͜ʖ ͡°)', '(╯°□°）╯︵ ┻━┻', '┬─┬ノ( º _ ºノ)'];
      addMessage({ authorId: 'system', authorName: 'NexusBot', content: memes[Math.floor(Math.random() * memes.length)], channel, type: 'system' });
    } else {
      addMessage({ authorId: 'system', authorName: 'NexusBot', content: `❓ Unknown command: /${cmd}. Type /help for commands.`, channel, type: 'system' });
    }
  };

  const formatTime = (ts: number) => {
    const d = new Date(ts);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getAvatarColor = (name: string) => {
    const colors = ['#7c3aed', '#2563eb', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#06b6d4'];
    const idx = name.charCodeAt(0) % colors.length;
    return colors[idx];
  };

  return (
    <div className="flex-1 flex overflow-hidden" style={{ background: 'var(--nexus-bg)' }}>
      {/* Sidebar - channels */}
      <div
        className="w-56 flex-shrink-0 border-r overflow-y-auto"
        style={{ background: 'rgba(0,0,0,0.3)', borderColor: 'rgba(255,255,255,0.05)' }}
      >
        <div className="p-4">
          <div className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-3">Channels</div>
          {CHANNELS.map(ch => {
            const hasMsg = messages.some(m => m.channel === ch.id && !m.flagged);
            return (
              <button
                key={ch.id}
                onClick={() => setChannel(ch.id)}
                className="w-full text-left px-3 py-2 rounded-lg mb-1 transition-all flex items-center gap-2 text-sm"
                style={{
                  background: channel === ch.id ? 'rgba(124,58,237,0.2)' : 'transparent',
                  color: channel === ch.id ? '#a78bfa' : '#6b7280',
                }}
              >
                <span>{ch.id === 'general' ? '#' : ch.emoji}</span>
                <span>{ch.id}</span>
                {hasMsg && channel !== ch.id && (
                  <div className="ml-auto w-2 h-2 rounded-full bg-purple-500" />
                )}
              </button>
            );
          })}
        </div>

        {/* Online Users */}
        <div className="p-4 border-t" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
          <div className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-3">Online</div>
          {['NexusBot', 'Moderator', ...(user ? [user.name] : [])].map(name => (
            <div key={name} className="flex items-center gap-2 py-1.5">
              <div className="relative">
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white"
                  style={{ background: getAvatarColor(name) }}
                >
                  {name[0].toUpperCase()}
                </div>
                <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-green-400 border border-gray-900" />
              </div>
              <span className="text-gray-300 text-xs">{name}</span>
              {SYSTEM_BOTS.includes(name) && (
                <span className="text-xs px-1 rounded text-blue-400" style={{ background: 'rgba(59,130,246,0.2)' }}>BOT</span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Main chat */}
      <div className="flex-1 flex flex-col">
        {/* Channel header */}
        <div
          className="flex items-center gap-3 px-6 py-4 border-b flex-shrink-0"
          style={{ background: 'rgba(0,0,0,0.2)', borderColor: 'rgba(255,255,255,0.05)' }}
        >
          <span className="text-white font-bold"># {channel}</span>
          <span className="text-gray-500 text-sm">NexusOS Community Chat</span>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-3 custom-scrollbar">
          {channelMessages.length === 0 ? (
            <div className="text-center py-20">
              <div className="text-5xl mb-3">💬</div>
              <p className="text-gray-500">No messages yet. Say hello!</p>
            </div>
          ) : (
            channelMessages.map(msg => (
              <div
                key={msg.id}
                className="group flex gap-3 hover:bg-white/3 rounded-xl px-3 py-2 transition-colors"
              >
                <div
                  className="w-9 h-9 rounded-full flex-shrink-0 flex items-center justify-center text-sm font-bold text-white"
                  style={{ background: getAvatarColor(msg.authorName) }}
                >
                  {msg.authorName[0].toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span
                      className="font-semibold text-sm"
                      style={{ color: SYSTEM_BOTS.includes(msg.authorName) ? '#60a5fa' : msg.adminBadge ? '#f59e0b' : '#e5e7eb' }}
                    >
                      {msg.authorName}
                    </span>
                    {msg.adminBadge && (
                      <span className="text-xs px-1.5 rounded font-medium" style={{ background: 'rgba(245,158,11,0.2)', color: '#f59e0b' }}>ADMIN</span>
                    )}
                    {SYSTEM_BOTS.includes(msg.authorName) && (
                      <span className="text-xs px-1.5 rounded font-medium" style={{ background: 'rgba(59,130,246,0.2)', color: '#60a5fa' }}>BOT</span>
                    )}
                    {msg.flagged && (
                      <span className="text-xs px-1.5 rounded font-medium" style={{ background: 'rgba(239,68,68,0.2)', color: '#ef4444' }}>FLAGGED</span>
                    )}
                    <span className="text-gray-600 text-xs">{formatTime(msg.timestamp)}</span>
                  </div>
                  <p className="text-gray-300 text-sm break-words leading-relaxed">{msg.content}</p>
                </div>
                {/* Admin actions */}
                {isAdmin && msg.type !== 'system' && (
                  <div className="flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                    <button
                      onClick={() => deleteMessage(msg.id)}
                      className="text-red-400 hover:text-red-300 text-xs px-2 py-1 rounded"
                      style={{ background: 'rgba(239,68,68,0.1)' }}
                    >
                      🗑️
                    </button>
                    <button
                      onClick={() => banUser(msg.authorId, 'Banned from chat')}
                      className="text-orange-400 hover:text-orange-300 text-xs px-2 py-1 rounded"
                      style={{ background: 'rgba(245,158,11,0.1)' }}
                    >
                      🔨
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input area */}
        <div className="p-4 border-t flex-shrink-0" style={{ borderColor: 'rgba(255,255,255,0.05)', background: 'rgba(0,0,0,0.2)' }}>
          {replyTo && (
            <div className="flex items-center gap-2 mb-2 px-3 py-2 rounded-lg text-xs" style={{ background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(124,58,237,0.2)' }}>
              <span className="text-purple-400">Replying to message</span>
              <button onClick={() => setReplyTo(null)} className="ml-auto text-gray-500 hover:text-gray-300">✕</button>
            </div>
          )}
          <div className="flex gap-3">
            <div className="flex-1 flex items-center gap-2 rounded-xl px-4 py-3" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <input
                ref={inputRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSend())}
                placeholder={`Message #${channel}... (type /help for commands)`}
                className="flex-1 bg-transparent outline-none text-gray-200 text-sm placeholder-gray-600"
              />
              <div className="relative">
                <button
                  onClick={() => setShowEmoji(!showEmoji)}
                  className="text-gray-500 hover:text-gray-300 transition-colors text-lg"
                >
                  😊
                </button>
                {showEmoji && (
                  <div
                    className="absolute bottom-10 right-0 p-3 rounded-xl z-50 grid grid-cols-8 gap-1"
                    style={{ background: 'rgba(20,20,40,0.95)', border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(16px)' }}
                  >
                    {EMOJIS.map(em => (
                      <button
                        key={em}
                        onClick={() => { setInput(prev => prev + em); setShowEmoji(false); inputRef.current?.focus(); }}
                        className="w-8 h-8 text-lg hover:bg-white/10 rounded transition-colors flex items-center justify-center"
                      >
                        {em}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <button
              onClick={handleSend}
              disabled={!input.trim()}
              className="px-5 rounded-xl font-medium text-white transition-all disabled:opacity-40"
              style={{
                background: 'linear-gradient(135deg, #7c3aed, #2563eb)',
                boxShadow: input.trim() ? '0 4px 15px rgba(124,58,237,0.4)' : 'none',
              }}
            >
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
