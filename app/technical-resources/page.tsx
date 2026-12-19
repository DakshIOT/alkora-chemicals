import { faqs, resources } from "@/lib/data";
import { seo } from "@/lib/seo";
import { CtaBand, Faqs, Hero, SectionHead } from "@/components/ui";
import { DownloadPack, ExpertCallback } from "@/components/enhancements";
export const metadata=seo({title:"Technical Resources — TDS, SDS & Product Catalogue | Alkora Chemicals",
 description:"Access Alkora Chemicals product information and technical documentation: Technical Data Sheets, Safety Data Sheets, product catalogue, specifications and storage and handling guidelines.",
 path:"/technical-resources",share:"/images/share/technical-resources.jpg",keywords:["Alkora Chemicals TDS","resin safety data sheet","alkyd resin TDS","epoxy resin SDS","Alkora product catalogue"]});
export default function Technical(){return <>
 <Hero eyebrow="Technical Resources" image="/images/alkora/quality-lab.jpg" imageAlt="Alkora Chemicals technical laboratory"
  titleLines={["Technical Information","at Your Fingertips"]}
  sub="Access essential product information and technical documentation to help you understand our resin systems and identify suitable products for your applications."/>
 <section className="container section">
  <SectionHead eyebrow="Available Resources" title="Documentation on Request"
   sub="For additional technical information, please contact our team."/>
  <div className="grid-3">{resources.map((r,i)=><article className="feature-card" key={r} data-reveal>
   <div className="feature-card-body"><span className="feature-icon" aria-hidden="true">{["▤","⚠","▦","⚗","▣"][i]}</span><h3>{r}</h3>
   <p>{["Grade-wise properties, specifications and application guidance for formulation and QC approval.",
        "Hazard, handling, storage, PPE and first-aid information for safe use of Alkora products.",
        "Our complete Alkyd, Epoxy, Polyester and Amine Hardener grade range in one document.",
        "Specification overviews to compare grades against your process requirements.",
        "Recommended storage conditions, shelf life and safe handling practices."][i]}</p></div></article>)}</div>
 </section>
 <section className="container section"><div className="grid-2">
  <div data-reveal><SectionHead eyebrow="Request Documents" title="Download TDS + SDS Pack"/>
   <p className="section-sub">Tell us which grade you are evaluating and our team will share the controlled documents for your records.</p></div>
  <DownloadPack/></div></section>
 <section className="container section"><SectionHead eyebrow="Expert Help" title="Talk to a Technical Expert"/><ExpertCallback/></section>
 <section className="container section"><SectionHead eyebrow="FAQs" title="Frequently Asked Questions"/><Faqs items={faqs}/></section>
 <CtaBand/></>;}
