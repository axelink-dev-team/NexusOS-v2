import { useState } from 'react';
import { ShieldAlert, Lock } from 'lucide-react';
import { useNexus } from '@/lib/nexus-context';

export function SecurityLock() {
  const { unlockSecurity } = useNexus();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [attempts, setAttempts] = useState(0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (unlockSecurity(password)) {
      setError('');
    } else {
      setAttempts(a => a + 1);
      setError(`Incorrect administrator password. (${attempts + 1} attempts)`);
      setPassword('');
    }
  };

  return (
    <div
      className="fixed inset-0 z-[9995] flex items-center justify-center"
      style={{ background: '#000', cursor: 'default' }}
    >
      <div className="text-center max-w-md mx-4">
        <div className="flex justify-center mb-6">
          <div className="w-24 h-24 rounded-full bg-red-500/10 border-2 border-red-500/30 flex items-center justify-center animate-nexus-pulse-glow">
            <ShieldAlert size={48} className="text-red-500" />
          </div>
        </div>

        <h1 className="text-3xl font-black text-white mb-2" style={{ fontFamily: 'Orbitron' }}>
          NEXUS SECURITY
        </h1>
        <div className="text-red-400 text-sm mb-2 font-mono">THREAT DETECTED</div>
        <p className="text-gray-400 text-sm mb-8">
          NexusOS Security Module has detected unauthorized access attempt.
          Administrator credentials are required to continue.
        </p>

        <form onSubmit={handleSubmit} className="glass rounded-2xl p-6 border border-red-500/20 text-left">
          <p className="text-gray-400 text-xs mb-4 text-center">Enter Nexus Administrator Password</p>
          <div className="relative mb-4">
            <Lock size={14} className="absolute left-3 top-3.5 text-gray-500" />
            <input
              autoFocus
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Administrator password"
              className="w-full bg-white/5 border border-red-500/20 rounded-xl pl-9 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-red-500/50 font-mono"
              data-testid="input-security-password"
            />
          </div>
          {error && <p className="text-red-400 text-xs mb-3 text-center">{error}</p>}
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-red-600/80 hover:bg-red-600 text-white font-semibold transition-colors"
            data-testid="button-security-unlock"
          >
            Unlock System
          </button>
        </form>

        <p className="text-gray-700 text-xs mt-4">
          NexusOS Security Module v2.0 • All activity is logged
        </p>
      </div>
    </div>
  );
}
