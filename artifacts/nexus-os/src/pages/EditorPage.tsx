import { useState } from 'react';
import { useNexus } from '@/lib/nexus-context';
import { generateId, LANGUAGES } from '@/lib/nexus-store';

const STARTER_FILES = [
  { id: 'welcome', name: 'welcome.md', content: '# Welcome to NexusOS Editor\n\nThis is a full-featured code editor built into NexusOS.\n\n## Features\n- Syntax highlighting\n- Multiple file tabs\n- File tree\n- Save/load files\n- Multiple language support\n\nStart coding!', language: 'Markdown' },
  { id: 'hello', name: 'hello.py', content: '# NexusOS Python Script\nimport os\nimport sys\n\ndef greet(name: str) -> str:\n    """Greet a user by name."""\n    return f"Hello, {name}! Welcome to NexusOS."\n\ndef main():\n    name = os.environ.get("USER", "World")\n    print(greet(name))\n    print(f"Python version: {sys.version}")\n    print(f"Running on: NexusOS")\n\nif __name__ == "__main__":\n    main()', language: 'Python' },
  { id: 'nexus-ts', name: 'nexus.ts', content: 'interface NexusConfig {\n  version: string;\n  admin: boolean;\n  features: string[];\n}\n\nconst config: NexusConfig = {\n  version: "2.0.0",\n  admin: false,\n  features: ["browser", "vpn", "chat", "games", "ai", "editor", "terminal"],\n};\n\nfunction initNexus(cfg: NexusConfig): void {\n  console.log(`NexusOS v${cfg.version} initialized`);\n  console.log(`Features: ${cfg.features.join(", ")}`);\n}\n\ninitNexus(config);\nexport { config };', language: 'TypeScript' },
];

const TOKEN_COLORS: Record<string, string> = {
  keyword: '#c084fc',
  string: '#4ade80',
  comment: '#6b7280',
  number: '#fb923c',
  function: '#60a5fa',
  type: '#f59e0b',
};

function highlightCode(code: string, language: string): string {
  // Very basic syntax highlighting using HTML
  const escaped = code
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  let hl = escaped;

  if (['Python', 'JavaScript', 'TypeScript', 'Rust', 'Go', 'Java'].includes(language)) {
    // Comments
    hl = hl.replace(/(#[^\n]*|\/\/[^\n]*)/g, `<span style="color:${TOKEN_COLORS.comment}">$1</span>`);
    // Strings
    hl = hl.replace(/("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)/g, `<span style="color:${TOKEN_COLORS.string}">$1</span>`);
    // Keywords
    const keywords = ['def ', 'class ', 'if ', 'else', 'elif ', 'for ', 'while ', 'return ', 'import ', 'from ', 'as ', 'try:', 'except', 'with ', 'async ', 'await ', 'const ', 'let ', 'var ', 'function ', 'interface ', 'type ', 'export ', 'default ', 'new ', 'void ', 'string ', 'number ', 'boolean ', 'null', 'undefined', 'true', 'false'];
    keywords.forEach(kw => {
      hl = hl.replace(new RegExp(`\\b(${kw.trim()})\\b`, 'g'), `<span style="color:${TOKEN_COLORS.keyword}">$1</span>`);
    });
    // Numbers
    hl = hl.replace(/\b(\d+\.?\d*)\b/g, `<span style="color:${TOKEN_COLORS.number}">$1</span>`);
  }

  return hl;
}

export default function EditorPage() {
  const { editorFiles, addEditorFile, updateEditorFile, deleteEditorFile } = useNexus();
  const [openFiles, setOpenFiles] = useState<string[]>(['welcome', 'hello', 'nexus-ts']);
  const [activeFile, setActiveFile] = useState<string>('welcome');
  const [newFileName, setNewFileName] = useState('');
  const [showNewFile, setShowNewFile] = useState(false);
  const [newFileLang, setNewFileLang] = useState('JavaScript');
  const [saved, setSaved] = useState<Record<string, boolean>>({});

  const allFiles = [
    ...STARTER_FILES,
    ...editorFiles,
  ];

  const currentFile = allFiles.find(f => f.id === activeFile);

  const handleNewFile = () => {
    if (!newFileName.trim()) return;
    const id = generateId();
    addEditorFile({ id, name: newFileName, content: `// ${newFileName}\n`, language: newFileLang });
    setOpenFiles(prev => [...prev, id]);
    setActiveFile(id);
    setNewFileName('');
    setShowNewFile(false);
  };

  const closeTab = (id: string) => {
    setOpenFiles(prev => {
      const next = prev.filter(f => f !== id);
      if (activeFile === id && next.length > 0) setActiveFile(next[next.length - 1]);
      return next;
    });
  };

  const handleEdit = (content: string) => {
    const isStarter = STARTER_FILES.some(f => f.id === activeFile);
    if (!isStarter) {
      updateEditorFile(activeFile, { content });
    }
    setSaved(prev => ({ ...prev, [activeFile]: false }));
  };

  const handleSave = () => {
    setSaved(prev => ({ ...prev, [activeFile]: true }));
    setTimeout(() => setSaved(prev => ({ ...prev, [activeFile]: false })), 2000);
  };

  const lines = currentFile?.content.split('\n') ?? [];

  return (
    <div className="flex-1 flex overflow-hidden" style={{ background: 'var(--nexus-bg)' }}>
      {/* File Tree */}
      <div
        className="w-52 flex-shrink-0 border-r flex flex-col"
        style={{ background: 'rgba(0,0,0,0.3)', borderColor: 'rgba(255,255,255,0.05)' }}
      >
        <div className="p-3 border-b flex items-center justify-between" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
          <span className="text-gray-400 text-xs font-bold uppercase tracking-wider">Explorer</span>
          <button onClick={() => setShowNewFile(!showNewFile)} className="text-gray-500 hover:text-gray-300 text-lg leading-none">+</button>
        </div>

        {showNewFile && (
          <div className="p-3 border-b space-y-2" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
            <input
              value={newFileName}
              onChange={e => setNewFileName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleNewFile()}
              placeholder="filename.js"
              className="w-full px-2 py-1.5 rounded text-xs text-gray-200 bg-transparent outline-none"
              style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
              autoFocus
            />
            <select
              value={newFileLang}
              onChange={e => setNewFileLang(e.target.value)}
              className="w-full px-2 py-1.5 rounded text-xs text-gray-300 cursor-pointer outline-none"
              style={{ background: 'rgba(20,20,40,0.95)', border: '1px solid rgba(255,255,255,0.1)' }}
            >
              {LANGUAGES.slice(0, 15).map(l => <option key={l}>{l}</option>)}
            </select>
            <button onClick={handleNewFile} className="w-full py-1.5 rounded text-xs text-white font-medium" style={{ background: 'rgba(124,58,237,0.4)' }}>Create</button>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-2 custom-scrollbar">
          <div className="text-gray-600 text-xs px-2 py-1 font-medium mb-1">NEXUS OS</div>
          {allFiles.map(file => (
            <div
              key={file.id}
              className="group flex items-center justify-between px-2 py-1.5 rounded-lg cursor-pointer"
              style={{
                background: activeFile === file.id ? 'rgba(124,58,237,0.2)' : 'transparent',
                color: activeFile === file.id ? '#a78bfa' : '#9ca3af',
              }}
              onClick={() => { setActiveFile(file.id); if (!openFiles.includes(file.id)) setOpenFiles(prev => [...prev, file.id]); }}
            >
              <span className="text-xs truncate">{getFileIcon(file.name)} {file.name}</span>
              {editorFiles.some(f => f.id === file.id) && (
                <button
                  onClick={e => { e.stopPropagation(); deleteEditorFile(file.id); closeTab(file.id); }}
                  className="opacity-0 group-hover:opacity-100 text-gray-600 hover:text-red-400 text-xs"
                >
                  ×
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Editor Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Tabs */}
        <div className="flex overflow-x-auto flex-shrink-0 border-b" style={{ borderColor: 'rgba(255,255,255,0.05)', background: 'rgba(0,0,0,0.2)' }}>
          {openFiles.map(id => {
            const file = allFiles.find(f => f.id === id);
            if (!file) return null;
            return (
              <div
                key={id}
                className="flex items-center gap-2 px-4 py-2.5 text-xs cursor-pointer flex-shrink-0 border-r transition-colors"
                style={{
                  borderColor: 'rgba(255,255,255,0.05)',
                  background: activeFile === id ? 'rgba(124,58,237,0.1)' : 'transparent',
                  color: activeFile === id ? '#a78bfa' : '#6b7280',
                  borderBottom: activeFile === id ? '2px solid #7c3aed' : '2px solid transparent',
                }}
                onClick={() => setActiveFile(id)}
              >
                <span>{getFileIcon(file.name)} {file.name}</span>
                {saved[id] && <span className="text-green-400 text-xs">✓</span>}
                <button
                  onClick={e => { e.stopPropagation(); closeTab(id); }}
                  className="text-gray-600 hover:text-gray-300 ml-1"
                >
                  ×
                </button>
              </div>
            );
          })}
        </div>

        {/* Status bar */}
        {currentFile && (
          <div className="flex items-center justify-between px-4 py-1.5 flex-shrink-0 border-b text-xs" style={{ background: 'rgba(0,0,0,0.3)', borderColor: 'rgba(255,255,255,0.05)', color: '#6b7280' }}>
            <div className="flex gap-4">
              <span>{currentFile.language}</span>
              <span>{lines.length} lines</span>
            </div>
            <div className="flex gap-3 items-center">
              <span style={{ color: saved[activeFile] ? '#10b981' : 'inherit' }}>
                {saved[activeFile] ? '✓ Saved' : '● Modified'}
              </span>
              <button
                onClick={handleSave}
                className="px-2 py-0.5 rounded text-xs font-medium"
                style={{ background: 'rgba(124,58,237,0.3)', color: '#a78bfa' }}
              >
                Ctrl+S
              </button>
            </div>
          </div>
        )}

        {/* Code Editor */}
        {currentFile ? (
          <div className="flex-1 overflow-auto flex font-mono text-sm custom-scrollbar" style={{ background: '#0a0a1a' }}>
            {/* Line numbers */}
            <div
              className="flex-shrink-0 select-none text-right pr-4 pt-4"
              style={{ color: '#374151', minWidth: '48px', background: '#080810', borderRight: '1px solid rgba(255,255,255,0.04)' }}
            >
              {lines.map((_, i) => <div key={i} className="leading-6 px-2">{i + 1}</div>)}
            </div>
            {/* Content */}
            <textarea
              value={currentFile.content}
              onChange={e => handleEdit(e.target.value)}
              onKeyDown={e => {
                if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); handleSave(); }
                if (e.key === 'Tab') { e.preventDefault(); const s = e.currentTarget; const start = s.selectionStart; const end = s.selectionEnd; const val = s.value; s.value = val.substring(0, start) + '  ' + val.substring(end); s.selectionStart = s.selectionEnd = start + 2; handleEdit(s.value); }
              }}
              className="flex-1 p-4 outline-none resize-none leading-6 font-mono text-sm"
              style={{ background: '#0a0a1a', color: '#e5e7eb', caretColor: '#a78bfa', letterSpacing: '0.01em' }}
              spellCheck={false}
            />
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <p className="text-gray-600">Open a file to start editing</p>
          </div>
        )}
      </div>
    </div>
  );
}

function getFileIcon(name: string): string {
  if (name.endsWith('.py')) return '🐍';
  if (name.endsWith('.ts') || name.endsWith('.tsx')) return '🔷';
  if (name.endsWith('.js') || name.endsWith('.jsx')) return '🟨';
  if (name.endsWith('.md')) return '📝';
  if (name.endsWith('.json')) return '📋';
  if (name.endsWith('.css')) return '🎨';
  if (name.endsWith('.html')) return '🌐';
  if (name.endsWith('.sh')) return '⚙️';
  if (name.endsWith('.rs')) return '🦀';
  if (name.endsWith('.go')) return '🐹';
  return '📄';
}
