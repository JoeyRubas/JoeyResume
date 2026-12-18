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
  preloads?: { href: string; as: string; type?: string; fetchpriority?: string }[];
}

export function getPrerenderRoutes(): PrerenderRouteMeta[] {
  const routes: PrerenderRouteMeta[] = [
    {
      path: '/',
      title: 'Joey Rubas',
      description:
        'Joey Rubas — Full-stack software engineer bringing legacy applications back to life and scaling services to enterprise demands.',
      cssEntryHints: ['src/routes/index.tsx', 'src/pages/landing/Landing.tsx'],
      preloads: [
        { href: '/old-site.avif', as: 'image', type: 'image/avif', fetchpriority: 'high' },
        { href: '/modern-site.avif', as: 'image', type: 'image/avif', fetchpriority: 'high' },
      ],
    },
    {
      path: '/landing',
      title: 'Joey Rubas',
      description:
        'Joey Rubas — Full-stack software engineer building reliable, scalable web applications.',
      cssEntryHints: ['src/routes/landing.tsx', 'src/pages/landing/Landing.tsx'],
      preloads: [
        { href: '/old-site.avif', as: 'image', type: 'image/avif', fetchpriority: 'high' },
        { href: '/modern-site.avif', as: 'image', type: 'image/avif', fetchpriority: 'high' },
      ],
    },
    {
      path: '/about',
      title: 'About — Joey Rubas',
      description:
        'About Joey Rubas — Software Engineer I at CarMax, UVA CS + Math graduate.',
      cssEntryHints: ['src/routes/about.tsx', 'src/pages/about/About.tsx'],
      preloads: [
        { href: '/college-graduate.avif', as: 'image', type: 'image/avif', fetchpriority: 'high' },
      ],
    },
    {
      path: '/skills',
      title: 'Skills — Joey Rubas',
      description:
        'Technical skills and experience across Python, Django, .NET, TypeScript, React, Azure, and AWS.',
      cssEntryHints: ['src/routes/skills.tsx', 'src/pages/skills/Skills.tsx'],
    },
    {
      path: '/projects',
      title: 'Projects — Joey Rubas',
      description:
        'Showcase of software engineering projects built by Joey Rubas.',
      cssEntryHints: ['src/routes/projects.tsx', 'src/pages/projects/Projects.tsx'],
    },
    {
      path: '/resume',
      title: 'Resume — Joey Rubas',
      description: 'Resume of Joey Rubas, Software Engineer.',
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
