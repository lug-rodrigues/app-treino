import Svg, { Path, Circle, Rect, Line, G } from 'react-native-svg';
import { FIG } from './data';

const pts = s => s.trim().split(/\s+/).map(p => p.split(',').map(Number));

function Gear({ type, at: [x, y], color }) {
  if (type === 'bar') return <Circle cx={x} cy={y} r={5} fill={color} />;
  if (type === 'db') return <Rect x={x - 5} y={y - 2.5} width={10} height={5} rx={1.5} fill={color} />;
  if (type === 'h') return <Circle cx={x} cy={y} r={2.5} fill={color} />;
  return null;
}

function Pose({ s, gear, stroke, gearColor, head, ghost }) {
  const [main, extra] = s.split('/');
  const [H, N, P, E, W, K, A] = pts(main);
  let d = `M${N}L${P}M${N}L${E}L${W}M${P}L${K}L${A}`;
  let second = null;
  if (extra) {
    const [e, w, k, a] = pts(extra);
    d += `M${N}L${e}L${w}M${P}L${k}L${a}`;
    second = w;
  }
  return (
    <G opacity={ghost ? 0.5 : 1}>
      <Path d={d} stroke={stroke} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" fill="none"
        strokeDasharray={ghost ? '3 3' : undefined} />
      <Circle cx={H[0]} cy={H[1]} r={6} fill={head} stroke={stroke} strokeWidth={3.5}
        strokeDasharray={ghost ? '3 3' : undefined} />
      <Gear type={gear} at={W} color={gearColor} />
      {second && <Gear type={gear} at={second} color={gearColor} />}
    </G>
  );
}

export default function Figure({ name, gear, size = 104, c }) {
  const f0 = FIG[name];
  if (!f0) return null;
  // "gear" troca o que vai na mão (ex.: o mesmo supino com halteres em vez de barra).
  const f = gear === undefined ? f0 : { ...f0, g: gear };
  return (
    <Svg width={size} height={size} viewBox="0 -14 120 122" style={{ backgroundColor: c.soft, borderRadius: 10 }}>
      <Line x1={0} y1={104} x2={120} y2={104} stroke={c.mute} strokeWidth={1.5} />
      {(f.p || []).map(([t, a, b, cc, d], i) =>
        t === 'r'
          ? <Rect key={i} x={a} y={b} width={cc} height={d} rx={1.5} fill={c.line} />
          : <Line key={i} x1={a} y1={b} x2={cc} y2={d} stroke={c.mute} strokeWidth={t === 'l' ? 3 : 1} strokeLinecap="round" />
      )}
      {f.e && <Pose s={f.s} gear={f.g} stroke={c.mute} gearColor={c.mute} head={c.soft} ghost />}
      <Pose s={f.e || f.s} gear={f.g} stroke={c.ink} gearColor={c.red} head={c.soft} />
    </Svg>
  );
}
