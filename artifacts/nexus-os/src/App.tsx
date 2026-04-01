import React, { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { useAuth } from '@workspace/replit-auth-web';
import { NexusProvider, useNexus } from '@/lib/nexus-context';

// Core components
import { NexusCursor } from '@/components/NexusCursor';
import { NexusTopbar } from '@/components/NexusTopbar';
import { NexusSidebar } from '@/components/NexusSidebar';
import FloatingChatbot from '@/components/FloatingChatbot';

// Pages - startup flow
import { IntroScreen } from '@/pages/IntroScreen';
import { SetupWizard } from '@/pages/SetupWizard';
import { LoginScreen } from '@/pages/LoginScreen';
import { SecurityLock } from '@/pages/SecurityLock';
import { BannedScreen } from '@/pages/BannedScreen';

// Main pages
import { HomePage } from '@/pages/HomePage';
import { BrowserPage } from '@/pages/BrowserPage';
import VPNPage from '@/pages/VPNPage';
import ChatPage from '@/pages/ChatPage';
import GamesPage from '@/pages/GamesPage';
import AppsPage from '@/pages/AppsPage';
import AIPage from '@/pages/AIPage';
import EditorPage from '@/pages/EditorPage';
import TerminalPage from '@/pages/TerminalPage';
import SettingsPage from '@/pages/SettingsPage';

const queryClient = new QueryClient();

// ── Auth Gate ──────────────────────────────────────────────────────────────
function AuthGate({ children }: { children: React.ReactNode }) {
  const { isLoading, isAuthenticated, login } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-gray-950">
        <div className="flex flex-col items-center gap-4">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #7c3aed, #2563eb)', boxShadow: '0 0 24px rgba(124,58,237,0.5)' }}
          >
            <span className="text-white font-black text-xl" style={{ fontFamily: 'Orbitron, sans-serif' }}>N</span>
          </div>
          <div className="w-6 h-6 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-500 text-sm">Initializing NexusOS...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div
        className="min-h-screen w-full flex items-center justify-center"
        style={{ background: 'linear-gradient(135deg, #0a0a1a 0%, #0d0520 50%, #0a0e1a 100%)' }}
      >
        {/* Animated orbs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className="absolute rounded-full opacity-10"
              style={{
                width: `${150 + i * 40}px`, height: `${150 + i * 40}px`,
                left: `${10 + i * 11}%`, top: `${10 + (i % 3) * 30}%`,
                background: 'radial-gradient(circle, #7c3aed 0%, transparent 70%)',
                animation: `nexus-float ${3 + i * 0.5}s ease-in-out infinite`,
                animationDelay: `${i * 0.4}s`,
              }}
            />
          ))}
        </div>

        <div className="relative z-10 text-center max-w-sm mx-4">
          <div
            className="inline-flex items-center justify-center w-20 h-20 rounded-2xl mb-6"
            style={{ background: 'linear-gradient(135deg, #7c3aed, #2563eb)', boxShadow: '0 0 40px rgba(124,58,237,0.5)', animation: 'nexus-float 3s ease-in-out infinite' }}
          >
            <span className="text-white font-black text-3xl" style={{ fontFamily: 'Orbitron, sans-serif' }}>N</span>
          </div>
          <h1
            className="text-4xl font-black text-white mb-2"
            style={{ fontFamily: 'Orbitron, sans-serif', background: 'linear-gradient(135deg, #a78bfa 0%, #60a5fa 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}
          >
            NexusOS
          </h1>
          <p className="text-purple-300/60 text-sm mb-8">Your operating system. Your rules.</p>

          <div className="rounded-2xl p-8 border border-white/10 mb-4" style={{ background: 'rgba(255,255,255,0.05)', backdropFilter: 'blur(16px)' }}>
            <h2 className="text-lg font-bold text-white mb-2">Welcome</h2>
            <p className="text-gray-400 text-sm mb-6">Sign in with Replit to access NexusOS. Your account syncs settings, chat, and preferences.</p>
            <button
              onClick={login}
              className="w-full py-3 rounded-xl text-white font-semibold transition-opacity hover:opacity-90"
              style={{ background: 'linear-gradient(135deg, #7c3aed, #2563eb)', boxShadow: '0 4px 20px rgba(124,58,237,0.4)' }}
            >
              Log in with Replit
            </button>
          </div>
          <p className="text-gray-600 text-xs">NexusOS v2.0 &mdash; Secure, Private, Powerful</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

// ── NexusOS Shell ──────────────────────────────────────────────────────────
type AppPhase = 'intro' | 'setup' | 'login' | 'os';

function NexusOSShell() {
  const { user, securityLocked, isBanned, bannedUsers, activeTab, sidebarVisible, theme } = useNexus();

  const [phase, setPhase] = useState<AppPhase>('intro');

  const loginBanned = user ? bannedUsers.find(b => b.userId === user.name) : null;

  // Determine which page to render
  const renderPage = () => {
    switch (activeTab) {
      case 'home': return <HomePage />;
      case 'browser': return <BrowserPage />;
      case 'vpn': return <VPNPage />;
      case 'chat': return <ChatPage />;
      case 'games': return <GamesPage />;
      case 'apps': return <AppsPage />;
      case 'ai': return <AIPage />;
      case 'editor': return <EditorPage />;
      case 'terminal': return <TerminalPage />;
      case 'settings': return <SettingsPage />;
      default: return <HomePage />;
    }
  };

  // Banned check
  if (phase === 'os' && loginBanned) {
    return <BannedScreen reason={loginBanned.reason} />;
  }

  // Startup flow
  if (phase === 'intro') {
    return <IntroScreen onComplete={() => setPhase(user?.setupComplete ? 'login' : 'setup')} />;
  }

  if (phase === 'setup') {
    return <SetupWizard onComplete={() => setPhase('login')} />;
  }

  if (phase === 'login') {
    return <LoginScreen onSuccess={() => setPhase('os')} />;
  }

  // Full OS
  return (
    <div
      className={`h-screen w-full flex flex-col overflow-hidden ${user?.background ?? 'bg-gray-950'}`}
      style={{ fontFamily: theme.font, fontSize: theme.fontSize }}
    >
      {/* Security Lock Overlay */}
      {securityLocked && <SecurityLock />}

      {/* Cursor */}
      <NexusCursor />

      {/* Topbar */}
      <NexusTopbar />

      {/* Main area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        {sidebarVisible && <NexusSidebar />}

        {/* Page content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {renderPage()}
        </div>
      </div>

      {/* Floating Chatbot */}
      <FloatingChatbot />
    </div>
  );
}

// ── App Root ───────────────────────────────────────────────────────────────
function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthGate>
          <NexusProvider>
            <NexusOSShell />
          </NexusProvider>
        </AuthGate>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
