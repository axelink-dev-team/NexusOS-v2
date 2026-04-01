import { useState } from 'react';
import { Lock, Eye, EyeOff, LogIn } from 'lucide-react';
import { useNexus } from '@/lib/nexus-context';
import { PRESET_LOGOS } from '@/lib/nexus-store';

interface LoginScreenProps {
  onSuccess: () => void;
}

export function LoginScreen({ onSuccess }: LoginScreenProps) {
  const { user, theme } = useNexus();
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState('');
  const [shaking, setShaking] = useState(false);

  const logo = PRESET_LOGOS.find(l => l.id === theme.logo) || PRESET_LOGOS[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === user?.password) {
      onSuccess();
    } else {
      setError('Incorrect password. Please try again.');
      setShaking(true);
      setPassword('');
      setTimeout(() => setShaking(false), 500);
    }
  };

  return (
    <div className="fixed inset-0 z-[9990] flex items-center justify-center"
      style={{ background: 'linear-gradient(135deg, #0a0a1a 0%, #0d0520 50%, #0a0e1a 100%)' }}>
      {/* Animated particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {Array.from({ length: 15 }).map((_, i) => (
          <div key={i} className="absolute rounded-full opacity-5"
            style={{
              width: Math.random() * 200 + 50,
              height: Math.random() * 200 + 50,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              background: 'radial-gradient(circle, #7c3aed 0%, transparent 70%)',
              animation: `nexus-float ${4 + Math.random() * 4}s ease-in-out infinite`,
              animationDelay: `${Math.random() * 4}s`,
            }}
          />
        ))}
      </div>

      <div className={`relative z-10 w-full max-w-sm mx-4 ${shaking ? 'animate-nexus-bounce-in' : ''}`}>
        {/* Logo */}
        <div className="text-center mb-8">
          <div className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br ${logo.gradient} mb-4 animate-nexus-float nexus-glow`}>
            <span className="text-white font-black text-2xl" style={{ fontFamily: 'Orbitron' }}>N</span>
          </div>
          <h1 className="text-2xl font-black text-white" style={{ fontFamily: 'Orbitron' }}>NexusOS</h1>
          {user?.name && (
            <p className="text-purple-300/70 text-sm mt-1">Welcome back, {user.name}</p>
          )}
        </div>

        <form onSubmit={handleSubmit} className="glass rounded-2xl p-8 border border-white/10">
          <h2 className="text-lg font-bold text-white mb-2 text-center">Enter Password</h2>
          <p className="text-purple-300/40 text-xs text-center mb-6">Security is enabled on this system.</p>

          <div className="relative mb-4">
            <Lock size={14} className="absolute left-3 top-3.5 text-white/30" />
            <input
              autoFocus
              type={showPwd ? 'text' : 'password'}
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full bg-white/5 border border-white/20 rounded-xl pl-9 pr-9 py-3 text-white placeholder-white/30 focus:outline-none focus:border-purple-500 transition-colors"
              data-testid="input-login-password"
            />
            <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-3 top-3.5 text-white/30 hover:text-white/60">
              {showPwd ? <EyeOff size={14} /> : <Eye size={14} />}
            </button>
          </div>

          {error && (
            <p className="text-red-400 text-xs mb-3 text-center animate-nexus-fade-in">{error}</p>
          )}

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
            data-testid="button-login-submit"
          >
            <LogIn size={16} />
            Sign In
          </button>
        </form>
      </div>
    </div>
  );
}
