import Image from "next/image";
import { qualityAreas } from "@/lib/data";
import { seo } from "@/lib/seo";
import { CtaBand, Hero, SectionHead } from "@/components/ui";
import { CertSection, StatsBand } from "@/components/sections";
import { asset } from "@/lib/base";
export const metadata=seo({title:"Quality & Manufacturing | Alkora Chemicals",
 description:"At Alkora Chemicals, quality focuses on raw material evaluation, manufacturing process monitoring, laboratory testing, finished product evaluation, batch consistency and safe packaging.",
 path:"/quality-manufacturing",share:"/images/share/quality-manufacturing.jpg",keywords:["Alkora Chemicals quality","resin manufacturing quality control","ISO resin manufacturer India"]});
const imgs=["/images/alkora/quality-lab.jpg","/images/alkora/quality-process.jpg","/images/alkora/quality-lab.jpg","/images/alkora/manufacturing.jpg","/images/alkora/quality-process.jpg","/images/alkora/quality-packaging.jpg"];
const copy=[
 "Incoming raw materials are evaluated before they enter production, so variability is caught at the gate — not in your formulation.",
 "Reaction parameters are monitored through manufacturing to keep viscosity, colour and cure behaviour inside specification.",
 "In-process and finished samples are tested in our laboratory against grade specifications before release.",
 "Finished product is evaluated for appearance, non-volatile content, viscosity, acid value and colour as applicable.",
 "Batch records and retained samples support traceability and consistent repeat supply, order after order.",
 "Drums and IBCs are filled, sealed, labelled and stored for safe handling, transport and shelf life."];
export default function Quality(){return <>
 <Hero eyebrow="Quality & Manufacturing" image="/images/alkora/manufacturing.jpg" imageAlt="Alkora Chemicals manufacturing plant"
  titleLines={["Quality Focused.","Performance Driven."]}
  sub="At ALKORA CHEMICALS, quality is an important part of our product philosophy. Our quality approach focuses on raw material evaluation, manufacturing process monitoring and finished product testing."/>
 <section className="container section">
  <SectionHead eyebrow="Our Focus Areas" title="Consistency Through Appropriate Quality Checks"
   sub="We aim to maintain product consistency through appropriate quality checks, technical evaluation and responsible manufacturing practices."/>
  <div className="grid-3">{qualityAreas.map((q,i)=><article className="feature-card" key={q} data-reveal>
   <div className="feature-card-body"><span className="feature-icon" aria-hidden="true">{["⬢","◆","⚗","✓","▦","◎"][i]}</span><h3>{q}</h3><p>{copy[i]}</p></div>
   <Image src={asset(imgs[i])} alt={`${q} at Alkora Chemicals`} width={700} height={240}/></article>)}</div>
 </section>
 <section className="container section"><div className="dark-band rnd-band" data-reveal>
  <div className="dark-band-media"><Image src={asset("/images/alkora/quality-lab.jpg")} alt="Alkora Chemicals quality laboratory" width={1000} height={800} data-parallax="8"/></div>
  <div className="dark-band-copy"><p className="eyebrow eyebrow--light">Laboratory & Technical Evaluation</p>
   <h2>Tested Before It Reaches Your Line</h2>
   <p>Every grade is supported by technical documentation on request — TDS, SDS, specifications and storage and handling guidelines — so your quality team can approve Alkora materials with confidence.</p></div>
 </div></section>
 <section className="container section"><StatsBand/></section>
 <section className="container section"><CertSection/></section>
 <CtaBand image="/images/alkora/cta.jpg"/></>;}
