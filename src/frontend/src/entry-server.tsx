import React from 'react';
import { renderToString } from 'react-dom/server';
import {
  RouterProvider,
  createMemoryHistory,
  createRouter,
} from '@tanstack/react-router';
import { routeTree } from './routeTree.gen';
import { mockProjects, mockSkills } from './api/mockData';

export interface PrerenderRouteMeta {
  path: string;
  title: string;
  description: string;
  cssEntryHints: string[];
  preloads?: {
    href: string;
    as: string;
    type?: string;
    fetchpriority?: string;
  }[];
}

export function getPrerenderRoutes(): PrerenderRouteMeta[] {
  const routes: PrerenderRouteMeta[] = [
    {
      path: '/',
      title: 'Joey Rubas · Systems Engineer at Cloudflare',
      description:
        'Joey Rubas, Systems Engineer at Cloudflare specializing in system design and performance optimization.',
      cssEntryHints: ['src/routes/index.tsx', 'src/pages/landing/Landing.tsx'],
    },
    {
      path: '/landing',
      title: 'Joey Rubas · Systems Engineer at Cloudflare',
      description:
        'Joey Rubas, Systems Engineer at Cloudflare specializing in system design and performance optimization.',
      cssEntryHints: [
        'src/routes/landing.tsx',
        'src/pages/landing/Landing.tsx',
      ],
    },
    {
      path: '/about',
      title: 'About — Joey Rubas',
      description:
        'Joey Rubas, Systems Engineer at Cloudflare, University of Virginia graduate and two-time APDA Distinguished Service Award recipient.',
      cssEntryHints: ['src/routes/about.tsx', 'src/pages/about/About.tsx'],
    },
    {
      path: '/skills',
      title: 'Skills — Joey Rubas',
      description:
        'System design, performance optimization and infrastructure experience with Go, Rust, PostgreSQL and Kubernetes.',
      cssEntryHints: ['src/routes/skills.tsx', 'src/pages/skills/Skills.tsx'],
    },
    {
      path: '/projects',
      title: 'Projects — Joey Rubas',
      description:
        'Engineering work on MIT-TAB, APDA Standings and other open-source projects by Joey Rubas.',
      cssEntryHints: [
        'src/routes/projects.tsx',
        'src/pages/projects/Projects.tsx',
      ],
    },
    {
      path: '/resume',
      title: 'Resume — Joey Rubas',
      description:
        'Resume of Joey Rubas, Systems Engineer at Cloudflare. View or download the one-page PDF.',
      cssEntryHints: ['src/routes/resume.tsx', 'src/pages/resume/Resume.tsx'],
    },
  ];

  for (const skill of mockSkills) {
    routes.push({
      path: `/skill/${skill.id}`,
      title: `${skill.name} — Skills — Joey Rubas`,
      description: skill.description.slice(0, 160),
      cssEntryHints: [
        'src/routes/skill.$skillId.tsx',
        'src/pages/skillDetail/SkillDetail.tsx',
      ],
    });
  }

  for (const project of mockProjects) {
    routes.push({
      path: `/project/${project.id}`,
      title: `${project.name} — Projects — Joey Rubas`,
      description: project.description.slice(0, 160),
      cssEntryHints: [
        'src/routes/project.$projectId.tsx',
        'src/pages/projectDetail/ProjectDetail.tsx',
      ],
    });
  }

  return routes;
}

export async function renderRoute(url: string): Promise<string> {
  const history = createMemoryHistory({ initialEntries: [url] });
  const router = createRouter({
    routeTree,
    history,
    scrollRestoration: true,
    isServer: false,
  });
  await router.load();
  return renderToString(<RouterProvider router={router} />);
}
