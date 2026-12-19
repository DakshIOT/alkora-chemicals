import Image from "next/image";
import Link from "next/link";
import { seo } from "@/lib/seo";
import { CtaBand, Hero, SectionHead, TrustBar } from "@/components/ui";
import { CertSection, StatsBand } from "@/components/sections";
import { ExpertCallback } from "@/components/enhancements";
import { asset } from "@/lib/base";
export const metadata=seo({title:"About Alkora Chemicals — Advanced Resin Chemistry",
 description:"ALKORA CHEMICALS provides resin solutions for modern industrial manufacturing — Alkyd, Epoxy and Polyester Resins and Amine Hardeners. Our vision, mission and values.",
 path:"/about",share:"/images/share/about.jpg",keywords:["About Alkora Chemicals","resin company India","Alkora Chemicals vision mission"]});
const values=[
 ["Quality","Quality-focused products and consistent batch performance you can specify with confidence.","/images/alkora/val-quality.jpg","⬢"],
 ["Innovation","Application-led resin development for modern industrial manufacturing requirements.","/images/alkora/val-innovation.jpg","◆"],
 ["Integrity","Honest technical guidance, transparent quotations and long-term customer relationships.","/images/alkora/val-integrity.jpg","◎"],
 ["Customer Commitment","Dependable supply, responsive support and solutions matched to your process.","/images/alkora/val-customer.jpg","♡"]];
export default function About(){return <>
 <Hero eyebrow="About Us" image="/images/alkora/hero-tanks.jpg" imageAlt="Alkora Chemicals resin plant tanks"
  titleLines={["Building Industrial Solutions","Through Advanced","Resin Chemistry"]}
  sub="ALKORA CHEMICALS is focused on providing resin solutions for modern industrial manufacturing. We specialise in Alkyd Resins, Epoxy Resins, Polyester Resins and Amine Hardeners for a wide range of industrial applications.">
  <Link href="/products" className="btn btn--orange">Explore Products →</Link>
  <Link href="/contact" className="btn btn--outline-light">Contact Our Team</Link></Hero>
 <TrustBar items={[{icon:"⬢",title:"Quality Focused",sub:"Consistent batch performance"},{icon:"◆",title:"Technical Understanding",sub:"Application-led support"},{icon:"▦",title:"Dependable Supply",sub:"Bulk packaging options"},{icon:"◎",title:"Customer Satisfaction",sub:"Long-term partnerships"}]}/>
 <section className="container section">
  <div className="grid-2 split--story" style={{alignItems:"center"}}>
   <div data-reveal><p className="eyebrow">Our Story</p><h2>Resin Solutions for Modern Manufacturing</h2>
   <p>From decorative paints and protective coatings to epoxy flooring, marine systems and FRP composites, Alkora Chemicals supplies the resin chemistry behind durable industrial products. Our portfolio spans alkyd binders, epoxy systems, polyester resins and matched amine hardeners, so formulators can source complete, compatible systems from one partner.</p>
   <p>We work the way industrial buyers need: clear technical information, honest quotations against your quantity and delivery location, and technical support from grade selection through scale-up.</p></div>
   <div className="split-media" data-reveal><Image src={asset("/images/alkora/about-story.jpg")} alt="Alkora Chemicals resin manufacturing" width={1000} height={750} style={{width:"100%",height:"100%",objectFit:"cover",borderRadius:"var(--radius)"}}/></div>
  </div></section>
 <section className="container section"><div className="grid-2">
  <article className="panel" data-reveal><p className="eyebrow">Our Vision</p><h2>A Trusted Name in Resins</h2>
   <p>To become a trusted name in the resin and specialty chemicals industry through quality-focused products and long-term customer relationships.</p></article>
  <article className="panel" data-reveal><p className="eyebrow">Our Mission</p><h2>Dependable Resin Solutions</h2>
   <p>To provide dependable resin solutions, understand customer requirements and continuously improve product quality and application performance.</p></article>
 </div></section>
 <section className="container section">
  <SectionHead eyebrow="Our Values" title="What Drives Us" sub="Quality | Innovation | Integrity | Customer Commitment"/>
  <div className="grid-4 values-grid">{values.map(([t,d,img,icon])=><article className="feature-card" key={t} data-reveal>
   <div className="feature-card-body"><span className="feature-icon" aria-hidden="true">{icon}</span><h3>{t}</h3><p>{d}</p></div>
   <Image src={asset(img)} alt={`${t} at Alkora Chemicals`} width={700} height={240}/></article>)}</div>
 </section>
 <section className="container section"><StatsBand/></section>
 <section className="container section"><CertSection/></section>
 <section className="container section"><SectionHead eyebrow="Work With Us" title="Talk to a Technical Expert"/><ExpertCallback/></section>
 <CtaBand image="/images/alkora/cta.jpg"/>
</>;}
