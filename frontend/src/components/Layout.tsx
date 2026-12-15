import type { ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <Link to="/" className="brand">Учет оборудования</Link>
          <nav className="nav">
            <NavLink to="/" end>Устройства</NavLink>
            <NavLink to="/events">События</NavLink>
          </nav>
        </div>
      </header>
      <main>{children}</main>
    </>
  );
}
