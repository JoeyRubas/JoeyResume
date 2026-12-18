import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, Link } from '@tanstack/react-router';
import './styles.css';

type NavItem = { to: string; label: string; match?: 'exact' | 'startsWith' };

const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Home', match: 'exact' },
  { to: '/about', label: 'About Me', match: 'startsWith' },
  { to: '/skills', label: 'Skills', match: 'startsWith' },
  { to: '/projects', label: 'Projects', match: 'startsWith' },
  { to: '/resume', label: 'Resume', match: 'startsWith' },
];

const NavigationBar: React.FC = () => {
  const location = useLocation();

  const linksRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const [indicator, setIndicator] = useState<{
    left: number;
    width: number;
    visible: boolean;
  }>({
    left: 0,
    width: 0,
    visible: false,
  });

  const activePath = useMemo(() => {
    const path = location.pathname.toLowerCase();
    for (const item of NAV_ITEMS) {
      if (item.match === 'startsWith') {
        if (path.startsWith(item.to)) return item.to;
      } else {
        if (path === item.to || path === '/landing') return item.to;
      }
    }
    if (path.startsWith('/skill/')) return '/skills';
    if (path.startsWith('/project/')) return '/projects';
    return path;
  }, [location.pathname]);

  const updateIndicator = () => {
    const container = linksRef.current;
    const activeEl = itemRefs.current[activePath];
    if (!container || !activeEl) {
      setIndicator(s => ({ ...s, visible: false }));
      return;
    }
    const cRect = container.getBoundingClientRect();
    const aRect = activeEl.getBoundingClientRect();
    const left = aRect.left - cRect.left + container.scrollLeft;
    const width = aRect.width;
    setIndicator({ left, width, visible: true });
  };

  useEffect(() => {
    updateIndicator();
    const handle = () => updateIndicator();
    window.addEventListener('resize', handle, { passive: true });
    let cancelled = false;
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) updateIndicator();
      });
    }
    return () => {
      cancelled = true;
      window.removeEventListener('resize', handle);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activePath]);

  return (
    <>
      <div className="nav-wrapper">
        <div className="nav-rail nav-rail-left" aria-hidden="true" />
        <div className="nav-rail nav-rail-right" aria-hidden="true" />

        <nav className="navigation_container" aria-label="Primary">
          <div className="nav-inner">
            <div className="nav-links" ref={linksRef}>
              <span
                className={`nav-active-indicator ${indicator.visible ? 'show' : ''}`}
                style={{
                  transform: `translateX(${indicator.left}px)`,
                  width: indicator.width,
                }}
                aria-hidden="true"
              />
              {NAV_ITEMS.map(item => {
                const isActive = activePath === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`link ${isActive ? 'active' : ''}`}
                    ref={(el: HTMLAnchorElement | null) => {
                      itemRefs.current[item.to] = el;
                    }}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        </nav>
      </div>

      <div className="nav-sticky-line" aria-hidden="true" />
      <div
        className="nav-sticky-rail nav-sticky-rail-left"
        aria-hidden="true"
      />
      <div
        className="nav-sticky-rail nav-sticky-rail-right"
        aria-hidden="true"
      />
    </>
  );
};

export default NavigationBar;
