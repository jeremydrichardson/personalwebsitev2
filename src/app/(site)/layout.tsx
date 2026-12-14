import styles from "../../styles/Home.module.css";
import { SiteNav } from "../../components/SiteNav";

// Shared by the home and experience pages. Keeping the nav in a layout means
// it stays mounted across client-side navigations, so its indicator can
// stretch from one page's link to the next.
export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <header className={styles.headerTest}>
        <SiteNav />
      </header>
      {children}
    </>
  );
}
