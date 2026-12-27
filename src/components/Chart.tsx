export default function Chart({ series, labels }: { series: { name: string; color: string; values: number[] }[]; labels: string[] }) {
  if (!labels.length) return <p className="text-sm text-gray-500">A evolução aparece após a primeira corrida concluída.</p>;
  const W = 800, H = 280, max = Math.max(1, ...series.flatMap((s) => s.values));
  const x = (i: number) => 40 + (i * (W - 55)) / Math.max(1, labels.length - 1);
  const y = (v: number) => H - 25 - (v / max) * (H - 40);
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
        {[0, 0.25, 0.5, 0.75, 1].map((f) => <g key={f}><line x1={40} x2={W - 10} y1={y(max * f)} y2={y(max * f)} stroke="#2a2e37" /><text x={34} y={y(max * f) + 4} fill="#6b7280" fontSize="11" textAnchor="end">{Math.round(max * f)}</text></g>)}
        {labels.map((l, i) => <text key={i} x={x(i)} y={H - 6} fill="#9ca3af" fontSize="12" textAnchor="middle">{l}</text>)}
        {series.map((s, k) => (
          <g key={s.name}>
            <polyline points={s.values.map((v, i) => `${x(i)},${y(v)}`).join(" ")} fill="none" stroke={s.color} strokeWidth={2.5} strokeDasharray={k % 2 ? "7 3" : undefined} />
            {s.values.map((v, i) => <circle key={i} cx={x(i)} cy={y(v)} r={3} fill={s.color}><title>{`${s.name}: ${v}`}</title></circle>)}
          </g>
        ))}
      </svg>
      <div className="flex flex-wrap gap-3 text-xs">{series.map((s, k) => <span key={s.name} className="flex items-center gap-1"><span className="inline-block w-5 border-t-2" style={{ borderColor: s.color, borderStyle: k % 2 ? "dashed" : "solid" }} />{s.name}</span>)}</div>
    </div>
  );
}
