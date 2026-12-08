import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Eyebrow from "@/components/ui/Eyebrow";
import { FloatingBackToTop } from "@/components/BackToTop";
import { site } from "@/lib/site";
import styles from "./LegalPage.module.css";

type LegalPageProps = {
  eyebrow: string;
  title: string;
  intro: ReactNode;
  updated: string;
  updatedLabel?: string;
  image: string;
  imagePosition?: string;
  path?: string;
  children: ReactNode;
};

export default function LegalPage({
  eyebrow,
  title,
  intro,
  updated,
  updatedLabel = "Last updated",
  image,
  imagePosition = "center",
  path,
  children,
}: LegalPageProps) {
  const breadcrumbJsonLd = path
    ? {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: site.url,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: title,
            item: `${site.url}${path}`,
          },
        ],
      }
    : null;

  return (
    <>
      <Header />
      <main>
        <section className={styles.hero}>
          <Image
            src={image}
            alt=""
            fill
            priority
            sizes="100vw"
            quality={80}
            className={styles.bg}
            style={{ objectPosition: imagePosition }}
          />
          <div className={styles.overlay} />
          <div className={`${styles.container} ${styles.heroInner}`}>
            <Eyebrow>{eyebrow}</Eyebrow>
            <h1 className={styles.title}>{title}</h1>
            <p className={styles.intro}>{intro}</p>
          </div>
        </section>
        <div className={styles.body}>
          <div className={styles.container}>
            <p className={styles.updated}>
              {updatedLabel}: {updated}
            </p>
            <article className={styles.prose}>{children}</article>
            <Link href="/" className={styles.backHome}>
              Back to Home
            </Link>
          </div>
        </div>
      </main>
      <Footer />
      <FloatingBackToTop />
      {breadcrumbJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
        />
      )}
    </>
  );
}
