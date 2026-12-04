import type { CalculationResult, ResultChart } from '../core/types';
import { DiagramRenderer } from './DiagramRenderer';

function LineChart({ chart }: { chart: ResultChart }) {
  const width = 620;
  const height = 190;
  const paddingX = 40;
  const paddingY = 24;
  const values = chart.points.map((point) => point.value);
  const max = Math.max(...values, 0);
  const min = Math.min(...values, 0);
  const range = max - min || 1;
  const stepX = (width - paddingX * 2) / Math.max(1, chart.points.length - 1);
  const coordinates = chart.points.map((point, index) => ({
    x: paddingX + index * stepX,
    y: height - paddingY - ((point.value - min) / range) * (height - paddingY * 2),
  }));
  const path = coordinates
    .map((coordinate, index) => `${index === 0 ? 'M' : 'L'} ${coordinate.x} ${coordinate.y}`)
    .join(' ');
  const areaPath = `${path} L ${coordinates[coordinates.length - 1]?.x ?? paddingX} ${height - paddingY} L ${paddingX} ${height - paddingY} Z`;

  return (
    <div className="glass p-4">
      <h3 className="mb-3 text-sm font-medium text-[#1d3a35]">{chart.title}</h3>
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full" role="img" aria-label={chart.title}>
        <defs>
          <linearGradient id="chartFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4fb3a4" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#4fb3a4" stopOpacity="0" />
          </linearGradient>
        </defs>
        <line x1={paddingX} y1={height - paddingY} x2={width - paddingX} y2={height - paddingY} stroke="#d8e8e3" strokeWidth="1" />
        <path d={areaPath} fill="url(#chartFill)" />
        <path d={path} fill="none" stroke="#4fb3a4" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
        {coordinates.map((coordinate, index) => (
          <g key={chart.points[index].label}>
            <circle cx={coordinate.x} cy={coordinate.y} r="3.5" fill="#fff" stroke="#4fb3a4" strokeWidth="2" />
            <text x={coordinate.x} y={height - 6} textAnchor="middle" fontSize="11" fill="#7d8f8b">
              {chart.points[index].label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export function ResultRenderer({ result }: { result: CalculationResult }) {
  return (
    <div className="space-y-4">
      {result.formula ? (
        <div className="glass p-4">
          <h3 className="mb-2 text-sm font-medium text-[#1d3a35]">📐 计算公式</h3>
          <div className="rounded-xl bg-white/70 px-4 py-3 font-mono text-sm leading-relaxed text-[#1d3a35]">
            {result.formula}
          </div>
        </div>
      ) : null}

      {result.substituted ? (
        <div className="glass p-4">
          <h3 className="mb-2 text-sm font-medium text-[#1d3a35]">🔢 代入数值</h3>
          <div className="rounded-xl border border-[#4fb3a4]/30 bg-[#4fb3a4]/8 px-4 py-3 font-mono text-sm leading-relaxed text-[#23413c]">
            {result.substituted}
          </div>
        </div>
      ) : null}

      {result.steps?.length ? (
        <div className="glass p-4">
          <h3 className="mb-3 text-sm font-medium text-[#1d3a35]">🧮 计算过程</h3>
          <ol className="space-y-2">
            {result.steps.map((step, index) => (
              <li key={index} className="rounded-xl bg-white/70 px-4 py-3">
                {step.label ? (
                  <div className="mb-1 text-xs text-[#7d8f8b]">第 {index + 1} 步 · {step.label}</div>
                ) : (
                  <div className="mb-1 text-xs text-[#7d8f8b]">第 {index + 1} 步</div>
                )}
                <div className="font-mono text-sm text-[#23413c]">{step.expression}</div>
                {step.result ? (
                  <div className="mt-1 font-mono text-sm font-medium text-[#3e9e90]">= {step.result}</div>
                ) : null}
              </li>
            ))}
          </ol>
        </div>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {result.summary.map((item) => (
          <div
            key={item.label}
            className={item.emphasis ? 'gradient-brand rounded-2xl p-4' : 'glass p-4'}
          >
            <div className={item.emphasis ? 'text-xs text-white/80' : 'text-xs text-[#7d8f8b]'}>{item.label}</div>
            <div className={`mt-1 text-lg font-medium tabular-nums ${item.emphasis ? 'text-white' : 'text-[#1d3a35]'}`}>
              {item.value}
            </div>
            {item.hint ? (
              <div className={item.emphasis ? 'mt-1 text-xs text-white/75' : 'mt-1 text-xs text-[#7d8f8b]'}>{item.hint}</div>
            ) : null}
          </div>
        ))}
      </div>

      {result.diagrams?.length ? <DiagramRenderer diagrams={result.diagrams} /> : null}

      {result.chart ? <LineChart chart={result.chart} /> : null}

      {result.table ? (
        <div className="glass p-4">
          <h3 className="mb-3 text-sm font-medium text-[#1d3a35]">{result.table.title}</h3>
          <div className="max-h-80 overflow-auto rounded-xl">
            <table className="w-full text-left text-xs tabular-nums">
              <thead className="table-head sticky top-0">
                <tr>
                  {result.table.columns.map((column) => (
                    <th key={column} className="whitespace-nowrap px-3 py-2 font-medium">{column}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {result.table.rows.map((row, rowIndex) => (
                  <tr key={rowIndex} className="border-t border-white/60">
                    {row.map((cell, cellIndex) => (
                      <td key={cellIndex} className="whitespace-nowrap px-3 py-2 text-[#23413c]">{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {result.notes?.length ? (
        <ul className="space-y-1 rounded-2xl border border-amber-100 bg-amber-50/70 p-4 text-xs leading-relaxed text-amber-900 backdrop-blur-xl">
          {result.notes.map((note) => <li key={note}>· {note}</li>)}
        </ul>
      ) : null}
    </div>
  );
}
