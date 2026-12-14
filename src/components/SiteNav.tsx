"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import styles from "./../styles/sitenav.module.css";

const links = [
  { href: "/", label: "About", match: (p: string) => p === "/" },
  {
    href: "/#posts",
    label: "Blog",
    match: (p: string) => p.startsWith("/blog"),
  },
  {
    href: "/experience",
    label: "Experience",
    match: (p: string) => p.startsWith("/experience"),
  },
];

/**
 * Stretchy nav indicator, after "Elastic/Stretching UI With CSS Anchors"
 * (blog.master.dev). CSS anchor positioning does all the geometry; this
 * component only remembers which item is targeted now and which one was
 * targeted just before, so CSS can stretch the indicator between them.
 */
export function SiteNav() {
  const pathname = usePathname() ?? "/";
  const activeIndex = links.findIndex((l) => l.match(pathname));

  // `current` is what the indicator points at: the hovered/focused item,
  // or the current page when nothing is hovered.
  const [{ current, prev }, setTarget] = useState({
    current: activeIndex,
    prev: -1,
  });
  const [hovering, setHovering] = useState(false);

  // The nav lives in a layout, so it survives navigation: when the page
  // changes, point at the new page's link (unless a tap already did).
  const [shownPage, setShownPage] = useState(activeIndex);
  if (shownPage !== activeIndex) {
    setShownPage(activeIndex);
    setHovering(false);
    if (activeIndex !== -1 && current !== activeIndex) {
      setTarget({ current: activeIndex, prev: current });
    }
  }

  const target = (index: number) =>
    setTarget((s) =>
      s.current === index ? s : { current: index, prev: s.current },
    );

  const enter = (index: number) => {
    setHovering(true);
    target(index);
  };

  const rest = () => {
    setHovering(false);
    if (activeIndex !== -1) target(activeIndex);
  };

  const visible = hovering || activeIndex !== -1;

  return (
    <nav className={`site-navigation ${styles.siteNavigation}`}>
      <div
        className={styles.list}
        data-visible={visible}
        onMouseLeave={rest}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) rest();
        }}
      >
        <ul>
          {links.map((link, i) => (
            <li
              key={link.href}
              className={
                i === current ? styles.current : i === prev ? styles.prev : ""
              }
              onMouseEnter={() => enter(i)}
              onPointerDown={() => enter(i)}
              onFocus={() => enter(i)}
            >
              <Link
                href={link.href}
                aria-current={i === activeIndex ? "page" : undefined}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
        <span className={styles.indicator} aria-hidden="true" />
      </div>
    </nav>
  );
}
