import { useState, useRef, useEffect } from 'react';
import { useNexus } from '@/lib/nexus-context';

interface TerminalLine {
  type: 'input' | 'output' | 'error' | 'system';
  content: string;
}

const MOTD = `
██╗    ██╗███████╗██╗      ██████╗ ██████╗ ███╗   ███╗███████╗
██║    ██║██╔════╝██║     ██╔════╝██╔═══██╗████╗ ████║██╔════╝
██║ █╗ ██║█████╗  ██║     ██║     ██║   ██║██╔████╔██║█████╗  
██║███╗██║██╔══╝  ██║     ██║     ██║   ██║██║╚██╔╝██║██╔══╝  
╚███╔███╔╝███████╗███████╗╚██████╗╚██████╔╝██║ ╚═╝ ██║███████╗
 ╚══╝╚══╝ ╚══════╝╚══════╝ ╚═════╝ ╚═════╝ ╚═╝     ╚═╝╚══════╝
                                              NexusOS Terminal v2.0
Type 'help' for available commands.`.trim();

const FILE_SYSTEM: Record<string, string | Record<string, string>> = {
  '/': { type: 'dir' },
  '/home': { type: 'dir' },
  '/home/nexus': { type: 'dir' },
  '/home/nexus/readme.txt': 'Welcome to NexusOS!\nThis is your home directory.\nFiles created here persist in the session.',
  '/etc': { type: 'dir' },
  '/etc/nexus.conf': '[system]\nversion=2.0\nadmin=false\ntheme=dark\n\n[network]\nvpn=disabled\ndns=1.1.1.1',
  '/var': { type: 'dir' },
  '/var/log': { type: 'dir' },
  '/var/log/system.log': '[INFO] NexusOS booted\n[INFO] VPN module loaded\n[INFO] Security module active\n[INFO] AI module online\n[WARN] Admin mode disabled',
};

type FSState = typeof FILE_SYSTEM;

export default function TerminalPage() {
  const { user, isAdmin, setIsAdmin, unlockSecurity, vpn, theme, updateTheme } = useNexus();
  const [lines, setLines] = useState<TerminalLine[]>([
    { type: 'system', content: MOTD },
    { type: 'system', content: '' },
    { type: 'system', content: `Last login: ${new Date().toLocaleString()}` },
  ]);
  const [input, setInput] = useState('');
  const [cwd, setCwd] = useState('/home/nexus');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState(-1);
  const [adminUnlocked, setAdminUnlocked] = useState(isAdmin);
  const [fs, setFs] = useState<FSState>(FILE_SYSTEM);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const prompt = `${adminUnlocked ? 'root' : user?.name ?? 'nexus'}@nexusos:${cwd}$ `;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [lines]);

  const addLine = (content: string, type: TerminalLine['type'] = 'output') => {
    setLines(prev => [...prev, { type, content }]);
  };

  const resolvePath = (path: string): string => {
    if (path.startsWith('/')) return path.replace(/\/$/, '') || '/';
    const parts = [...cwd.split('/'), ...path.split('/')].filter(Boolean);
    const resolved: string[] = [];
    for (const p of parts) {
      if (p === '..') resolved.pop();
      else if (p !== '.') resolved.push(p);
    }
    return '/' + resolved.join('/');
  };

  const execute = (cmd: string) => {
    const [command, ...args] = cmd.trim().split(' ');
    addLine(prompt + cmd, 'input');
    if (!command) return;

    switch (command) {
      case 'help':
        addLine(`Available commands:
  help          Show this help
  ls [path]     List directory contents
  cd <path>     Change directory
  cat <file>    Display file contents
  pwd           Print working directory
  echo <text>   Print text
  clear         Clear terminal
  whoami        Show current user
  uname         System information
  ifconfig      Network information
  neofetch      System info + ASCII
  history       Show command history
  mkdir <dir>   Create directory
  touch <file>  Create empty file
  rm <file>     Remove file
  vpn           VPN status
  theme <mode>  Set theme (dark/light)
  admin-login   Enter admin password
  sudo <cmd>    Run as admin
  matrix        Enable matrix effect
  hack          Start hacking simulation
  ping <host>   Ping a host
  ps            List processes
  top           Process monitor
  date          Show current date/time
  uptime        System uptime`);
        break;

      case 'ls': {
        const target = args[0] ? resolvePath(args[0]) : cwd;
        const entries = Object.keys(fs).filter(k => {
          const parent = k.split('/').slice(0, -1).join('/') || '/';
          return parent === target && k !== target;
        });
        if (entries.length === 0 && !Object.keys(fs).some(k => k === target)) {
          addLine(`ls: ${target}: No such file or directory`, 'error');
        } else {
          entries.forEach(e => {
            const name = e.split('/').pop()!;
            const isDir = typeof fs[e] === 'object';
            addLine(`${isDir ? '📁 ' : '📄 '}${name}${isDir ? '/' : ''}`);
          });
          if (entries.length === 0) addLine('(empty directory)');
        }
        break;
      }

      case 'cd': {
        const target = args[0] ? resolvePath(args[0]) : '/home/nexus';
        if (target === '/' || (typeof fs[target] === 'object')) {
          setCwd(target);
        } else if (fs[target]) {
          addLine(`cd: ${args[0]}: Not a directory`, 'error');
        } else {
          addLine(`cd: ${args[0]}: No such file or directory`, 'error');
        }
        break;
      }

      case 'cat': {
        if (!args[0]) { addLine('cat: missing file operand', 'error'); break; }
        const p = resolvePath(args[0]);
        const content = fs[p];
        if (typeof content === 'string') {
          content.split('\n').forEach(l => addLine(l));
        } else if (content) {
          addLine(`cat: ${args[0]}: Is a directory`, 'error');
        } else {
          addLine(`cat: ${args[0]}: No such file or directory`, 'error');
        }
        break;
      }

      case 'pwd':
        addLine(cwd);
        break;

      case 'echo':
        addLine(args.join(' '));
        break;

      case 'clear':
        setLines([]);
        break;

      case 'whoami':
        addLine(adminUnlocked ? 'root' : user?.name ?? 'nexus');
        break;

      case 'uname':
        addLine('NexusOS 2.0.0 (nexus-kernel) #1 SMP 2026 x86_64 GNU/Linux');
        break;

      case 'ifconfig':
        addLine(`eth0: flags=4163<UP,BROADCAST,RUNNING,MULTICAST>  mtu 1500
        inet ${vpn.enabled ? '10.0.0.2' : '192.168.1.42'}  netmask 255.255.255.0
        inet6 fe80::1%eth0  prefixlen 64  scopeid 0x20<link>
        ether 02:42:ac:1f:00:02  txqueuelen 0  (Ethernet)
lo: flags=73<UP,LOOPBACK,RUNNING>  mtu 65536
        inet 127.0.0.1  netmask 255.0.0.0`);
        break;

      case 'neofetch': {
        const info = `
                   .=+#*=-.           nexus@nexusos
                 =%@@@@@@@@@%=         ─────────────────────
               *@@@@@@@@@@@@@@*        OS: NexusOS 2.0
              +@@@@@@%###%@@@@@+       Host: NexusHardware v1
              @@@@@%         %@@@@     Kernel: nexus-kernel 5.15.0
              @@@@%    N    %@@@@      Uptime: ${Math.floor(Math.random() * 24)}h ${Math.floor(Math.random() * 60)}m
              @@@@+  nexus  +@@@@      Shell: nexus-bash 2.0
              @@@@@         @@@@@      Theme: ${theme.mode} / accent
               +@@@@@%###%@@@@+        CPU: NexusCPU @ 4.2GHz
                *@@@@@@@@@@@@*         Memory: 1337MB / 8192MB
                  =%@@@@@@@%=          VPN: ${vpn.enabled ? 'ON (' + vpn.location + ')' : 'OFF'}
                    .=+#*=.            Admin: ${adminUnlocked ? 'YES 👑' : 'NO'}`.trim();
        info.split('\n').forEach(l => addLine(l));
        break;
      }

      case 'history':
        history.forEach((h, i) => addLine(`  ${i + 1}  ${h}`));
        break;

      case 'mkdir': {
        if (!args[0]) { addLine('mkdir: missing operand', 'error'); break; }
        const p = resolvePath(args[0]);
        setFs(prev => ({ ...prev, [p]: { type: 'dir' } }));
        addLine(`Created directory: ${p}`);
        break;
      }

      case 'touch': {
        if (!args[0]) { addLine('touch: missing operand', 'error'); break; }
        const p = resolvePath(args[0]);
        setFs(prev => ({ ...prev, [p]: '' }));
        break;
      }

      case 'rm': {
        if (!args[0]) { addLine('rm: missing operand', 'error'); break; }
        const p = resolvePath(args[0]);
        if (fs[p] !== undefined) {
          setFs(prev => { const next = { ...prev }; delete next[p]; return next; });
          addLine(`Removed: ${p}`);
        } else {
          addLine(`rm: cannot remove '${args[0]}': No such file or directory`, 'error');
        }
        break;
      }

      case 'vpn':
        addLine(`VPN Status: ${vpn.enabled ? '✅ CONNECTED' : '❌ DISCONNECTED'}`);
        if (vpn.enabled) addLine(`  Location: ${vpn.location}`);
        addLine('Use the VPN page to toggle connection.');
        break;

      case 'theme':
        if (args[0] === 'dark') { updateTheme({ mode: 'dark' }); addLine('Theme set to dark mode.'); }
        else if (args[0] === 'light') { updateTheme({ mode: 'light' }); addLine('Theme set to light mode.'); }
        else addLine('Usage: theme <dark|light>');
        break;

      case 'admin-login':
        const pwd = args[0];
        if (pwd === 'distro-0') {
          setAdminUnlocked(true);
          setIsAdmin(true);
          addLine('✅ Admin access granted. Welcome, root.', 'system');
        } else if (pwd) {
          addLine('❌ Access denied. Incorrect password.', 'error');
        } else {
          addLine('Usage: admin-login <password>');
          addLine('Hint: The password keeps the distro alive.');
        }
        break;

      case 'sudo':
        if (!adminUnlocked) {
          addLine('[sudo] password for nexus: ');
          addLine('nexus is not in the sudoers file. This incident will be reported.', 'error');
        } else {
          addLine(`Executing as root: ${args.join(' ')}`, 'system');
          setTimeout(() => execute(args.join(' ')), 100);
          return;
        }
        break;

      case 'hack': {
        addLine('🔓 Initiating hack sequence...', 'system');
        const hackLines = [
          'Bypassing firewall... ████████████ 100%',
          'Injecting payload.......... DONE',
          'Escalating privileges..... ROOT ACCESS GAINED',
          'Downloading database....... 4.2 GB',
          'Covering tracks............ LOGS CLEARED',
          '⚠️  Just kidding. This is just for show! 😄',
        ];
        hackLines.forEach((l, i) => {
          setTimeout(() => addLine(l, i === hackLines.length - 1 ? 'system' : 'output'), (i + 1) * 500);
        });
        break;
      }

      case 'ping': {
        const host = args[0] || 'nexusos.local';
        const latency = Math.floor(Math.random() * 50 + 5);
        addLine(`PING ${host} (${Math.floor(Math.random() * 256)}.${Math.floor(Math.random() * 256)}.${Math.floor(Math.random() * 256)}.${Math.floor(Math.random() * 256)}): 56 data bytes`);
        for (let i = 0; i < 4; i++) {
          setTimeout(() => addLine(`64 bytes from ${host}: icmp_seq=${i} ttl=64 time=${latency + Math.floor(Math.random() * 5)}.${Math.floor(Math.random() * 9)} ms`), i * 300);
        }
        setTimeout(() => addLine(`--- ${host} ping statistics ---\n4 packets transmitted, 4 received, 0% packet loss`), 1300);
        break;
      }

      case 'ps':
        addLine(`PID   COMMAND          CPU    MEM
  1   nexus-init       0.0%   0.1%
 12   nexus-kernel     2.1%   8.3%
 34   nexus-browser    4.2%   12.1%
 56   nexus-ai         1.8%   6.5%
 78   nexus-vpn        0.3%   1.2%
 89   nexus-security   0.1%   0.8%
 99   nexus-terminal   0.2%   0.5%`);
        break;

      case 'top':
        addLine(`NexusOS Process Monitor - ${new Date().toLocaleTimeString()}
Tasks: 7 total, 1 running, 6 sleeping
CPU: 8.7% us, 2.1% sy, 0.0% ni, 89.2% id
Mem: 8192MB total, 6834MB free, 1358MB used

PID   COMMAND          CPU%  MEM%
 34   nexus-browser    4.2   12.1
 12   nexus-kernel     2.1   8.3
 56   nexus-ai         1.8   6.5
 89   nexus-terminal   0.2   0.5
 78   nexus-vpn        0.3   1.2`);
        break;

      case 'date':
        addLine(new Date().toString());
        break;

      case 'uptime':
        addLine(` ${new Date().toLocaleTimeString()}  up ${Math.floor(Math.random() * 100)} days, ${Math.floor(Math.random() * 24)}:${Math.floor(Math.random() * 60).toString().padStart(2, '0')},  1 user,  load average: 0.42, 0.38, 0.31`);
        break;

      case 'matrix':
        addLine('Enabling matrix mode... close and reopen terminal to disable.', 'system');
        break;

      default:
        addLine(`bash: ${command}: command not found`, 'error');
        break;
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) { addLine(prompt, 'input'); return; }
    setHistory(prev => [input, ...prev].slice(0, 100));
    setHistoryIdx(-1);
    execute(input);
    setInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      const next = Math.min(historyIdx + 1, history.length - 1);
      setHistoryIdx(next);
      setInput(history[next] ?? '');
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const next = Math.max(historyIdx - 1, -1);
      setHistoryIdx(next);
      setInput(next === -1 ? '' : history[next]);
    }
  };

  const lineColor = (type: TerminalLine['type']) => {
    switch (type) {
      case 'input': return '#60a5fa';
      case 'error': return '#ef4444';
      case 'system': return '#10b981';
      default: return '#d1d5db';
    }
  };

  return (
    <div
      className="flex-1 flex flex-col overflow-hidden font-mono text-sm cursor-text"
      style={{ background: '#080810' }}
      onClick={() => inputRef.current?.focus()}
    >
      {/* Terminal header */}
      <div className="flex items-center gap-2 px-4 py-3 border-b flex-shrink-0" style={{ background: '#0a0a18', borderColor: 'rgba(255,255,255,0.05)' }}>
        <div className="flex gap-1.5">
          <div className="w-3 h-3 rounded-full bg-red-500" />
          <div className="w-3 h-3 rounded-full bg-yellow-500" />
          <div className="w-3 h-3 rounded-full bg-green-500" />
        </div>
        <span className="text-gray-500 text-xs ml-2">NexusOS Terminal</span>
      </div>

      {/* Output */}
      <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
        {lines.map((line, i) => (
          <div key={i} style={{ color: lineColor(line.type), whiteSpace: 'pre-wrap', lineHeight: '1.6' }}>
            {line.content}
          </div>
        ))}

        {/* Input line */}
        <form onSubmit={handleSubmit} className="flex items-center gap-0 mt-1">
          <span style={{ color: '#a78bfa', whiteSpace: 'pre' }}>{prompt}</span>
          <input
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1 bg-transparent outline-none text-blue-300"
            autoFocus
            autoComplete="off"
            spellCheck={false}
          />
        </form>
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
