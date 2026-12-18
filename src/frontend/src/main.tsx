import React from 'react';
import ReactDOM from 'react-dom/client';
import { RouterProvider, createRouter } from '@tanstack/react-router';
import { routeTree } from './routeTree.gen';
import './styles.css';

const router = createRouter({
  routeTree,
  defaultPreload: 'intent',
  scrollRestoration: true,
});

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

const rootElement = document.getElementById('app')!;

async function boot() {
  if (rootElement.hasChildNodes()) {
    await router.load();
    ReactDOM.hydrateRoot(rootElement, <RouterProvider router={router} />);
  } else {
    const root = ReactDOM.createRoot(rootElement);
    root.render(<RouterProvider router={router} />);
  }

  const warmup = () => {
    const paths = ['/', '/about', '/skills', '/projects', '/resume'];
    const current = window.location.pathname.toLowerCase();
    for (const to of paths) {
      if (to !== current) {
        router.preloadRoute({ to: to as '/' }).catch(() => {});
      }
    }
  };

  const ric = (window as Window & {
    requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
  }).requestIdleCallback;

  if (typeof ric === 'function') {
    ric(warmup, { timeout: 1500 });
  } else {
    globalThis.setTimeout(warmup, 400);
  }
}

boot();
