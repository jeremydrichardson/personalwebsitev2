"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  type CSSProperties,
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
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

type Indicator = {
  left: number;
  right: number;
  dir: "left" | "right";
  visible: boolean;
  ready: boolean;
};

export function SiteNav() {
  const pathname = usePathname() ?? "/";
  const listRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLLIElement | null)[]>([]);
  const activeIndex = links.findIndex((l) => l.match(pathname));

  const [indicator, setIndicator] = useState<Indicator>({
    left: 0,
    right: 0,
    dir: "right",
    visible: false,
    ready: false,
  });

  const moveTo = useCallback((index: number) => {
    const list = listRef.current;
    const item = itemRefs.current[index];
    if (!list || !item) {
      setIndicator((prev) => ({ ...prev, visible: false }));
      return;
    }
    const left = item.offsetLeft;
    const right = list.clientWidth - (item.offsetLeft + item.offsetWidth);
    setIndicator((prev) => ({
      left,
      right,
      dir: left < prev.left ? "left" : "right",
      visible: true,
      ready: prev.ready,
    }));
  }, []);

  // Place the indicator under the current page without animating in,
  // then enable transitions for everything after that.
  useLayoutEffect(() => {
    moveTo(activeIndex);
    const id = requestAnimationFrame(() =>
      setIndicator((prev) => ({ ...prev, ready: true })),
    );
    const onResize = () => moveTo(activeIndex);
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("resize", onResize);
    };
  }, [activeIndex, moveTo]);

  return (
    <nav className={`site-navigation ${styles.siteNavigation}`}>
      <div
        ref={listRef}
        className={styles.list}
        onMouseLeave={() => moveTo(activeIndex)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) {
            moveTo(activeIndex);
          }
        }}
        style={
          {
            "--indicator-left": `${indicator.left}px`,
            "--indicator-right": `${indicator.right}px`,
          } as CSSProperties
        }
        data-dir={indicator.dir}
        data-visible={indicator.visible}
        data-ready={indicator.ready}
      >
        <ul>
          {links.map((link, i) => (
            <li
              key={link.href}
              ref={(el) => {
                itemRefs.current[i] = el;
              }}
              onMouseEnter={() => moveTo(i)}
              onFocus={() => moveTo(i)}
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
