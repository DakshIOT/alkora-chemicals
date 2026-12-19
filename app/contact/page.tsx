import Image from "next/image";
import { SITE } from "@/lib/data";
import { seo } from "@/lib/seo";
import { Hero, SectionHead } from "@/components/ui";
import { ContactForm } from "@/components/forms";
import { ExpertCallback } from "@/components/enhancements";
import { asset } from "@/lib/base";
export const metadata=seo({title:"Contact Alkora Chemicals — Resin Enquiries",
 description:"Connect with ALKORA CHEMICALS for Alkyd, Epoxy and Polyester Resins and Amine Hardeners — product information, technical specifications, quotations and business opportunities. Call +91 89750 90043.",
 path:"/contact",share:"/images/share/contact.jpg",keywords:["contact Alkora Chemicals","Alkora Chemicals phone","info@alkorachemicals.com"]});
export default function Page(){return <>
 <Hero eyebrow="Contact Us" image="/images/alkora/contact-lab.jpg" imageAlt="Contact Alkora Chemicals"
  titleLines={["Let's Connect and Build","Stronger Partnerships"]}
  sub="Whether you are looking for Alkyd Resins, Epoxy Resins, Polyester Resins or Amine Hardeners, we welcome your business enquiries."/>
 <section className="container section">
  <div className="grid-3">
   <article className="panel" data-reveal><p className="eyebrow">Sales Enquiries</p><h3>Request a Quotation</h3>
    <p>Phone: <a className="text-link" href={SITE.phone1Href}>{SITE.phone1}</a> / <a className="text-link" href={SITE.phone2Href}>{SITE.phone2}</a><br/>Email: <a className="text-link" href={`mailto:${SITE.email}`}>{SITE.email}</a></p></article>
   <article className="panel" data-reveal><p className="eyebrow">Technical Support</p><h3>Grade Selection Help</h3>
    <p><a className="text-link" href={SITE.phone2Href}>{SITE.phone2}</a><br/>TDS, SDS &amp; formulation guidance on request.</p></article>
   <article className="panel" data-reveal><p className="eyebrow">Office</p><h3>{SITE.legalName}</h3><p>{SITE.address}</p></article>
  </div></section>
 <section className="container section"><div className="grid-2 split--contact">
  <div data-reveal><SectionHead eyebrow="Send an Enquiry" title="Product Information, Specifications & Quotations"/>
   <p className="section-sub">Connect with ALKORA CHEMICALS for product information, technical specifications, quotations and business opportunities.</p>
   <Image src={asset("/images/alkora/contact-map.jpg")} alt="Alkora Chemicals location map" width={900} height={560} style={{width:"100%",borderRadius:"var(--radius)",marginTop:"1rem"}}/></div>
  <ContactForm/></div></section>
 <section className="container section"><SectionHead eyebrow="Expert Help" title="Request a Callback"/><ExpertCallback/></section>
</>;}
