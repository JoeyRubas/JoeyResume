import React, { useMemo, useState } from 'react';
import contributionData from '../data/githubContributions.json';

interface ContributionDay {
  date: string;
  count: number;
  level: number;
}

interface ContributionPayload {
  total: number;
  weeks: ContributionDay[][];
}

const COLORS = ['#ebedf0', '#9be9a8', '#40c463', '#30a14e', '#216e39'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const CELL = 12;
const GAP = 3;
const STEP = CELL + GAP;
const TOP_PAD = 20;

const GitHubContributionsCalendar: React.FC = () => {
  const data = contributionData as ContributionPayload;
  const [hovered, setHovered] = useState<ContributionDay | null>(null);

  const monthLabels = useMemo(() => {
    const labels: { label: string; x: number }[] = [];
    let lastMonth = -1;
    data.weeks.forEach((week, wi) => {
      const firstDay = week[0];
      if (!firstDay) return;
      const month = Number(firstDay.date.slice(5, 7)) - 1;
      if (month !== lastMonth) {
        if (labels.length === 0 || wi * STEP - labels[labels.length - 1].x >= 32) {
          labels.push({ label: MONTHS[month] ?? '', x: wi * STEP });
        }
        lastMonth = month;
      }
    });
    return labels;
  }, [data.weeks]);

  const width = data.weeks.length * STEP - GAP;
  const height = TOP_PAD + 7 * STEP - GAP;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxWidth: '100%', overflowX: 'auto' }}>
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`${data.total} GitHub contributions in the last year`}
        style={{ display: 'block', maxWidth: '100%', height: 'auto' }}
      >
        {monthLabels.map((m, idx) => (
          <text
            key={idx}
            x={m.x}
            y={12}
            fontSize="11"
            fill="#57606a"
            fontFamily="Inter, -apple-system, sans-serif"
          >
            {m.label}
          </text>
        ))}

        {data.weeks.map((week, wi) =>
          week.map((day, di) => {
            const dow = new Date(day.date + 'T00:00:00Z').getUTCDay();
            return (
              <rect
                key={day.date}
                x={wi * STEP}
                y={TOP_PAD + (week.length === 7 ? di : dow) * STEP}
                width={CELL}
                height={CELL}
                rx={2}
                ry={2}
                fill={COLORS[day.level] ?? COLORS[0]}
                onMouseEnter={() => setHovered(day)}
                onMouseLeave={() => setHovered(null)}
              >
                <title>{`${day.count} contribution${day.count === 1 ? '' : 's'} on ${day.date}`}</title>
              </rect>
            );
          })
        )}
      </svg>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '12px',
          color: '#57606a',
          fontFamily: 'Inter, -apple-system, sans-serif',
          gap: '12px',
          flexWrap: 'wrap',
        }}
      >
        <span>
          {hovered
            ? `${hovered.count} contribution${hovered.count === 1 ? '' : 's'} on ${hovered.date}`
            : `${data.total.toLocaleString()} contributions in the last year`}
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
          <span>Less</span>
          {COLORS.map((c, i) => (
            <span
              key={i}
              style={{
                width: '10px',
                height: '10px',
                borderRadius: '2px',
                background: c,
                display: 'inline-block',
              }}
            />
          ))}
          <span>More</span>
        </span>
      </div>
    </div>
  );
};

export default GitHubContributionsCalendar;
