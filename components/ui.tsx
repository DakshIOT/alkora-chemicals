import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { AmbientVideo } from "./ambient-video";
import { QuoteButton } from "./quote-modal";
import { asset } from "@/lib/base";
const VIDEO_FOR_IMAGE:Record<string,string>={"/images/alkora/hero.jpg":"/videos/alkora/hero-pour.mp4","/images/alkora/hero-tanks.jpg":"/videos/alkora/plant-tanks.mp4","/images/alkora/cta.jpg":"/videos/alkora/plant-tanks.mp4","/images/alkora/why.jpg":"/videos/alkora/lab.mp4","/images/alkora/contact-lab.jpg":"/videos/alkora/lab.mp4","/images/alkora/quality-lab.jpg":"/videos/alkora/lab.mp4"};
export function MaskedTitle({lines}:{lines:ReactNode[]}){return <>{lines.map((l,i)=><span className="mask-line" key={i}><span>{l}</span></span>)}</>;}
export function Hero({eyebrow,titleLines,sub,image,imageAlt,children,tall=false}:{eyebrow:ReactNode;titleLines:ReactNode[];sub:ReactNode;image:string;imageAlt:string;children?:ReactNode;tall?:boolean}){
 const video=VIDEO_FOR_IMAGE[image];
 return <section className={`hero${tall?" hero--tall":""}`}><div className="hero-media" aria-hidden="true">
  <Image src={asset(image)} alt="" width={2048} height={1152} priority data-parallax="8"/>
  {video&&<AmbientVideo src={video} poster={image} className="ambient-video"/>}<div className="hero-scrim"/></div>
  <div className="container hero-inner"><p className="eyebrow eyebrow--light" data-hero-fade>{eyebrow}</p>
  <h1 className="hero-title"><MaskedTitle lines={titleLines}/></h1><p className="hero-sub" data-hero-fade>{sub}</p>
  {children&&<div className="hero-ctas" data-hero-fade>{children}</div>}</div><span className="sr-only">{imageAlt}</span></section>;
}
export function TrustBar({items}:{items:Array<{icon:string;title:ReactNode;sub:ReactNode}>}){
 return <div className="container"><div className="trust-bar" data-reveal>{items.map(it=><div className="trust-item" key={String(it.title)}><span className="trust-icon" aria-hidden="true">{it.icon}</span><div><strong>{it.title}</strong><span>{it.sub}</span></div></div>)}</div></div>;
}
export function CtaBand({eyebrow="Request a Quote",title="Tell Us Your Resin Requirements",sub="Share your product selection, required quantity and application details — our team will review suitability and respond with commercial details.",image="/images/alkora/cta.jpg"}:{eyebrow?:ReactNode;title?:ReactNode;sub?:ReactNode;image?:string}){
 const video=VIDEO_FOR_IMAGE[image];
 return <section className="container section"><div className="cta-band" data-reveal><div className="cta-media" aria-hidden="true">
 <Image src={asset(image)} alt="" width={1200} height={640} data-parallax="10"/>{video&&<AmbientVideo src={video} poster={image} className="ambient-video"/>}</div>
 <div className="cta-copy"><p className="eyebrow eyebrow--light">{eyebrow}</p><h2>{title}</h2><p>{sub}</p>
 <div className="hero-ctas"><QuoteButton className="btn btn--orange">Request a Quotation →</QuoteButton>
 <Link href="/products" className="btn btn--outline-light">Explore Products</Link></div></div></div></section>;
}
export function Marquee({items}:{items:string[]}){const row=[...items,...items];return <div className="marquee" aria-hidden="true"><div className="marquee-track">{row.map((it,i)=><span key={i}>{it} <em>◆</em></span>)}</div></div>;}
export function SectionHead({eyebrow,title,sub,link}:{eyebrow?:ReactNode;title:ReactNode;sub?:ReactNode;link?:{href:string;label:ReactNode}}){
 return <div className="section-head" data-reveal><div>{eyebrow&&<p className="eyebrow">{eyebrow}</p>}<h2>{title}</h2>{sub&&<p className="section-sub">{sub}</p>}</div>
 {link&&<Link href={link.href} className="text-link">{link.label} <span aria-hidden="true">→</span></Link>}</div>;
}
export function Faqs({items}:{items:string[][]}){
 return <div className="alk-faqs">{items.map(([q,a])=><details key={q} className="alk-faq" data-reveal><summary>{q}</summary><p>{a}</p></details>)}</div>;
}
