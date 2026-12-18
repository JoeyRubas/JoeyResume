import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useNavigate } from '@tanstack/react-router';
import apiService from '../../api/service';
import { Project } from '../../types/project';
import ProjectCard from '../../components/ProjectCard/ProjectCard';
import './styles.css';

function useWindowSize(): [number, number] {
  const [size, setSize] = useState<[number, number]>([1280, 800]);
  useEffect(() => {
    const onResize = () => setSize([window.innerWidth, window.innerHeight]);
    onResize();
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return size;
}

function getGridDimensions(width: number, numProjects: number) {
  let COLS = 12;
  if (width < 900) COLS = 6;
  else if (width < 1200) COLS = 8;
  const ROWS = Math.max(4, Math.ceil((numProjects * 3) / COLS) + 2);
  return { COLS, ROWS };
}

type Placement = {
  projectIdx: number;
  row: number;
  col: number;
  rowSpan: number;
  colSpan: number;
};

function buildPlacements(
  projects: Project[],
  COLS: number,
  ROWS: number
): Placement[] {
  const taken: boolean[][] = Array.from({ length: ROWS }, () =>
    Array(COLS).fill(false)
  );
  const owner: (number | null)[][] = Array.from({ length: ROWS }, () =>
    Array(COLS).fill(null)
  );
  const placements: Placement[] = [];

  const TOP_SHAPES: [number, number][] = [
    [2, 1],
    [3, 1],
    [3, 1],
  ];
  const SHAPES: [number, number][] = [
    [3, 2],
    [2, 2],
    [4, 1],
    [3, 1],
    [2, 1],
  ];

  const fits = (r: number, c: number, cs: number, rs: number) => {
    if (r + rs > ROWS || c + cs > COLS) return false;
    for (let y = r; y < r + rs; y++) {
      for (let x = c; x < c + cs; x++) {
        if (taken[y][x]) return false;
      }
    }
    return true;
  };

  const occupy = (id: number, r: number, c: number, cs: number, rs: number) => {
    for (let y = r; y < r + rs; y++) {
      for (let x = c; x < c + cs; x++) {
        taken[y][x] = true;
        owner[y][x] = id;
      }
    }
  };

  const placeOne = (
    projectIdx: number,
    startRow: number,
    pref: [number, number]
  ) => {
    const candidates: [number, number][] = [
      pref,
      [Math.min(pref[0], COLS), 1],
      [2, 1],
      [1, 1],
    ];
    for (const [cs, rs] of candidates) {
      for (let r = startRow; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          if (fits(r, c, cs, rs)) {
            const id = placements.length;
            occupy(id, r, c, cs, rs);
            placements.push({
              projectIdx,
              row: r,
              col: c,
              colSpan: cs,
              rowSpan: rs,
            });
            return true;
          }
        }
      }
    }
    return false;
  };

  for (let c = Math.max(COLS - 4, 0); c < COLS; c++) taken[0][c] = true;

  let pi = 0;
  for (; pi < Math.min(3, projects.length); pi++) {
    placeOne(pi, 0, TOP_SHAPES[pi % TOP_SHAPES.length]);
  }

  let shapeIdx = 0;
  for (; pi < projects.length; pi++) {
    const bias = Math.floor((projects[pi].projectMaturity || 0) / 3);
    placeOne(pi, 1, SHAPES[(shapeIdx++ + bias) % SHAPES.length]);
  }

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (taken[r][c]) continue;
      const leftId = c > 0 ? owner[r][c - 1] : null;
      const upId = r > 0 ? owner[r - 1][c] : null;

      if (leftId != null) {
        const p = placements[leftId];
        const newCol = p.col + p.colSpan;
        if (
          newCol < COLS &&
          [...Array(p.rowSpan)].every((_, i) => !taken[p.row + i][newCol])
        ) {
          for (let i = 0; i < p.rowSpan; i++) {
            taken[p.row + i][newCol] = true;
            owner[p.row + i][newCol] = leftId;
          }
          p.colSpan++;
        }
        owner[r][c] = leftId;
      } else if (upId != null) {
        const p = placements[upId];
        const newRow = p.row + p.rowSpan;
        if (
          newRow < ROWS &&
          [...Array(p.colSpan)].every((_, i) => !taken[newRow][p.col + i])
        ) {
          for (let i = 0; i < p.colSpan; i++) {
            taken[newRow][p.col + i] = true;
            owner[newRow][p.col + i] = upId;
          }
          p.rowSpan++;
        }
        owner[r][c] = upId;
      }
    }
  }

  return placements;
}

const Projects: React.FC = () => {
  const navigate = useNavigate();
  const projects = apiService.getProjectsSync();
  const [width, height] = useWindowSize();

  const handleProjectClick = useCallback(
    (id: string) =>
      navigate({ to: '/project/$projectId', params: { projectId: id } }),
    [navigate]
  );

  const { COLS, ROWS } = getGridDimensions(width, projects.length);
  const placements = useMemo(
    () => buildPlacements(projects, COLS, ROWS),
    [projects, COLS, ROWS]
  );

  if (width < 600) {
    return (
      <div className="projects-page">
        <section id="projects-list" className="project-group-section">
          <div style={{ padding: '0 2vw', marginBottom: '1rem' }}>
            <h1 className="project-headline">What I've Built</h1>
            <p className="project-subhead">
              A showcase of my favorite projects.
            </p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
            {projects.map(proj => (
              <ProjectCard
                key={proj.id}
                project={proj}
                isAuthenticated={false}
                handleProjectClick={() => handleProjectClick(proj.id)}
                handleEdit={() => {}}
                handleDelete={() => {}}
              />
            ))}
          </div>
        </section>
      </div>
    );
  }

  const rowHeight = Math.max(180, Math.floor(height / 4));

  return (
    <div className="projects-page">
      <section id="projects-list" className="project-group-section">
        <div
          className="projects-grid l-mosaic"
          style={{
            gridTemplateColumns: `repeat(${COLS}, 1fr)`,
            gridAutoRows: `${rowHeight}px`,
          }}
        >
          <div
            style={{
              gridColumn: `${Math.max(COLS - 4, 1)} / -1`,
              gridRow: '1 / span 1',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'flex-end',
              alignItems: 'flex-start',
              padding: '0 2vw',
            }}
          >
            <h1 className="project-headline">What I've Built</h1>
            <p className="project-subhead">
              A showcase of my favorite projects
            </p>
          </div>
          {placements.map(p => {
            const proj = projects[p.projectIdx];
            return (
              <ProjectCard
                key={proj.id}
                project={proj}
                isAuthenticated={false}
                handleProjectClick={() => handleProjectClick(proj.id)}
                handleEdit={() => {}}
                handleDelete={() => {}}
                mosaicSize={Math.max(p.colSpan, p.rowSpan)}
                style={{
                  gridColumn: `${p.col + 1} / span ${p.colSpan}`,
                  gridRow: `${p.row + 1} / span ${p.rowSpan}`,
                }}
              />
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default Projects;
