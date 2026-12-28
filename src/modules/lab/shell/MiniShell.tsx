"use client";

import type { LucideIcon } from "lucide-react";
import { createContext, useContext, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

export type NavItem = {
  id: string;
  label: string;
  icon: LucideIcon;
  live?: boolean;
  badge?: string;
};
export type NavGroup = { title?: string; items: NavItem[] };

type Props = {
  /** theme class, e.g. "app-dpos"; sets the colours, font and radius of the real product */
  theme: string;
  brand: ReactNode;
  groups: NavGroup[];
  active: string;
  onNav: (id: string) => void;
  header: ReactNode;
  sideFoot?: ReactNode;
  /** dialogs and toasts, drawn over the whole app rather than inside the scrolling page */
  overlay?: ReactNode;
  children: ReactNode;
};

const OverlayHost = createContext<HTMLDivElement | null>(null);

/** Renders dialogs over the whole mini app, not inside its scrolling page. */
export function Overlay({ children }: { children: ReactNode }) {
  const host = useContext(OverlayHost);
  return host ? createPortal(children, host) : null;
}

// A small copy of a real product's app frame: sidebar, sticky header and a scrolling page.
// Only the screens marked `live` are part of the demo; the rest stay visible so the menu looks real.
export function MiniShell({
  theme,
  brand,
  groups,
  active,
  onNav,
  header,
  sideFoot,
  overlay,
  children,
}: Props) {
  const [host, setHost] = useState<HTMLDivElement | null>(null);
  return (
    <div className={`ap ${theme}`}>
      <aside className="ap-side">
        <div className="ap-brand">{brand}</div>
        <nav className="ap-nav" aria-label="App menu">
          {groups.map((g, gi) => (
            <div key={gi} className="ap-group">
              {g.title && <small className="ap-group-t">{g.title}</small>}
              {g.items.map(({ id, label, icon: Icon, live, badge }) => (
                <button
                  key={id}
                  type="button"
                  className={`ap-item${active === id ? " on" : ""}${live ? "" : " off"}`}
                  aria-current={active === id ? "page" : undefined}
                  disabled={!live}
                  title={live ? label : `${label} (not in this demo)`}
                  onClick={() => onNav(id)}
                >
                  <span className="ap-ico">
                    <Icon size={16} strokeWidth={2} aria-hidden />
                  </span>
                  <span className="ap-lbl">{label}</span>
                  {badge && <span className="ap-badge">{badge}</span>}
                </button>
              ))}
            </div>
          ))}
        </nav>
        {sideFoot && <div className="ap-sidefoot">{sideFoot}</div>}
      </aside>
      <div className="ap-main">
        <header className="ap-head">{header}</header>
        <OverlayHost.Provider value={host}>
          <div className="ap-page">{children}</div>
        </OverlayHost.Provider>
      </div>
      {overlay}
      <div className="ap-overlay" ref={setHost} />
    </div>
  );
}
