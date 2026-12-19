import Link from "next/link";
import { categories, SITE } from "@/lib/data";
import { Logo } from "./header";
import { QuoteButton } from "./quote-modal";
export default function Footer(){return <footer className="site-footer"><div className="container footer-grid">
 <div className="footer-brand"><Logo/><p>Alkora Chemicals offers specialised Alkyd, Epoxy and Polyester Resins and Amine Hardeners for paints, coatings, construction, automotive, marine and composite industries.</p></div>
 <nav aria-label="Quick links"><h4>Quick Links</h4>
  <Link href="/">Home</Link><Link href="/about">About Us</Link><Link href="/products">Products</Link>
  <Link href="/industries">Industries We Serve</Link><Link href="/applications">Applications</Link>
  <Link href="/quality-manufacturing">Quality &amp; Manufacturing</Link><Link href="/technical-resources">Technical Resources</Link></nav>
 <nav aria-label="Products"><h4>Our Products</h4>
  {categories.map(c=><Link key={c.slug} href={`/products/${c.slug}`}>{c.name}</Link>)}
  <QuoteButton className="footer-quote-link">Request a Quote</QuoteButton><Link href="/enquiry-cart">Enquiry Cart</Link></nav>
 <div><h4>Contact Us</h4><p>{SITE.legalName}<br/>{SITE.address}</p>
  <p><a href={SITE.phone1Href}>{SITE.phone1}</a><br/><a href={SITE.phone2Href}>{SITE.phone2}</a><br/>
  <a href={`mailto:${SITE.email}`}>{SITE.email}</a></p></div>
 <div><h4>Certifications</h4><p className="pay-badges" aria-label="Certifications"><span>ISO 9001</span><span>ISO 14001</span><span>ISO 45001</span><span>REACH</span><span>RoHS</span></p>
  <p>Quality, product consistency, technical understanding and customer satisfaction are at the centre of our business approach.</p></div>
 </div><div className="container footer-base">
  <span>© {new Date().getFullYear()} Alkora Chemicals. All rights reserved.</span>
  <span><Link href="/technical-resources">TDS / SDS</Link> · <Link href="/contact">Contact</Link> · <QuoteButton className="footer-quote-link footer-quote-link--inline">Request a Quote</QuoteButton></span>
  <span>Advanced Resin Solutions</span></div></footer>;}
