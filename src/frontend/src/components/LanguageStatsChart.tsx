import React, { useEffect, useMemo, useState } from 'react';
import { githubService, GitHubLanguageStats } from '../api/githubService';

interface LanguageStatsChartProps {
  languageName: string;
  gitHubAlias?: string;
}

const CHART_W = 860;
const CHART_H = 360;
const PAD = { top: 28, right: 24, bottom: 48, left: 68 };

function buildSmoothPath(pts: [number, number][]): string {
  if (pts.length === 0) return '';
  if (pts.length === 1) return `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const cp1x = p1[0] + (p2[0] - p0[0]) / 6;
    const cp1y = p1[1] + (p2[1] - p0[1]) / 6;
    const cp2x = p2[0] - (p3[0] - p1[0]) / 6;
    const cp2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
}

function formatCompact(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(n >= 10_000 ? 0 : 1)}k`;
  return String(Math.round(n));
}

const LanguageStatsChart: React.FC<LanguageStatsChartProps> = ({
  languageName,
  gitHubAlias,
}) => {
  const [stats, setStats] = useState<GitHubLanguageStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    githubService
      .getLanguageStats(languageName, gitHubAlias)
      .then(data => {
        if (cancelled) return;
        setStats(data.filter(s => s.additions > 0 || s.deletions > 0));
      })
      .catch(err => console.error('Error loading language stats:', err))
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [languageName, gitHubAlias]);

  const geometry = useMemo(() => {
    if (stats.length === 0) return null;
    const plotW = CHART_W - PAD.left - PAD.right;
    const plotH = CHART_H - PAD.top - PAD.bottom;
    const times = stats.map(s => new Date(s.date).getTime());
    const minT = Math.min(...times);
    const maxT = Math.max(...times);
    const spanT = Math.max(1, maxT - minT);
    const maxY = Math.max(
      10,
      ...stats.map(s => Math.max(s.additions, s.deletions))
    );
    const niceMaxY = Math.ceil(maxY * 1.1);

    const xOf = (t: number) =>
      stats.length === 1
        ? PAD.left + plotW / 2
        : PAD.left + ((t - minT) / spanT) * plotW;
    const yOf = (v: number) => PAD.top + plotH - (v / niceMaxY) * plotH;

    const addPts: [number, number][] = stats.map((s, i) => [
      xOf(times[i]),
      yOf(s.additions),
    ]);
    const delPts: [number, number][] = stats.map((s, i) => [
      xOf(times[i]),
      yOf(s.deletions),
    ]);

    const yTicks = [0, 0.25, 0.5, 0.75, 1].map(f => ({
      val: Math.round(niceMaxY * f),
      y: yOf(niceMaxY * f),
    }));

    const xTickCount = Math.min(6, stats.length);
    const xTicks = Array.from({ length: xTickCount }, (_, i) => {
      const ratio = xTickCount === 1 ? 0.5 : i / (xTickCount - 1);
      const t = minT + spanT * ratio;
      return {
        label: new Date(t).toLocaleDateString('en-US', {
          month: 'short',
          year: '2-digit',
        }),
        x: PAD.left + plotW * ratio,
      };
    });

    return {
      addPath: buildSmoothPath(addPts),
      delPath: buildSmoothPath(delPts),
      addPts,
      delPts,
      yTicks,
      xTicks,
      plotW,
      plotH,
    };
  }, [stats]);

  if (loading) {
    return (
      <div className="skill-chart-card">
        <div className="skill-chart-loading">
          <div className="skill-spinner" />
          <span>Loading {languageName} statistics...</span>
        </div>
      </div>
    );
  }

  if (!geometry || stats.length === 0) {
    return (
      <div className="skill-chart-card">
        <p className="skill-chart-empty">No {languageName} statistics found.</p>
      </div>
    );
  }

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * CHART_W;
    let closest = 0;
    let bestDist = Infinity;
    for (let i = 0; i < geometry.addPts.length; i++) {
      const dist = Math.abs(geometry.addPts[i][0] - relX);
      if (dist < bestDist) {
        bestDist = dist;
        closest = i;
      }
    }
    setHoverIdx(closest);
  };

  const activeStat = hoverIdx !== null ? stats[hoverIdx] : null;
  const activeX = hoverIdx !== null ? geometry.addPts[hoverIdx][0] : 0;

  return (
    <div className="skill-chart-card">
      <h2 className="skill-chart-title">{languageName} Development Progress</h2>
      <div className="skill-chart-svg-wrap">
        <svg
          viewBox={`0 0 ${CHART_W} ${CHART_H}`}
          className="skill-chart-svg"
          role="img"
          aria-label={`${languageName} cumulative lines of code chart`}
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHoverIdx(null)}
        >
          {geometry.yTicks.map((tick, i) => (
            <g key={i}>
              <line
                x1={PAD.left}
                y1={tick.y}
                x2={CHART_W - PAD.right}
                y2={tick.y}
                stroke="#e2e8f0"
                strokeWidth="1"
              />
              <text
                x={PAD.left - 10}
                y={tick.y + 4}
                textAnchor="end"
                fontSize="11"
                fill="#64748b"
              >
                {formatCompact(tick.val)}
              </text>
            </g>
          ))}

          {geometry.xTicks.map((tick, i) => (
            <text
              key={i}
              x={tick.x}
              y={CHART_H - 16}
              textAnchor="middle"
              fontSize="11"
              fill="#64748b"
            >
              {tick.label}
            </text>
          ))}

          <path
            d={geometry.addPath}
            fill="none"
            stroke="#22c55e"
            strokeWidth="2.5"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <path
            d={geometry.delPath}
            fill="none"
            stroke="#ef4444"
            strokeWidth="2.5"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {hoverIdx !== null && (
            <g>
              <line
                x1={activeX}
                y1={PAD.top}
                x2={activeX}
                y2={CHART_H - PAD.bottom}
                stroke="#94a3b8"
                strokeWidth="1"
                strokeDasharray="4 3"
              />
              <circle
                cx={geometry.addPts[hoverIdx][0]}
                cy={geometry.addPts[hoverIdx][1]}
                r="4.5"
                fill="#22c55e"
                stroke="#fff"
                strokeWidth="2"
              />
              <circle
                cx={geometry.delPts[hoverIdx][0]}
                cy={geometry.delPts[hoverIdx][1]}
                r="4.5"
                fill="#ef4444"
                stroke="#fff"
                strokeWidth="2"
              />
            </g>
          )}
        </svg>

        {activeStat && (
          <div
            className="skill-chart-tooltip"
            style={{
              left: `${Math.min(76, Math.max(8, (activeX / CHART_W) * 100))}%`,
            }}
          >
            <div className="skill-tooltip-date">
              {new Date(activeStat.date).toLocaleDateString()}
            </div>
            <div>
              <span style={{ color: '#22c55e' }}>Additions:</span>{' '}
              <strong>{activeStat.additions.toLocaleString()}</strong> lines
            </div>
            <div>
              <span style={{ color: '#ef4444' }}>Deletions:</span>{' '}
              <strong>{activeStat.deletions.toLocaleString()}</strong> lines
            </div>
          </div>
        )}
      </div>

      <div className="skill-chart-legend">
        <span className="skill-legend-item">
          <span className="skill-legend-dot" style={{ background: '#22c55e' }} />
          Additions
        </span>
        <span className="skill-legend-item">
          <span className="skill-legend-dot" style={{ background: '#ef4444' }} />
          Deletions
        </span>
      </div>
      <p className="skill-chart-caption">Data from public GitHub repositories</p>
    </div>
  );
};

export default LanguageStatsChart;
