import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { FloatingBackToTop } from "@/components/BackToTop";
import { pageMeta, site } from "@/lib/site";
import { buildPageMetadata } from "@/lib/seo";
import styles from "./thank-you.module.css";

export const metadata = buildPageMetadata({
  ...pageMeta.thankYou,
  index: false,
});

export default function ThankYouPage() {
  return (
    <>
      <Header />
      <main>
        <section className={styles.hero}>
          <div className={styles.heroInner}>
            <h1 className={styles.heroTitle}>Contact - Thank You</h1>
          </div>
        </section>
        <section className={styles.body}>
          <div className={styles.container}>
            <nav aria-label="Breadcrumb" className={styles.breadcrumb}>
              <ol className={styles.crumbs}>
                <li>
                  <Link href="/">Home</Link>
                </li>
                <li aria-hidden="true" className={styles.sep}>
                  /
                </li>
                <li>
                  <Link href="/#contact">Contact Us</Link>
                </li>
                <li aria-hidden="true" className={styles.sep}>
                  /
                </li>
                <li>
                  <span aria-current="page">Contact Us - Thank You</span>
                </li>
              </ol>
            </nav>
            <h2 className={styles.title}>Thanks for contacting us!</h2>
            <p className={styles.copy}>
              We will get in touch with you&nbsp;shortly.
            </p>
            <p className={styles.copyFollow}>
              Need to talk sooner? Call{" "}
              <a href={site.phoneHref} className={styles.phone}>
                {site.phone}
              </a>
              .
            </p>
          </div>
        </section>
      </main>
      <Footer />
      <FloatingBackToTop />
    </>
  );
}
