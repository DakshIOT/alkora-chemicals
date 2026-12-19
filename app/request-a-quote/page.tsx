import Link from "next/link";
import { SITE } from "@/lib/data";
import { seo } from "@/lib/seo";
import { Hero, SectionHead } from "@/components/ui";
import { QuoteForm } from "@/components/forms";
import { ExpertCallback } from "@/components/enhancements";
export const metadata=seo({title:"Request a Quote — Alkora Chemicals Resins",
 description:"Tell Alkora Chemicals your resin requirements — product, quantity and application — and our team will respond regarding product suitability and commercial details.",
 path:"/request-a-quote",share:"/images/share/request-a-quote.jpg",keywords:["request resin quotation","Alkora Chemicals quote","bulk resin enquiry India"]});
export default function Page(){return <>
 <Hero eyebrow="Request a Quote" image="/images/alkora/cta.jpg" imageAlt="Alkora Chemicals plant"
  titleLines={["Tell Us Your","Resin Requirements"]}
  sub="Looking for the right resin solution for your manufacturing process? Share your product selection, required quantity and application details with our team. We will review your requirements and get in touch with you regarding product suitability and commercial details."/>
 <section className="container section"><div className="grid-2 split--contact">
  <div data-reveal><SectionHead eyebrow="How It Works" title="From Enquiry to Quotation"/>
   <div className="alk-steps" style={{gridTemplateColumns:"1fr"}}>
    <div className="alk-step"><b>1</b><strong>Share requirements</strong><p>Product, grade, quantity, packaging and delivery location.</p></div>
    <div className="alk-step"><b>2</b><strong>Technical review</strong><p>We confirm grade suitability for your application and process.</p></div>
    <div className="alk-step"><b>3</b><strong>Commercial quotation</strong><p>You receive pricing and supply details for your requirement.</p></div></div>
   <p>Prefer to talk? Call <a className="text-link" href={SITE.phone1Href}>{SITE.phone1}</a>, email <a className="text-link" href={`mailto:${SITE.email}`}>{SITE.email}</a>, or <Link className="text-link" href="/enquiry-cart">build an enquiry cart</Link> with multiple grades.</p></div>
  <QuoteForm/></div></section>
 <section className="container section"><SectionHead eyebrow="Expert Help" title="Talk to a Technical Expert"/><ExpertCallback/></section>
</>;}
