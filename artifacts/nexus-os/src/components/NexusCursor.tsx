import { useEffect, useRef, useState } from 'react';
import { useNexus } from '@/lib/nexus-context';

interface TrailDot {
  id: number;
  x: number;
  y: number;
}

export function NexusCursor() {
  const { theme, isAdmin } = useNexus();
  const cursorRef = useRef<HTMLDivElement>(null);
  const [trail, setTrail] = useState<TrailDot[]>([]);
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [clicking, setClicking] = useState(false);
  const trailId = useRef(0);

  const cursorType = isAdmin ? 'admin' : theme.cursorType;
  const useCustom = cursorType !== 'default';

  useEffect(() => {
    if (!useCustom) return;

    const onMove = (e: MouseEvent) => {
      setPos({ x: e.clientX, y: e.clientY });
      if (theme.cursorTrail) {
        const id = ++trailId.current;
        setTrail(prev => [...prev.slice(-15), { id, x: e.clientX, y: e.clientY }]);
        setTimeout(() => {
          setTrail(prev => prev.filter(d => d.id !== id));
        }, 500);
      }
    };
    const onDown = () => setClicking(true);
    const onUp = () => setClicking(false);

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mousedown', onDown);
    window.addEventListener('mouseup', onUp);
    document.body.style.cursor = 'none';

    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
      document.body.style.cursor = '';
    };
  }, [useCustom, theme.cursorTrail]);

  if (!useCustom) return null;

  const getCursorShape = () => {
    const scale = clicking ? 0.8 : 1;
    const baseStyle = {
      transform: `translate(-50%, -50%) scale(${scale})`,
      transition: 'transform 0.1s ease',
    };

    switch (cursorType) {
      case 'circle':
        return (
          <div style={{ ...baseStyle, width: 20, height: 20, border: '2px solid hsl(var(--primary))', borderRadius: '50%', background: 'rgba(var(--primary-rgb), 0.15)' }} />
        );
      case 'cross':
        return (
          <div style={{ ...baseStyle, position: 'relative', width: 20, height: 20 }}>
            <div style={{ position: 'absolute', left: 9, top: 0, width: 2, height: 20, background: 'hsl(var(--primary))' }} />
            <div style={{ position: 'absolute', top: 9, left: 0, width: 20, height: 2, background: 'hsl(var(--primary))' }} />
          </div>
        );
      case 'pointer':
        return (
          <div style={{ ...baseStyle, width: 0, height: 0, borderLeft: '7px solid transparent', borderRight: '7px solid transparent', borderBottom: '20px solid hsl(var(--primary))' }} />
        );
      case 'star':
        return (
          <div style={{ ...baseStyle, fontSize: 20, lineHeight: 1, color: 'hsl(var(--primary))' }}>★</div>
        );
      case 'diamond':
        return (
          <div style={{ ...baseStyle, width: 14, height: 14, background: 'hsl(var(--primary))', transform: `${baseStyle.transform} rotate(45deg)` }} />
        );
      case 'nexus':
        return (
          <div style={{ ...baseStyle, width: 22, height: 22, background: 'linear-gradient(135deg, #7c3aed, #2563eb)', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: 12, fontWeight: 900, fontFamily: 'Orbitron' }}>N</div>
        );
      case 'dot':
        return (
          <div style={{ ...baseStyle, width: 8, height: 8, background: 'hsl(var(--primary))', borderRadius: '50%', boxShadow: '0 0 8px hsl(var(--primary))' }} />
        );
      case 'ring':
        return (
          <div style={{ ...baseStyle, width: 24, height: 24, border: '3px solid hsl(var(--primary))', borderRadius: '50%', boxShadow: '0 0 12px hsl(var(--primary))' }} />
        );
      case 'admin':
        return (
          <div style={{ ...baseStyle, fontSize: 22, lineHeight: 1, filter: 'drop-shadow(0 0 6px gold)' }}>👑</div>
        );
      default:
        return (
          <div style={{ ...baseStyle, width: 16, height: 16, background: 'hsl(var(--primary))', borderRadius: '50%', opacity: 0.8 }} />
        );
    }
  };

  return (
    <>
      {/* Cursor trail */}
      {theme.cursorTrail && trail.map((dot, i) => (
        <div
          key={dot.id}
          style={{
            position: 'fixed',
            left: dot.x,
            top: dot.y,
            width: 6,
            height: 6,
            borderRadius: '50%',
            background: `hsl(var(--primary))`,
            opacity: (i / trail.length) * 0.5,
            transform: 'translate(-50%, -50%)',
            pointerEvents: 'none',
            zIndex: 999997,
            animation: 'trail-fade 0.5s ease forwards',
          }}
        />
      ))}
      {/* Main cursor */}
      <div
        ref={cursorRef}
        style={{
          position: 'fixed',
          left: pos.x,
          top: pos.y,
          pointerEvents: 'none',
          zIndex: 999999,
        }}
      >
        {getCursorShape()}
      </div>
    </>
  );
}
