import { useState } from 'react';
import { ChevronRight, Monitor, Tablet, Smartphone, HelpCircle, Lock, Eye, EyeOff } from 'lucide-react';
import { useNexus } from '@/lib/nexus-context';
import { BACKGROUNDS, PRESET_LOGOS, NexusUser } from '@/lib/nexus-store';

interface SetupWizardProps {
  onComplete: () => void;
}

type Step = 'device' | 'name' | 'background' | 'password' | 'done';

export function SetupWizard({ onComplete }: SetupWizardProps) {
  const { setUser, updateTheme } = useNexus();
  const [step, setStep] = useState<Step>('device');
  const [name, setName] = useState('');
  const [background, setBackground] = useState(BACKGROUNDS[0].id);
  const [device, setDevice] = useState<NexusUser['deviceType']>('desktop');
  const [showOtherWarning, setShowOtherWarning] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [pwdError, setPwdError] = useState('');
  const [animating, setAnimating] = useState(false);

  const nextStep = (next: Step) => {
    setAnimating(true);
    setTimeout(() => {
      setStep(next);
      setAnimating(false);
    }, 200);
  };

  const handleDeviceSelect = (d: NexusUser['deviceType']) => {
    setDevice(d);
    if (d === 'other') setShowOtherWarning(true);
    else setShowOtherWarning(false);
  };

  const handleNameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) nextStep('background');
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 4) { setPwdError('Password must be at least 4 characters.'); return; }
    if (password !== confirmPwd) { setPwdError('Passwords do not match.'); return; }
    nextStep('done');
    setTimeout(() => {
      setUser({
        name: name.trim(),
        background,
        deviceType: device,
        password,
        securityEnabled: true,
        setupComplete: true,
        firstPasswordSet: true,
      });
      onComplete();
    }, 800);
  };

  const containerClass = `transition-all duration-200 ${animating ? 'opacity-0 translate-y-4' : 'opacity-100 translate-y-0'}`;

  return (
    <div className="fixed inset-0 z-[9998] flex items-center justify-center"
      style={{ background: 'linear-gradient(135deg, #0a0a1a 0%, #0d0520 50%, #0a0e1a 100%)' }}>
      {/* Animated background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {Array.from({ length: 20 }).map((_, i) => (
          <div key={i} className="absolute rounded-full opacity-10"
            style={{
              width: Math.random() * 300 + 100,
              height: Math.random() * 300 + 100,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              background: `radial-gradient(circle, hsl(250 85% 65%) 0%, transparent 70%)`,
              animation: `nexus-float ${3 + Math.random() * 4}s ease-in-out infinite`,
              animationDelay: `${Math.random() * 3}s`,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 w-full max-w-md mx-4">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-600 to-blue-600 mb-4 animate-nexus-float nexus-glow">
            <span className="text-white font-black text-2xl" style={{ fontFamily: 'Orbitron' }}>N</span>
          </div>
          <h1 className="text-3xl font-black text-white" style={{ fontFamily: 'Orbitron' }}>NexusOS</h1>
          <p className="text-purple-300/60 text-sm mt-1">Setup Wizard</p>
        </div>

        {/* Progress */}
        <div className="flex gap-1.5 mb-6 justify-center">
          {(['device', 'name', 'background', 'password'] as Step[]).map((s, i) => (
            <div key={s} className={`h-1 rounded-full transition-all duration-500 ${step === s ? 'w-8 bg-purple-400' : (['device', 'name', 'background', 'password'].indexOf(step) > i ? 'w-4 bg-purple-600' : 'w-4 bg-white/10')}`} />
          ))}
        </div>

        {/* Steps */}
        <div className={`glass rounded-2xl p-8 border border-white/10 ${containerClass}`}>

          {step === 'device' && (
            <DeviceStep
              selected={device}
              onSelect={handleDeviceSelect}
              showWarning={showOtherWarning}
              onNext={() => nextStep('name')}
            />
          )}

          {step === 'name' && (
            <NameStep
              name={name}
              setName={setName}
              onSubmit={handleNameSubmit}
            />
          )}

          {step === 'background' && (
            <BackgroundStep
              selected={background}
              onSelect={setBackground}
              onNext={() => nextStep('password')}
            />
          )}

          {step === 'password' && (
            <PasswordStep
              password={password}
              setPassword={setPassword}
              confirmPwd={confirmPwd}
              setConfirmPwd={setConfirmPwd}
              showPwd={showPwd}
              setShowPwd={setShowPwd}
              error={pwdError}
              onSubmit={handlePasswordSubmit}
            />
          )}

          {step === 'done' && (
            <div className="text-center py-4">
              <div className="text-4xl mb-4 animate-nexus-bounce-in">✅</div>
              <h2 className="text-xl font-bold text-white mb-2">All set!</h2>
              <p className="text-purple-300/60 text-sm">Launching NexusOS...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function DeviceStep({ selected, onSelect, showWarning, onNext }: {
  selected: NexusUser['deviceType'];
  onSelect: (d: NexusUser['deviceType']) => void;
  showWarning: boolean;
  onNext: () => void;
}) {
  const devices = [
    { id: 'desktop', label: 'Desktop', icon: <Monitor size={24} /> },
    { id: 'tablet', label: 'Tablet', icon: <Tablet size={24} /> },
    { id: 'mobile', label: 'Mobile', icon: <Smartphone size={24} /> },
    { id: 'other', label: 'Other', icon: <HelpCircle size={24} /> },
  ] as const;

  return (
    <>
      <h2 className="text-xl font-bold text-white mb-2">What device are you using?</h2>
      <p className="text-purple-300/50 text-sm mb-6">This helps NexusOS optimize your experience.</p>
      <div className="grid grid-cols-2 gap-3 mb-4">
        {devices.map(d => (
          <button
            key={d.id}
            onClick={() => onSelect(d.id)}
            className={`flex flex-col items-center gap-2 p-4 rounded-xl border transition-all duration-200 hover:scale-105 ${selected === d.id ? 'border-purple-500 bg-purple-500/20 text-purple-300' : 'border-white/10 bg-white/5 text-white/60 hover:border-white/30'}`}
          >
            {d.icon}
            <span className="text-sm font-medium">{d.label}</span>
          </button>
        ))}
      </div>
      {showWarning && (
        <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-3 mb-4 text-yellow-300 text-xs">
          ⚠️ This site may behave differently than normal on other devices.
        </div>
      )}
      <button onClick={onNext} className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity">
        Continue <ChevronRight size={18} />
      </button>
    </>
  );
}

function NameStep({ name, setName, onSubmit }: {
  name: string;
  setName: (n: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}) {
  return (
    <form onSubmit={onSubmit}>
      <h2 className="text-xl font-bold text-white mb-2">What should we call you?</h2>
      <p className="text-purple-300/50 text-sm mb-6">We're setting things up for you.</p>
      <input
        autoFocus
        value={name}
        onChange={e => setName(e.target.value)}
        placeholder="Enter your name..."
        className="w-full bg-white/5 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-purple-500 mb-4 transition-colors"
        maxLength={32}
        data-testid="input-setup-name"
      />
      <button
        type="submit"
        disabled={!name.trim()}
        className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-40"
      >
        Continue <ChevronRight size={18} />
      </button>
    </form>
  );
}

function BackgroundStep({ selected, onSelect, onNext }: {
  selected: string;
  onSelect: (id: string) => void;
  onNext: () => void;
}) {
  return (
    <>
      <h2 className="text-xl font-bold text-white mb-2">What background do you want?</h2>
      <p className="text-purple-300/50 text-sm mb-4">More in the settings tab.</p>
      <div className="grid grid-cols-2 gap-2 mb-4 max-h-48 overflow-y-auto pr-1">
        {BACKGROUNDS.map(bg => (
          <button
            key={bg.id}
            onClick={() => onSelect(bg.id)}
            className={`relative h-16 rounded-xl overflow-hidden border-2 transition-all duration-200 hover:scale-105 ${selected === bg.id ? 'border-purple-400 scale-105' : 'border-transparent'}`}
          >
            <div className={`absolute inset-0 ${bg.value}`} />
            <div className="absolute inset-0 flex items-end p-2">
              <span className="text-white text-xs font-medium drop-shadow">{bg.name}</span>
            </div>
            {selected === bg.id && (
              <div className="absolute top-1 right-1 w-4 h-4 rounded-full bg-purple-400 flex items-center justify-center">
                <span className="text-[8px] text-white font-bold">✓</span>
              </div>
            )}
          </button>
        ))}
      </div>
      <button onClick={onNext} className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity">
        Continue <ChevronRight size={18} />
      </button>
    </>
  );
}

function PasswordStep({ password, setPassword, confirmPwd, setConfirmPwd, showPwd, setShowPwd, error, onSubmit }: {
  password: string;
  setPassword: (p: string) => void;
  confirmPwd: string;
  setConfirmPwd: (p: string) => void;
  showPwd: boolean;
  setShowPwd: (v: boolean) => void;
  error: string;
  onSubmit: (e: React.FormEvent) => void;
}) {
  return (
    <form onSubmit={onSubmit}>
      <h2 className="text-xl font-bold text-white mb-2">Create a password</h2>
      <p className="text-purple-300/50 text-sm mb-6">Secure your NexusOS account.</p>
      <div className="relative mb-3">
        <Lock size={14} className="absolute left-3 top-3.5 text-white/30" />
        <input
          type={showPwd ? 'text' : 'password'}
          value={password}
          onChange={e => setPassword(e.target.value)}
          placeholder="Password"
          className="w-full bg-white/5 border border-white/20 rounded-xl pl-9 pr-9 py-3 text-white placeholder-white/30 focus:outline-none focus:border-purple-500"
          data-testid="input-setup-password"
        />
        <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-3 top-3.5 text-white/30 hover:text-white/60">
          {showPwd ? <EyeOff size={14} /> : <Eye size={14} />}
        </button>
      </div>
      <div className="relative mb-4">
        <Lock size={14} className="absolute left-3 top-3.5 text-white/30" />
        <input
          type={showPwd ? 'text' : 'password'}
          value={confirmPwd}
          onChange={e => setConfirmPwd(e.target.value)}
          placeholder="Confirm password"
          className="w-full bg-white/5 border border-white/20 rounded-xl pl-9 py-3 text-white placeholder-white/30 focus:outline-none focus:border-purple-500"
          data-testid="input-setup-confirm-password"
        />
      </div>
      {error && <p className="text-red-400 text-xs mb-3">{error}</p>}
      <button
        type="submit"
        disabled={!password || !confirmPwd}
        className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-40"
      >
        Complete Setup ✓
      </button>
    </form>
  );
}
