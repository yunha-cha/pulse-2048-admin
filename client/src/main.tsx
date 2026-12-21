import { StrictMode, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { ManagerRouter } from './managerRouter';
import './styles.css';

function AdminLayout({ navigation, children }: { navigation: ReactNode; children: ReactNode }) {
  return <>
    <header className="masthead"><div className="header-inner">
      <b className="wordmark">PULSE:<strong>2048</strong></b><span className="product-label">게임 운영툴 DEMO</span>
    </div></header>
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <nav className="admin-nav" aria-label="운영툴 메뉴">
          {navigation}
        </nav>
      </aside>
      {children}
    </div>
  </>;
}

createRoot(document.getElementById('root')!).render(
  <StrictMode><ManagerRouter Layout={AdminLayout} /></StrictMode>,
);
