import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { applications, grades, industries } from "@/lib/data";
import { QuoteButton } from "@/components/quote-modal";
import { asset } from "@/lib/base";

export const metadata: Metadata = {
  title: "Page Not Found (404) | Alkora Chemicals",
  description:
    "The page you are looking for could not be found on Alkora Chemicals. Search our Alkyd, Epoxy and Polyester resins and Amine Hardeners, or request a quote.",
  robots: { index: false, follow: false },
};

const popular = ["ak-240", "ep-450", "pe-230", "ah-60"]
  .map((slug) => grades.find((g) => g.slug === slug))
  .filter(Boolean) as typeof grades;

export default function NotFound() {
  return (
    <section className="container section">
      <div className="nf-hero" data-reveal>
        <div className="nf-media" aria-hidden="true">
          <Image src={asset("/images/alkora/hero.jpg")} alt="" fill sizes="100vw" priority />
        </div>
        <div className="nf-scrim" aria-hidden="true" />
        <div className="nf-inner">
          <p className="eyebrow eyebrow--light">Alkora Chemicals</p>
          <p className="nf-code" aria-hidden="true">404</p>
          <h1>This Page Didn&rsquo;t Cure Properly</h1>
          <p>
            The page you&rsquo;re looking for may have moved or no longer exists.
            Search our resin grades below, browse popular products, or send us
            your requirement and we&rsquo;ll point you to the right resin system.
          </p>
          <form className="nf-search" action="/products" method="get" role="search">
            <input
              type="search"
              name="q"
              placeholder="Search grades — e.g. AK-240, epoxy flooring…"
              aria-label="Search Alkora Chemicals grades"
            />
            <button className="btn btn--orange" type="submit">Search →</button>
          </form>
          <div className="nf-actions">
            <Link href="/" className="btn btn--olive">Back to Home</Link>
            <Link href="/products" className="btn btn--ghost">Explore Products</Link>
            <QuoteButton className="btn btn--orange">Request a Quote</QuoteButton>
          </div>
        </div>
      </div>

      <div className="nf-grid">
        <div className="nf-card" data-reveal>
          <h2>Popular Grades</h2>
          <ul className="nf-links">
            {popular.map((g) => (
              <li key={g.slug}>
                <Link href={`/products/grade/${g.slug}`} className="nf-grade">
                  <Image src={asset(g.image)} alt="" width={44} height={44} />
                  <span>{g.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="nf-card" data-reveal>
          <h2>Industries We Serve</h2>
          <ul className="nf-links">
            {industries.slice(0, 6).map((t) => (
              <li key={t.slug}><Link href={`/industries#${t.slug}`}>{t.name} →</Link></li>
            ))}
          </ul>
        </div>
        <div className="nf-card" data-reveal>
          <h2>Applications</h2>
          <ul className="nf-links">
            {applications.slice(0, 6).map((t) => (
              <li key={t.slug}><Link href={`/applications#${t.slug}`}>{t.name} →</Link></li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
