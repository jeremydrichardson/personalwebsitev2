"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLayoutEffect, useState } from "react";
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

// Each page renders its own SiteNav, so remember where the indicator was on
// the previous page (only in the browser, across client-side navigations)
// and stretch from there on arrival. This is what makes it animate on
// touch screens, where there is no hover and a tap navigates straight away.
let lastIndex: number | null = null;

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
  // On a client-side navigation, start where the previous page's indicator
  // was. On first load lastIndex is null, matching the server render.
  const [arrivedFrom] = useState(() =>
    lastIndex !== null && lastIndex !== -1 && activeIndex !== -1
      ? lastIndex
      : activeIndex,
  );
  const [{ current, prev }, setTarget] = useState({
    current: arrivedFrom,
    prev: -1,
  });
  const [hovering, setHovering] = useState(false);

  useLayoutEffect(() => {
    lastIndex = activeIndex;
  }, [activeIndex]);

  // Paint at the old position first, then let CSS stretch to the new one.
  useLayoutEffect(() => {
    if (arrivedFrom === activeIndex) return;
    let raf = requestAnimationFrame(() => {
      raf = requestAnimationFrame(() =>
        setTarget((s) =>
          s.current === arrivedFrom
            ? { current: activeIndex, prev: arrivedFrom }
            : s,
        ),
      );
    });
    return () => cancelAnimationFrame(raf);
  }, [arrivedFrom, activeIndex]);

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
