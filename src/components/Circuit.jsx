// The agent's diagram. Each wire and block lists the steps (0 to 4) during which it lights up.
const WIRES = [
  { on: [0], d: 'M320 60 V180', pads: [[320, 60], [320, 180]] },
  { on: [1], d: 'M168 220 H220', pads: [[168, 220], [220, 220]] },
  { on: [2], d: 'M420 220 H460 M460 120 V330 M460 120 H496 M460 190 H496 M460 260 H496 M460 330 H496', pads: [[420, 220], [496, 120], [496, 190], [496, 260], [496, 330]] },
  { on: [3], d: 'M560 352 V420 H400 M320 396 V260', pads: [[560, 352], [400, 420], [320, 396], [320, 260]] },
  { on: [4], d: 'M220 246 H192 V420 H168', pads: [[220, 246], [168, 420]] }
];

const NODES = [
  { on: [0], x: 240, y: 12, w: 160, h: 48, ty: 42, label: 'Objectif' },
  { on: [1, 2, 4], x: 220, y: 180, w: 200, h: 80, ty: 214, label: 'Modèle de langage', sy: 238, sub: 'Claude, OpenAI…' },
  { on: [1], x: 16, y: 192, w: 152, h: 56, ty: 215, label: 'Mémoire', sy: 236, sub: 'documents, RAG' },
  { on: [2], x: 496, y: 98, w: 128, h: 44, ty: 126, label: 'E-mail' },
  { on: [2], x: 496, y: 168, w: 128, h: 44, ty: 196, label: 'Base de données', small: true },
  { on: [2], x: 496, y: 238, w: 128, h: 44, ty: 266, label: 'API, MCP' },
  { on: [2], x: 496, y: 308, w: 128, h: 44, ty: 336, label: 'GitHub' },
  { on: [3], x: 240, y: 396, w: 160, h: 48, ty: 426, label: 'Observation' },
  { on: [4], x: 16, y: 396, w: 152, h: 48, ty: 426, label: 'Réponse' }
];

export default function Circuit({ step }) {
  const lit = on => (step === -1 || on.includes(step) ? ' on' : '');
  return (
    <svg id="circuit" viewBox="0 0 640 470" role="img" aria-label="Schéma d’un agent : l’objectif arrive au modèle de langage, qui consulte sa mémoire, agit avec des outils, observe le résultat puis rend une réponse.">
      {WIRES.map(w => (
        <g key={w.d} className={'wire' + lit(w.on)}>
          <path d={w.d} />
          <path className="sig" d={w.d} />
          {w.pads.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="4" />)}
        </g>
      ))}
      {NODES.map(n => (
        <g key={n.label} className={'node' + lit(n.on)}>
          <rect x={n.x} y={n.y} width={n.w} height={n.h} rx="3" />
          <text x={n.x + n.w / 2} y={n.ty} style={n.small ? { fontSize: 15 } : undefined}>{n.label}</text>
          {n.sub && <text className="sub" x={n.x + n.w / 2} y={n.sy}>{n.sub}</text>}
        </g>
      ))}
    </svg>
  );
}
