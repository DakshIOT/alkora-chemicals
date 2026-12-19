import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { categories, gradeBySlug, grades, gradesByCategory, SITE } from "@/lib/data";
import { seo } from "@/lib/seo";
import { CtaBand, SectionHead } from "@/components/ui";
import ProductCard from "@/components/product-card";
import { AddToEnquiry } from "@/components/forms";
import { QuoteButton } from "@/components/quote-modal";
import { DownloadPack, ExpertCallback, RecentlyViewedStrip, SpecVisualisers, WishlistButton } from "@/components/enhancements";
import { asset } from "@/lib/base";
export const dynamicParams=false;
export function generateStaticParams(){return grades.map(g=>({slug:g.slug}));}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{
 const g=gradeBySlug((await params).slug);if(!g)return {};
 return seo({title:`${g.name} | Alkora Chemicals`,description:`${g.blurb} View ${g.code} specifications, applications and packaging from Alkora Chemicals and request a quote.`,
 path:`/products/grade/${g.slug}`,share:g.share,keywords:[g.name,`${g.code} ${g.category.toLowerCase()} resin`,"Alkora Chemicals",`${g.category.toLowerCase()} resin manufacturer India`]});
}
export default async function GradePage({params}:{params:Promise<{slug:string}>}){
 const g=gradeBySlug((await params).slug);if(!g)notFound();
 const cat=categories.find(c=>c.short===g.category)!;
 const related=gradesByCategory(g.category).filter(x=>x.slug!==g.slug).slice(0,3);
 const jsonLd={"@context":"https://schema.org","@type":"Product",name:g.name,sku:g.code,category:g.category,
  description:g.blurb,image:`${SITE.url}${g.share}`,brand:{"@type":"Brand",name:SITE.name},
  manufacturer:{"@type":"Organization",name:SITE.name,url:SITE.url}};
 return <>
 <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(jsonLd)}}/>
 <section className="container section">
  <p className="breadcrumb"><Link href="/products">Products</Link> / <Link href={`/products/${cat.slug}`}>{cat.name}</Link> / <b>{g.code}</b></p>
  <div className="alk-grade-hero">
   <div data-reveal><Image className="main" src={asset(g.image)} alt={`${g.name} by Alkora Chemicals`} width={1000} height={750} priority/>
    <div className="alk-chips">{g.applications.map(a=><span className="alk-chip" key={a}>{a}</span>)}</div></div>
   <div data-reveal><p className="eyebrow">{g.category} · Grade {g.code}</p>
    <h1 style={{fontSize:"clamp(2rem,4vw,3.2rem)"}}>{g.name}</h1>
    <p className="section-sub">{g.description}</p>
    <ul className="alk-checks">{g.features.map(f=><li key={f}>{f}</li>)}</ul>
    <p className="alk-quote-note" style={{marginTop:"1rem"}}>Price on request — quoted against quantity, packaging &amp; delivery location.</p>
    <div className="hero-ctas"><AddToEnquiry slug={g.slug}/>
     <QuoteButton className="btn btn--olive" prefill={{gradeSlug:g.slug}}>Request a Quote</QuoteButton>
     <WishlistButton productId={g.slug} name={g.name}/></div>
    <p style={{marginTop:"1rem",color:"var(--muted)"}}>Packaging: {g.packaging.join(" · ")}</p>
   </div>
  </div>
 </section>
 <section className="container section">
  <SectionHead eyebrow="Technical Specifications" title={`${g.code} Specification Overview`}
   sub="Indicative specification overview — request the controlled Technical Data Sheet for formulation and quality documentation."/>
  <div className="grid-2 split--product-specs">
   <table className="spec-table" data-reveal><thead><tr><th>Property</th><th>{g.code}</th></tr></thead>
    <tbody>{g.specs.map(([k,v])=><tr key={k}><td><strong>{k}</strong></td><td>{v}</td></tr>)}</tbody></table>
   <div data-reveal><SpecVisualisers viscosityMin={g.viscosity[0]} viscosityMax={g.viscosity[1]} gardnerValue={g.gardner}/></div>
  </div>
 </section>
 <section className="container section"><div className="grid-2">
  <div data-reveal><SectionHead eyebrow="Documentation" title="TDS & SDS on Request"/>
   <p className="section-sub">Technical Data Sheets, Safety Data Sheets, product catalogue and storage and handling guidelines are available through our technical resources team.</p></div>
  <DownloadPack productName={g.name} defaultInterest={g.name}/>
 </div></section>
 <section className="container section"><SectionHead eyebrow="Expert Help" title="Talk to a Technical Expert"/><ExpertCallback/></section>
 <section className="container section">
  <SectionHead eyebrow="Related Grades" title={`More ${cat.name}`} link={{href:`/products/${cat.slug}`,label:`All ${cat.name}`}}/>
  <div className="grid-3 shop-grid">{related.map((r,i)=><ProductCard key={r.slug} grade={r} delay={i*60}/>)}</div>
  <RecentlyViewedStrip excludeId={g.slug}/>
 </section>
 <CtaBand/>
 </>;
}
