import { Link, useLocation } from '@tanstack/react-router';
import './styles.css';

const pages = [
  ['/', 'Home'],
  ['/about', 'About Me'],
  ['/skills', 'Skills'],
  ['/projects', 'Projects'],
  ['/resume', 'Resume'],
] as const;

export default function NavigationBar() {
  const segment = useLocation({
    select: location => location.pathname.split('/')[1],
  });
  const current =
    segment === 'landing'
      ? '/'
      : segment === 'skill' || segment === 'project'
        ? `/${segment}s`
        : `/${segment}`;

  return (
    <nav aria-label="Main">
      {pages.map(([to, label]) => (
        <Link
          key={to}
          to={to}
          activeOptions={{ exact: true }}
          aria-current={current === to ? 'page' : undefined}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
