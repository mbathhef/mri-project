import { useLayoutEffect, useRef, useState } from 'react'

/* Series colors, validated (dataviz validate_palette.js, dark mode, surface #0e1117, all pairs):
   lightness band, chroma, CVD separation, normal-vision floor and contrast all PASS.
   Same hue roles as the notebook figures: blue = nondemented, orange = converted, red = demented. */
export const GROUPS = {
  nondemented: { label: 'Nondemented', color: '#4f95f0', shape: 'circle' },
  converted: { label: 'Converted', color: '#d28e05', shape: 'diamond' },
  demented: { label: 'Demented', color: '#e5484d', shape: 'triangle' },
}

function useWidth() {
  const ref = useRef(null)
  const [w, setW] = useState(800)
  useLayoutEffect(() => {
    if (!ref.current) return
    setW(Math.max(280, ref.current.getBoundingClientRect().width))
    const ro = new ResizeObserver(([e]) => setW(Math.max(280, e.contentRect.width)))
    ro.observe(ref.current)
    return () => ro.disconnect()
  }, [])
  return [ref, w]
}

function niceTicks(min, max, count = 6) {
  const span = max - min || 1
  const step0 = span / count
  const mag = Math.pow(10, Math.floor(Math.log10(step0)))
  const err = step0 / mag
  const step = (err >= 7.5 ? 10 : err >= 3.5 ? 5 : err >= 1.5 ? 2 : 1) * mag
  const start = Math.ceil(min / step) * step
  const ticks = []
  for (let v = start; v <= max + step * 1e-9; v += step) ticks.push(+v.toFixed(10))
  return ticks
}

const fmt = (v, d = 2) => (Math.abs(v) >= 100 ? v.toFixed(0) : v.toFixed(d))

export function Marker({ shape, x, y, r, color, stroke = 'var(--chart-surface)', opacity = 0.75, sw = 1 }) {
  const common = { fill: color, fillOpacity: opacity, stroke, strokeWidth: sw }
  if (shape === 'diamond') {
    const s = r * 1.25
    return <path d={`M${x},${y - s}L${x + s},${y}L${x},${y + s}L${x - s},${y}Z`} {...common} />
  }
  if (shape === 'triangle') {
    const s = r * 1.3
    return <path d={`M${x},${y - s}L${x + s * 0.95},${y + s * 0.7}L${x - s * 0.95},${y + s * 0.7}Z`} {...common} />
  }
  return <circle cx={x} cy={y} r={r} {...common} />
}

function LegendSwatch({ item }) {
  if (item.kind === 'band')
    return (
      <svg width="26" height="14" aria-hidden>
        <rect x="1" y="1" width="24" height="12" rx="2" fill={item.color} fillOpacity={item.opacity ?? 0.2} stroke={item.color} strokeOpacity="0.6" strokeDasharray="3 2" />
      </svg>
    )
  if (item.kind === 'line')
    return (
      <svg width="26" height="12" aria-hidden>
        <line x1="1" y1="6" x2="25" y2="6" stroke={item.color} strokeWidth="2.5" strokeDasharray={item.dashed ? '5 4' : undefined} />
      </svg>
    )
  return (
    <svg width="14" height="14" aria-hidden>
      <Marker shape={item.shape} x={7} y={7} r={4.2} color={item.color} opacity={0.9} />
    </svg>
  )
}

/**
 * Scatter of points by group + fitted curves.
 * points: [{x, y, group, meta:{...}}]; curves: [{key,label,color,dashed,pts:[[x,y]...]}]
 * bands (optional, drawn under the points): [{key,label,color,opacity,lo:[[x,y]...],hi:[[x,y]...]}]
 */
export function ScatterFitChart({ points, curves, groups, xLabel, yLabel, height = 440, xDomain, bands = [] }) {
  const [ref, width] = useWidth()
  const [hidden, setHidden] = useState({})
  const [hover, setHover] = useState(null)
  const m = { t: 14, r: 20, b: 50, l: 66 }
  const iw = width - m.l - m.r
  const ih = height - m.t - m.b

  const visible = points.filter((p) => !hidden[p.group])
  const allY = [...points.map((p) => p.y), ...curves.flatMap((c) => c.pts.map((q) => q[1]))]
  const allX = [...points.map((p) => p.x), ...curves.flatMap((c) => c.pts.map((q) => q[0]))]
  const [x0, x1] = xDomain || [Math.floor(Math.min(...allX) / 5) * 5, Math.ceil(Math.max(...allX) / 5) * 5]
  const ypad = (Math.max(...allY) - Math.min(...allY)) * 0.05
  const y0 = Math.min(...allY) - ypad
  const y1 = Math.max(...allY) + ypad
  const sx = (v) => m.l + ((v - x0) / (x1 - x0)) * iw
  const sy = (v) => m.t + ih - ((v - y0) / (y1 - y0)) * ih
  const xt = niceTicks(x0, x1, Math.max(4, Math.min(10, Math.round(iw / 80))))
  const ytFinal = niceTicks(y0, y1, 6)
  const step = ytFinal.length > 1 ? ytFinal[1] - ytFinal[0] : 1

  const onMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const mx = e.clientX - rect.left
    const my = e.clientY - rect.top
    let best = null
    let bd = 14 * 14
    for (const p of visible) {
      const dx = sx(p.x) - mx
      const dy = sy(p.y) - my
      const d = dx * dx + dy * dy
      if (d < bd) {
        bd = d
        best = p
      }
    }
    setHover(best)
  }

  const legend = [
    ...Object.entries(groups).map(([k, g]) => ({ key: k, ...g, kind: 'point' })),
    ...curves.map((c) => ({ ...c, kind: 'line' })),
    ...bands.filter((b) => b.label).map((b) => ({ ...b, kind: 'band' })),
  ]

  return (
    <div className="chart" ref={ref}>
      <div className="chart-legend">
        {legend.map((item) =>
          item.kind === 'point' ? (
            <button
              key={item.key}
              className={`legend-item toggle ${hidden[item.key] ? 'off' : ''}`}
              onClick={() => setHidden((h) => ({ ...h, [item.key]: !h[item.key] }))}
              aria-pressed={!hidden[item.key]}
              title="Click to show or hide"
            >
              <LegendSwatch item={item} />
              {item.label}
              {item.count != null && <span className="legend-n">{item.count}</span>}
            </button>
          ) : (
            <span key={item.key} className="legend-item">
              <LegendSwatch item={item} />
              {item.label}
            </span>
          )
        )}
      </div>
      <svg width={width} height={height} onMouseMove={onMove} onMouseLeave={() => setHover(null)} role="img" aria-label={`${yLabel} vs ${xLabel}`}>
        <rect x={m.l} y={m.t} width={iw} height={ih} fill="var(--chart-surface)" rx="6" />
        {ytFinal.map((t) => (
          <g key={`y${t}`}>
            <line x1={m.l} x2={m.l + iw} y1={sy(t)} y2={sy(t)} className="grid" />
            <text x={m.l - 8} y={sy(t)} className="tick" textAnchor="end" dominantBaseline="middle">
              {fmt(t, step < 0.5 ? 1 : 0)}
            </text>
          </g>
        ))}
        {xt.map((t) => (
          <g key={`x${t}`}>
            <line x1={sx(t)} x2={sx(t)} y1={m.t} y2={m.t + ih} className="grid" />
            <text x={sx(t)} y={m.t + ih + 18} className="tick" textAnchor="middle">
              {t}
            </text>
          </g>
        ))}
        <text x={m.l + iw / 2} y={height - 8} className="axis-label" textAnchor="middle">
          {xLabel}
        </text>
        <text transform={`translate(16 ${m.t + ih / 2}) rotate(-90)`} className="axis-label" textAnchor="middle">
          {yLabel}
        </text>
        <defs>
          <clipPath id="plot-clip">
            <rect x={m.l} y={m.t} width={iw} height={ih} />
          </clipPath>
        </defs>
        <g clipPath="url(#plot-clip)">
          {bands.map((b) => {
            const top = b.hi.map(([x, y]) => `${sx(x)},${sy(y)}`)
            const bottom = [...b.lo].reverse().map(([x, y]) => `${sx(x)},${sy(y)}`)
            const edge = (pts) => pts.map(([x, y]) => `${sx(x)},${sy(y)}`).join(' ')
            return (
              <g key={b.key}>
                <polygon points={[...top, ...bottom].join(' ')} fill={b.color} fillOpacity={b.opacity ?? 0.2} />
                <polyline points={edge(b.hi)} fill="none" stroke={b.color} strokeOpacity="0.55" strokeWidth="1" strokeDasharray="4 3" />
                <polyline points={edge(b.lo)} fill="none" stroke={b.color} strokeOpacity="0.55" strokeWidth="1" strokeDasharray="4 3" />
              </g>
            )
          })}
          {visible.map((p, i) => (
            <Marker key={i} shape={groups[p.group].shape} x={sx(p.x)} y={sy(p.y)} r={4} color={groups[p.group].color} opacity={0.55} />
          ))}
          {curves.map((c) => (
            <g key={c.key}>
              <polyline
                points={c.pts.map(([x, y]) => `${sx(x)},${sy(y)}`).join(' ')}
                fill="none"
                stroke="var(--chart-surface)"
                strokeWidth="6"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              <polyline
                points={c.pts.map(([x, y]) => `${sx(x)},${sy(y)}`).join(' ')}
                fill="none"
                stroke={c.color}
                strokeWidth="2.5"
                strokeDasharray={c.dashed ? '7 5' : undefined}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            </g>
          ))}
          {hover && (
            <Marker shape={groups[hover.group].shape} x={sx(hover.x)} y={sy(hover.y)} r={6.5} color={groups[hover.group].color} opacity={1} stroke="#fff" sw={1.5} />
          )}
        </g>
      </svg>
      {hover && (
        <div
          className="chart-tip"
          style={{
            left: Math.min(sx(hover.x) + 14, width - 230),
            top: Math.max(sy(hover.y) - 20, 40),
          }}
        >
          <div className="tip-title">
            <svg width="12" height="12" aria-hidden>
              <Marker shape={groups[hover.group].shape} x={6} y={6} r={3.8} color={groups[hover.group].color} opacity={1} />
            </svg>
            {hover.meta.id}
          </div>
          <div className="tip-row"><span>Group</span><b>{groups[hover.group].label}</b></div>
          <div className="tip-row"><span>Age</span><b>{hover.x.toFixed(1)} y</b></div>
          <div className="tip-row"><span>Volume / eTIV</span><b>{hover.y.toFixed(hover.y < 10 ? 3 : 2)}</b></div>
          {hover.meta.cdr != null && <div className="tip-row"><span>CDR</span><b>{hover.meta.cdr}</b></div>}
          {hover.meta.visit != null && <div className="tip-row"><span>Visit</span><b>{hover.meta.visit}</b></div>}
          {hover.meta.z != null && (
            <div className="tip-row">
              <span>z vs. healthy curve</span>
              <b>
                {hover.meta.z >= 0 ? '+' : '−'}
                {Math.abs(hover.meta.z).toFixed(2)}
              </b>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

/**
 * Horizontal bar chart (one or more series) with a zero baseline.
 * categories: [string]; series: [{key,label,color,values:[number]}]
 */
export function HBarChart({ categories, series, unit = '', domain, height, decimals = 2, ariaLabel }) {
  const [ref, width] = useWidth()
  const [hover, setHover] = useState(null)
  const barH = 16
  const gap = 2
  const groupH = series.length * barH + (series.length - 1) * gap
  const rowH = groupH + 18
  const all = series.flatMap((s) => s.values)
  // fixed pixel room for value labels on each side that has bars pointing that way
  const LABEL = 52
  const m = { t: 8, r: 14 + (Math.max(...all) > 0 ? LABEL : 0), b: 34, l: (width < 480 ? 92 : 104) + (Math.min(...all) < 0 ? LABEL : 0) }
  const h = height || m.t + m.b + categories.length * rowH
  const iw = width - m.l - m.r
  const [r0, r1] = domain || [Math.min(0, ...all), Math.max(0, ...all)]
  const ticks = niceTicks(r0, r1, Math.max(3, Math.round(iw / 70)))
  const lo = Math.min(r0, ticks[0])
  const hi = Math.max(r1, ticks[ticks.length - 1])
  const sx = (v) => m.l + ((v - lo) / (hi - lo)) * iw
  const zero = sx(0)

  // bar path with 4px rounding on the data end only (baseline end stays square)
  const bar = (x0, x1, y) => {
    const r = Math.min(4, Math.abs(x1 - x0))
    if (x1 >= x0)
      return `M${x0},${y}H${x1 - r}Q${x1},${y} ${x1},${y + r}V${y + barH - r}Q${x1},${y + barH} ${x1 - r},${y + barH}H${x0}Z`
    return `M${x0},${y}H${x1 + r}Q${x1},${y} ${x1},${y + r}V${y + barH - r}Q${x1},${y + barH} ${x1 + r},${y + barH}H${x0}Z`
  }

  return (
    <div className="chart" ref={ref}>
      {series.length > 1 && (
        <div className="chart-legend">
          {series.map((s) => (
            <span key={s.key} className="legend-item">
              <svg width="14" height="14" aria-hidden><rect x="1" y="2" width="12" height="10" rx="2" fill={s.color} /></svg>
              {s.label}
            </span>
          ))}
        </div>
      )}
      <svg width={width} height={h} role="img" aria-label={ariaLabel}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={sx(t)} x2={sx(t)} y1={m.t} y2={h - m.b} className="grid" />
            <text x={sx(t)} y={h - m.b + 18} className="tick" textAnchor="middle">
              {t}
              {unit}
            </text>
          </g>
        ))}
        {categories.map((c, ci) => {
          const gy = m.t + ci * rowH + 9
          return (
            <g key={c}>
              <text x={m.l - 10 - (Math.min(...all) < 0 ? LABEL : 0)} y={gy + groupH / 2} className="cat-label" textAnchor="end" dominantBaseline="middle">
                {c}
              </text>
              {series.map((s, si) => {
                const v = s.values[ci]
                const y = gy + si * (barH + gap)
                const isHover = hover && hover.ci === ci && hover.si === si
                return (
                  <g key={s.key} onMouseEnter={() => setHover({ ci, si })} onMouseLeave={() => setHover(null)}>
                    <rect x={m.l} y={y - 1} width={iw} height={barH + 2} fill="transparent" />
                    <path d={bar(zero, sx(v), y)} fill={s.color} opacity={hover && !isHover ? 0.55 : 1} />
                    <text
                      x={v < 0 ? sx(v) - 6 : sx(v) + 6}
                      y={y + barH / 2}
                      className="bar-value"
                      textAnchor={v < 0 ? 'end' : 'start'}
                      dominantBaseline="middle"
                    >
                      {v > 0 ? '+' : v < 0 ? '−' : ''}
                      {Math.abs(v).toFixed(decimals)}
                      {unit}
                    </text>
                  </g>
                )
              })}
            </g>
          )
        })}
        <line x1={zero} x2={zero} y1={m.t} y2={h - m.b} className="zero-line" />
      </svg>
      {hover && (
        <div className="chart-tip" style={{ left: Math.min(width - 220, Math.max(0, sx(series[hover.si].values[hover.ci]) - 100)), top: m.t + hover.ci * rowH + 40 }}>
          <div className="tip-title">{categories[hover.ci]}</div>
          <div className="tip-row">
            <span>{series[hover.si].label}</span>
            <b>
              {series[hover.si].values[hover.ci].toFixed(decimals)}
              {unit}
            </b>
          </div>
        </div>
      )}
    </div>
  )
}

export function curvePoints(b, a0, a1, n = 120) {
  const pts = []
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n
    pts.push([a, b[0] + b[1] * a + b[2] * a * a])
  }
  return pts
}
