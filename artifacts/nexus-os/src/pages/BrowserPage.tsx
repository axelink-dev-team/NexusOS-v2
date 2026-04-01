import { useState, useRef, useEffect } from 'react';
import { Plus, X, ChevronLeft, ChevronRight, RefreshCw, Home, Lock, Globe, Shield, Search, AlertTriangle } from 'lucide-react';
import { useNexus } from '@/lib/nexus-context';
import { BrowserTab, generateId } from '@/lib/nexus-store';
import { NewTabPage } from './browser/NewTabPage';
import { AboutNexusPage } from './browser/AboutNexusPage';

const PROXY_URLS = [
  (url: string) => `https://corsproxy.io/?${encodeURIComponent(url)}`,
  (url: string) => `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`,
];

function normalizeUrl(input: string): string {
  const trimmed = input.trim();
  if (trimmed.startsWith('nexus://')) return trimmed;
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) return trimmed;
  if (trimmed.includes('.') && !trimmed.includes(' ')) return 'https://' + trimmed;
  return `https://www.google.com/search?q=${encodeURIComponent(trimmed)}`;
}

function LoadingTimeout({ itemName }: { itemName: string }) {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-4 text-muted-foreground">
      <AlertTriangle size={40} className="text-yellow-400" />
      <div className="text-center">
        <p className="font-semibold text-foreground">Something has gone wrong while loading {itemName}...</p>
        <p className="text-sm mt-1">The page took too long to respond or refused to connect.</p>
      </div>
    </div>
  );
}

export function BrowserPage() {
  const { browserTabs, activeBrowserTab, openBrowserTab, closeBrowserTab, setActiveBrowserTab, updateBrowserTab, vpn } = useNexus();
  const [urlInput, setUrlInput] = useState('');
  const [showVPNFrame, setShowVPNFrame] = useState(false);
  const [loadingTimedOut, setLoadingTimedOut] = useState<Record<string, boolean>>({});
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const timeoutRef = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  const activeTab = browserTabs.find(t => t.id === activeBrowserTab);

  useEffect(() => {
    if (activeTab) {
      setUrlInput(activeTab.url);
    }
  }, [activeBrowserTab, activeTab?.url]);

  const navigate = (url: string) => {
    const normalized = normalizeUrl(url);
    updateBrowserTab(activeBrowserTab, { url: normalized, loading: true, error: undefined, title: 'Loading...' });
    setUrlInput(normalized);
    setLoadingTimedOut(prev => ({ ...prev, [activeBrowserTab]: false }));

    // Set 30s timeout
    if (timeoutRef.current[activeBrowserTab]) clearTimeout(timeoutRef.current[activeBrowserTab]);
    timeoutRef.current[activeBrowserTab] = setTimeout(() => {
      setLoadingTimedOut(prev => ({ ...prev, [activeBrowserTab]: true }));
      updateBrowserTab(activeBrowserTab, { loading: false });
    }, 30000);
  };

  const handleUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(urlInput);
  };

  const handleNewTab = () => {
    const id = generateId();
    const newTab: BrowserTab = { id, url: 'nexus://newtab', title: 'New Tab', loading: false };
    // handled by openBrowserTab
    openBrowserTab('nexus://newtab', 'New Tab');
  };

  const handleIframeLoad = () => {
    if (timeoutRef.current[activeBrowserTab]) clearTimeout(timeoutRef.current[activeBrowserTab]);
    updateBrowserTab(activeBrowserTab, { loading: false, title: 'Page Loaded' });
    try {
      const doc = iframeRef.current?.contentWindow?.document;
      const title = doc?.title;
      if (title) updateBrowserTab(activeBrowserTab, { title });
    } catch {}
  };

  const handleIframeError = () => {
    if (timeoutRef.current[activeBrowserTab]) clearTimeout(timeoutRef.current[activeBrowserTab]);
    setLoadingTimedOut(prev => ({ ...prev, [activeBrowserTab]: true }));
    updateBrowserTab(activeBrowserTab, { loading: false });
  };

  const getIframeUrl = (url: string) => {
    if (url.startsWith('nexus://')) return null;
    // Use proxy to bypass X-Frame-Options
    return PROXY_URLS[0](url);
  };

  const isCustomPage = activeTab?.url?.startsWith('nexus://');
  const timedOut = loadingTimedOut[activeBrowserTab];

  return (
    <div className="flex flex-col h-full">
      {/* Browser Tabs Bar */}
      <div className="flex items-center gap-1 px-2 py-1 overflow-x-auto" style={{ background: 'hsl(var(--sidebar))', borderBottom: '1px solid hsl(var(--border))' }}>
        {browserTabs.map(tab => (
          <div
            key={tab.id}
            onClick={() => setActiveBrowserTab(tab.id)}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-t-lg cursor-pointer min-w-0 max-w-[160px] flex-shrink-0 group transition-all duration-150 ${tab.id === activeBrowserTab ? 'bg-background text-foreground shadow-sm' : 'bg-transparent text-muted-foreground hover:bg-white/10'}`}
          >
            {tab.loading ? (
              <RefreshCw size={11} className="animate-spin flex-shrink-0 text-primary" />
            ) : (
              <Globe size={11} className="flex-shrink-0 opacity-60" />
            )}
            <span className="text-xs truncate flex-1">{tab.title || 'New Tab'}</span>
            <button
              onClick={e => { e.stopPropagation(); closeBrowserTab(tab.id); }}
              className="opacity-0 group-hover:opacity-100 hover:text-foreground transition-opacity p-0.5 rounded flex-shrink-0"
            >
              <X size={10} />
            </button>
          </div>
        ))}
        <button
          onClick={handleNewTab}
          className="flex-shrink-0 p-1 rounded hover:bg-white/10 transition-colors text-muted-foreground hover:text-foreground"
          title="New tab"
          data-testid="button-browser-new-tab"
        >
          <Plus size={14} />
        </button>
      </div>

      {/* Browser Toolbar */}
      <div className="flex items-center gap-2 px-3 py-2 border-b border-border" style={{ background: 'hsl(var(--card))' }}>
        <button
          className="p-1.5 rounded hover:bg-white/10 transition-colors text-muted-foreground hover:text-foreground"
          onClick={() => navigate(activeTab?.url || 'nexus://newtab')}
          title="Back"
        >
          <ChevronLeft size={15} />
        </button>
        <button
          className="p-1.5 rounded hover:bg-white/10 transition-colors text-muted-foreground hover:text-foreground"
          onClick={() => navigate(activeTab?.url || 'nexus://newtab')}
          title="Forward"
        >
          <ChevronRight size={15} />
        </button>
        <button
          className={`p-1.5 rounded hover:bg-white/10 transition-colors text-muted-foreground hover:text-foreground ${activeTab?.loading ? 'text-primary' : ''}`}
          onClick={() => navigate(activeTab?.url || 'nexus://newtab')}
          title="Refresh"
        >
          <RefreshCw size={15} className={activeTab?.loading ? 'animate-spin' : ''} />
        </button>
        <button
          className="p-1.5 rounded hover:bg-white/10 transition-colors text-muted-foreground hover:text-foreground"
          onClick={() => navigate('nexus://newtab')}
          title="Home"
        >
          <Home size={15} />
        </button>

        {/* URL Bar */}
        <form onSubmit={handleUrlSubmit} className="flex-1 flex items-center gap-2 bg-background rounded-lg px-3 py-1.5 border border-border hover:border-primary/40 focus-within:border-primary/60 transition-colors">
          {activeTab?.url.startsWith('https://') || activeTab?.url.startsWith('nexus://') ? (
            <Lock size={12} className="text-green-400 flex-shrink-0" />
          ) : (
            <Globe size={12} className="text-muted-foreground flex-shrink-0" />
          )}
          <input
            value={urlInput}
            onChange={e => setUrlInput(e.target.value)}
            placeholder="Search or enter address"
            className="flex-1 bg-transparent text-sm focus:outline-none text-foreground min-w-0"
            data-testid="input-browser-url"
          />
          <button type="submit" className="text-muted-foreground hover:text-foreground">
            <Search size={12} />
          </button>
        </form>

        {/* VPN Shield */}
        <button
          onClick={() => setShowVPNFrame(!showVPNFrame)}
          className={`relative p-1.5 rounded hover:bg-white/10 transition-colors ${vpn.enabled ? 'text-green-400' : 'text-muted-foreground hover:text-foreground'}`}
          title="VPN Status"
        >
          <Shield size={15} />
          {vpn.enabled && <div className="absolute top-0 right-0 w-2 h-2 rounded-full bg-green-400" />}
        </button>
      </div>

      {/* VPN Info Frame */}
      {showVPNFrame && (
        <div className="absolute top-[88px] right-4 z-50 w-64 rounded-xl shadow-xl border border-border animate-nexus-scale-in" style={{ background: 'hsl(var(--card))' }}>
          <div className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <Shield size={16} className={vpn.enabled ? 'text-green-400' : 'text-muted-foreground'} />
              <span className="font-semibold text-sm">VPN Status</span>
              <button onClick={() => setShowVPNFrame(false)} className="ml-auto text-muted-foreground hover:text-foreground"><X size={14} /></button>
            </div>
            <div className={`text-sm font-medium mb-1 ${vpn.enabled ? 'text-green-400' : 'text-red-400'}`}>
              {vpn.enabled ? '🟢 Connected' : '🔴 Disconnected'}
            </div>
            {vpn.enabled && <div className="text-xs text-muted-foreground">Location: {vpn.location}</div>}
            <div className="text-xs text-muted-foreground mt-1">
              {vpn.enabled ? 'Your traffic is encrypted and routed through Nexus VPN.' : 'VPN is disabled. Enable it in the VPN tab.'}
            </div>
          </div>
        </div>
      )}

      {/* Browser Content */}
      <div className="flex-1 relative overflow-hidden">
        {isCustomPage ? (
          <>
            {activeTab?.url === 'nexus://newtab' && <NewTabPage onNavigate={navigate} />}
            {activeTab?.url === 'nexus://about' && <AboutNexusPage />}
          </>
        ) : timedOut ? (
          <LoadingTimeout itemName={activeTab?.url || 'page'} />
        ) : (
          <>
            {activeTab?.loading && (
              <div className="absolute inset-0 flex items-center justify-center z-10 bg-background/80">
                <div className="flex flex-col items-center gap-3">
                  <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                  <span className="text-sm text-muted-foreground">Loading...</span>
                </div>
              </div>
            )}
            <iframe
              ref={iframeRef}
              src={activeTab ? (getIframeUrl(activeTab.url) || undefined) : undefined}
              className="w-full h-full border-none"
              onLoad={handleIframeLoad}
              onError={handleIframeError}
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-presentation"
              title="Browser"
            />
          </>
        )}
      </div>
    </div>
  );
}
