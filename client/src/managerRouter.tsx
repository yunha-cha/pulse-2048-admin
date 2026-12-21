import { useEffect, useState, type ComponentType, type ReactNode } from 'react';
import { TracksPage } from './pages/TracksPage';
import { NoticesPage } from './pages/NoticesPage';
import { RankingsPage } from './pages/RankingsPage';
import { UsersPage } from './pages/UsersPage';
import { OperatorLogsPage } from './pages/OperatorLogsPage';

const routes = [
  { path: '/manager/tracks', label: '음원 관리', Page: TracksPage },
  { path: '/manager/notices', label: '공지 관리', Page: NoticesPage },
  { path: '/manager/rankings', label: '랭킹 관리', Page: RankingsPage },
  { path: '/manager/users', label: '유저 관리', Page: UsersPage },
  { path: '/manager/operator-logs', label: '운영자 로그', Page: OperatorLogsPage },
] as const;

const tracksRoute = routes[0];

function currentRoute() {
  const path = window.location.pathname.replace(/\/$/, '');
  return routes.find(route => route.path === path) ?? tracksRoute;
}

type LayoutProps = { navigation: ReactNode; children: ReactNode };

export function ManagerRouter({ Layout }: { Layout: ComponentType<LayoutProps> }) {
  const [route, setRoute] = useState(currentRoute);

  useEffect(() => {
    if (['/', '/manager', '/manager/'].includes(window.location.pathname)) {
      window.history.replaceState(null, '', tracksRoute.path + window.location.search);
    }
    function onNavigate() { setRoute(currentRoute()); }
    window.addEventListener('popstate', onNavigate);
    return () => window.removeEventListener('popstate', onNavigate);
  }, []);

  const navigation = (
    <ul>
      {routes.map(item => <li key={item.path}>
        <a href={item.path} aria-current={item === route ? 'page' : undefined}
          onClick={event => {
            if (event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
            event.preventDefault();
            if (window.location.pathname !== item.path) window.history.pushState(null, '', item.path);
            setRoute(item);
          }}>{item.label}</a>
      </li>)}
    </ul>
  );

  return <Layout navigation={navigation}>
    {routes.map(({ path, Page }) => {
      const visible = path === route.path;
      // Keep the track editor mounted so switching menus preserves unsaved changes.
      return visible || path === tracksRoute.path ? <Page key={path} visible={visible} /> : null;
    })}
  </Layout>;
}
