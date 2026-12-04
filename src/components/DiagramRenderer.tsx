import type { BarsDiagram, GaugeDiagram, ResultDiagram, ShapeDiagram } from '../core/types';

const MINT = '#4fb3a4';
const MINT_DARK = '#3e9e90';
const INK = '#1d3a35';
const MUTED = '#7d8f8b';

/** 几何图形：画轮廓 + 标注尺寸，体现数形结合 */
function ShapeFigure({ diagram }: { diagram: ShapeDiagram }) {
  const { shape, dims } = diagram;
  const w = 620;
  const h = 300;
  const cx = w / 2;
  const cy = h / 2 - 6;
  const stroke = MINT;
  const fill = 'rgba(79, 179, 164, 0.14)';
  const label = (text: string, x: number, y: number, key: string) => (
    <text key={key} x={x} y={y} textAnchor="middle" fontSize="13" fill={INK} fontWeight="500">{text}</text>
  );
  const fmt = (v: number) => (Math.round(v * 100) / 100).toString();

  let figure: React.ReactNode = null;

  if (shape === 'square') {
    const s = 130;
    figure = (
      <g>
        <rect x={cx - s / 2} y={cy - s / 2} width={s} height={s} rx="6" fill={fill} stroke={stroke} strokeWidth="2.5" />
        {label(`边长 ${fmt(dims.a ?? 0)}`, cx, cy - s / 2 - 12, 'a')}
      </g>
    );
  } else if (shape === 'rectangle') {
    const rw = 210;
    const rh = 120;
    figure = (
      <g>
        <rect x={cx - rw / 2} y={cy - rh / 2} width={rw} height={rh} rx="6" fill={fill} stroke={stroke} strokeWidth="2.5" />
        {label(`长 ${fmt(dims.a ?? 0)}`, cx, cy - rh / 2 - 12, 'a')}
        {label(`宽 ${fmt(dims.b ?? 0)}`, cx + rw / 2 + 40, cy + 4, 'b')}
      </g>
    );
  } else if (shape === 'circle') {
    const r = 105;
    figure = (
      <g>
        <circle cx={cx} cy={cy} r={r} fill={fill} stroke={stroke} strokeWidth="2.5" />
        <line x1={cx} y1={cy} x2={cx + r} y2={cy} stroke={MINT_DARK} strokeWidth="2" strokeDasharray="5 4" />
        {label(`r = ${fmt(dims.r ?? 0)}`, cx + r / 2, cy - 10, 'r')}
      </g>
    );
  } else if (shape === 'triangle') {
    const pts = `${cx},${cy - 105} ${cx - 130},${cy + 85} ${cx + 130},${cy + 85}`;
    figure = (
      <g>
        <polygon points={pts} fill={fill} stroke={stroke} strokeWidth="2.5" strokeLinejoin="round" />
        {label(`a = ${fmt(dims.a ?? 0)}`, cx - 132, cy + 20, 'a')}
        {label(`b = ${fmt(dims.b ?? 0)}`, cx + 132, cy + 20, 'b')}
        {label(`c = ${fmt(dims.c ?? 0)}`, cx, cy + 106, 'c')}
        {label(`h = ${fmt(dims.h ?? 0)}`, cx + 18, cy - 28, 'h')}
      </g>
    );
  } else if (shape === 'trapezoid') {
    const top = 120;
    const bottom = 220;
    const th = 110;
    const pts = `${cx - top / 2},${cy - th / 2} ${cx + top / 2},${cy - th / 2} ${cx + bottom / 2},${cy + th / 2} ${cx - bottom / 2},${cy + th / 2}`;
    figure = (
      <g>
        <polygon points={pts} fill={fill} stroke={stroke} strokeWidth="2.5" strokeLinejoin="round" />
        {label(`上底 ${fmt(dims.a ?? 0)}`, cx, cy - th / 2 - 12, 'a')}
        {label(`下底 ${fmt(dims.b ?? 0)}`, cx, cy + th / 2 + 22, 'b')}
        {label(`高 ${fmt(dims.h ?? 0)}`, cx + 6, cy + 4, 'h')}
      </g>
    );
  } else if (shape === 'ellipse') {
    const rx = 150;
    const ry = 90;
    figure = (
      <g>
        <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={fill} stroke={stroke} strokeWidth="2.5" />
        <line x1={cx - rx} y1={cy} x2={cx + rx} y2={cy} stroke={MINT_DARK} strokeWidth="1.6" strokeDasharray="5 4" />
        <line x1={cx} y1={cy - ry} x2={cx} y2={cy + ry} stroke={MINT_DARK} strokeWidth="1.6" strokeDasharray="5 4" />
        {label(`a = ${fmt(dims.a ?? 0)}`, cx + rx / 2 + 14, cy - 10, 'a')}
        {label(`b = ${fmt(dims.b ?? 0)}`, cx + 12, cy - ry / 2, 'b')}
      </g>
    );
  } else if (shape === 'sector') {
    const r = 115;
    const angle = Math.min(Math.max(dims.angle ?? 90, 5), 355);
    const rad = (angle * Math.PI) / 180;
    const x0 = cx - r * 0.35;
    const y0 = cy + 40;
    const x1 = x0 + r * Math.cos(-Math.PI / 2);
    const y1 = y0 + r * Math.sin(-Math.PI / 2);
    const x2 = x0 + r * Math.cos(-Math.PI / 2 + rad);
    const y2 = y0 + r * Math.sin(-Math.PI / 2 + rad);
    const large = angle > 180 ? 1 : 0;
    figure = (
      <g>
        <path d={`M ${x0} ${y0} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z`} fill={fill} stroke={stroke} strokeWidth="2.5" strokeLinejoin="round" />
        {label(`r = ${fmt(dims.r ?? 0)}`, x0 + (x1 - x0) / 2 - 32, y0 + (y1 - y0) / 2, 'r')}
        {label(`${fmt(dims.angle ?? 0)}°`, x0, y0 + 22, 'angle')}
      </g>
    );
  } else if (shape === 'cube') {
    const s = 110;
    const d = 38;
    figure = (
      <g>
        <polygon points={`${cx - s / 2},${cy - s / 2} ${cx + s / 2},${cy - s / 2} ${cx + s / 2},${cy + s / 2} ${cx - s / 2},${cy + s / 2}`} fill={fill} stroke={stroke} strokeWidth="2.5" />
        <polygon points={`${cx - s / 2},${cy - s / 2} ${cx - s / 2 + d},${cy - s / 2 - d} ${cx + s / 2 + d},${cy - s / 2 - d} ${cx + s / 2},${cy - s / 2}`} fill="rgba(79,179,164,0.22)" stroke={stroke} strokeWidth="2" />
        <polygon points={`${cx + s / 2},${cy - s / 2} ${cx + s / 2 + d},${cy - s / 2 - d} ${cx + s / 2 + d},${cy + s / 2 - d} ${cx + s / 2},${cy + s / 2}`} fill="rgba(79,179,164,0.30)" stroke={stroke} strokeWidth="2" />
        {label(`棱长 ${fmt(dims.a ?? 0)}`, cx, cy + s / 2 + 26, 'a')}
      </g>
    );
  } else if (shape === 'cuboid') {
    const rw = 170;
    const rh = 100;
    const d = 34;
    figure = (
      <g>
        <rect x={cx - rw / 2} y={cy - rh / 2 + 12} width={rw} height={rh} rx="4" fill={fill} stroke={stroke} strokeWidth="2.5" />
        <polygon points={`${cx - rw / 2},${cy - rh / 2 + 12} ${cx - rw / 2 + d},${cy - rh / 2 - d + 12} ${cx + rw / 2 + d},${cy - rh / 2 - d + 12} ${cx + rw / 2},${cy - rh / 2 + 12}`} fill="rgba(79,179,164,0.22)" stroke={stroke} strokeWidth="2" />
        <polygon points={`${cx + rw / 2},${cy - rh / 2 + 12} ${cx + rw / 2 + d},${cy - rh / 2 - d + 12} ${cx + rw / 2 + d},${cy + rh / 2 - d + 12} ${cx + rw / 2},${cy + rh / 2 + 12}`} fill="rgba(79,179,164,0.30)" stroke={stroke} strokeWidth="2" />
        {label(`长 ${fmt(dims.a ?? 0)}`, cx, cy + rh / 2 + 34, 'a')}
        {label(`宽 ${fmt(dims.b ?? 0)}`, cx + rw / 2 + 42, cy + 8, 'b')}
        {label(`高 ${fmt(dims.c ?? 0)}`, cx - rw / 2 - 26, cy + 2, 'c')}
      </g>
    );
  } else if (shape === 'cylinder') {
    const r = 78;
    const hh = 130;
    const ry = 24;
    figure = (
      <g>
        <rect x={cx - r} y={cy - hh / 2} width={r * 2} height={hh} fill={fill} stroke={stroke} strokeWidth="2.5" />
        <ellipse cx={cx} cy={cy - hh / 2} rx={r} ry={ry} fill="rgba(79,179,164,0.22)" stroke={stroke} strokeWidth="2.5" />
        <ellipse cx={cx} cy={cy + hh / 2} rx={r} ry={ry} fill="rgba(79,179,164,0.30)" stroke={stroke} strokeWidth="2.5" />
        {label(`r = ${fmt(dims.r ?? 0)}`, cx, cy - hh / 2 - 18, 'r')}
        {label(`h = ${fmt(dims.h ?? 0)}`, cx + r + 36, cy, 'h')}
      </g>
    );
  } else if (shape === 'cone') {
    const r = 95;
    const hh = 135;
    const ry = 24;
    figure = (
      <g>
        <polygon points={`${cx},${cy - hh / 2} ${cx - r},${cy + hh / 2} ${cx + r},${cy + hh / 2}`} fill={fill} stroke={stroke} strokeWidth="2.5" strokeLinejoin="round" />
        <ellipse cx={cx} cy={cy + hh / 2} rx={r} ry={ry} fill="rgba(79,179,164,0.30)" stroke={stroke} strokeWidth="2.5" />
        {label(`r = ${fmt(dims.r ?? 0)}`, cx, cy + hh / 2 + 38, 'r')}
        {label(`h = ${fmt(dims.h ?? 0)}`, cx + r + 30, cy + 4, 'h')}
      </g>
    );
  } else {
    // sphere
    const r = 105;
    figure = (
      <g>
        <circle cx={cx} cy={cy} r={r} fill={fill} stroke={stroke} strokeWidth="2.5" />
        <ellipse cx={cx} cy={cy} rx={r} ry={r * 0.32} fill="none" stroke={MINT_DARK} strokeWidth="1.6" strokeDasharray="5 4" />
        <line x1={cx} y1={cy - r} x2={cx} y2={cy + r} stroke={MINT_DARK} strokeWidth="1.6" strokeDasharray="5 4" />
        {label(`r = ${fmt(dims.r ?? 0)}`, cx + r / 2 + 10, cy - r / 2, 'r')}
      </g>
    );
  }

  return (
    <div className="glass p-4">
      <h3 className="mb-2 text-sm font-medium text-[#1d3a35]">{diagram.title}</h3>
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full" role="img" aria-label={diagram.title}>{figure}</svg>
      {diagram.caption ? <div className="mt-1 text-center text-xs text-[#7d8f8b]">{diagram.caption}</div> : null}
    </div>
  );
}

/** 区间仪表：半环 + 分区刻度 + 指针 */
function GaugeFigure({ diagram }: { diagram: GaugeDiagram }) {
  const w = 620;
  const h = 260;
  const cx = w / 2;
  const cy = 205;
  const radius = 155;
  const thickness = 30;
  const { min, max, value, zones } = diagram;
  const clamp = Math.min(Math.max(value, min), max);
  const ratio = (clamp - min) / (max - min || 1);
  const angleOf = (t: number) => Math.PI * (1 - t);

  const arcPath = (from: number, to: number) => {
    const a0 = angleOf((from - min) / (max - min || 1));
    const a1 = angleOf((to - min) / (max - min || 1));
    const x0 = cx + radius * Math.cos(a0);
    const y0 = cy - radius * Math.sin(a0);
    const x1 = cx + radius * Math.cos(a1);
    const y1 = cy - radius * Math.sin(a1);
    const large = Math.abs(a1 - a0) > Math.PI ? 1 : 0;
    return `M ${x0} ${y0} A ${radius} ${radius} 0 ${large} 1 ${x1} ${y1}`;
  };

  const pointerAngle = angleOf(ratio);
  const px = cx + (radius - thickness / 2 - 6) * Math.cos(pointerAngle);
  const py = cy - (radius - thickness / 2 - 6) * Math.sin(pointerAngle);

  return (
    <div className="glass p-4">
      <h3 className="mb-2 text-sm font-medium text-[#1d3a35]">{diagram.title}</h3>
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full" role="img" aria-label={diagram.title}>
        {zones.map((zone) => (
          <path
            key={zone.label}
            d={arcPath(Math.max(zone.from, min), Math.min(zone.to, max))}
            fill="none"
            stroke={zone.color}
            strokeWidth={thickness}
            strokeLinecap="butt"
            opacity="0.85"
          />
        ))}
        <circle cx={cx} cy={cy} r={radius - thickness / 2 - 6} fill="none" stroke="#d8e8e3" strokeWidth="1" />
        <line x1={cx} y1={cy} x2={px} y2={py} stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
        <circle cx={cx} cy={cy} r="8" fill={INK} />
        <text x={cx} y={cy - 52} textAnchor="middle" fontSize="30" fontWeight="600" fill={INK}>{diagram.valueText}</text>
        {diagram.unit ? <text x={cx} y={cy - 26} textAnchor="middle" fontSize="13" fill={MUTED}>{diagram.unit}</text> : null}
        {zones.map((zone, index) => {
          const t = (zone.from + Math.min(zone.to, max)) / 2;
          const a = angleOf((t - min) / (max - min || 1));
          const lx = cx + (radius + 20) * Math.cos(a);
          const ly = cy - (radius + 20) * Math.sin(a);
          return (
            <text key={`z-${zone.label}-${index}`} x={lx} y={ly} textAnchor="middle" fontSize="11" fill={MUTED}>{zone.label}</text>
          );
        })}
      </svg>
    </div>
  );
}

/** 对比条形图 */
function BarsFigure({ diagram }: { diagram: BarsDiagram }) {
  const max = Math.max(...diagram.items.map((item) => item.value), 1);
  return (
    <div className="glass p-4">
      <h3 className="mb-3 text-sm font-medium text-[#1d3a35]">{diagram.title}</h3>
      <div className="space-y-3">
        {diagram.items.map((item, index) => (
          <div key={`${item.label}-${index}`}>
            <div className="mb-1 flex items-center justify-between text-xs">
              <span className="text-[#23413c]">{item.label}</span>
              <span className="tabular-nums text-[#7d8f8b]">{item.valueText ?? item.value}{diagram.unit ?? ''}</span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-white/70">
              <div
                className="h-full rounded-full"
                style={{ width: `${Math.max(2, (item.value / max) * 100)}%`, background: item.color ?? (index === 0 ? 'linear-gradient(90deg,#4fb3a4,#7fa9e0)' : '#b8d8d1') }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function DiagramRenderer({ diagrams }: { diagrams: ResultDiagram[] }) {
  return (
    <div className="space-y-4">
      {diagrams.map((diagram, index) => {
        const key = `${diagram.kind}-${diagram.title}-${index}`;
        if (diagram.kind === 'shape') return <ShapeFigure key={key} diagram={diagram} />;
        if (diagram.kind === 'gauge') return <GaugeFigure key={key} diagram={diagram} />;
        return <BarsFigure key={key} diagram={diagram} />;
      })}
    </div>
  );
}
