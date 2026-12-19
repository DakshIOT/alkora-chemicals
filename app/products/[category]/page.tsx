import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { categories, categoryBySlug, gradesByCategory } from "@/lib/data";
import { seo } from "@/lib/seo";
import { CtaBand, Hero, SectionHead } from "@/components/ui";
import ProductCard from "@/components/product-card";
import { QuoteButton } from "@/components/quote-modal";
import { asset } from "@/lib/base";
export const dynamicParams=false;
export function generateStaticParams(){return categories.map(c=>({category:c.slug}));}
export async function generateMetadata({params}:{params:Promise<{category:string}>}):Promise<Metadata>{
 const c=categoryBySlug((await params).category);if(!c)return {};
 return seo({title:`${c.name} — Grades & Specifications | Alkora Chemicals`,description:`${c.blurb} View Alkora Chemicals ${c.name.toLowerCase()} grades, specifications, applications and packaging. Request a quote.`,
 path:`/products/${c.slug}`,share:c.share,keywords:[`Alkora Chemicals ${c.name.toLowerCase()}`,`${c.name.toLowerCase()} manufacturer India`,`${c.name.toLowerCase()} supplier`,`buy ${c.name.toLowerCase()} bulk`]});
}
export default async function CategoryPage({params}:{params:Promise<{category:string}>}){
 const c=categoryBySlug((await params).category);if(!c)notFound();
 const list=gradesByCategory(c.short);
 return <>
 <Hero eyebrow="Our Products" image={c.image} imageAlt={`${c.name} by Alkora Chemicals`}
  titleLines={[c.name]} sub={c.description}>
  <QuoteButton className="btn btn--orange" prefill={{categorySlug:c.slug}}>Enquire Now →</QuoteButton>
  <Link href="/technical-resources" className="btn btn--outline-light">Request TDS / SDS</Link></Hero>
 <section className="container section">
  <p className="breadcrumb"><Link href="/products">Products</Link> / <b>{c.name}</b></p>
  <SectionHead eyebrow={`${list.length} Grades`} title={`${c.name} Grades`}
   sub={`Applications include ${c.applications.join(", ").toLowerCase()}. Add grades to your enquiry cart for a quotation against your quantity and delivery location.`}/>
  <div className="grid-3 shop-grid">{list.map((g,i)=><ProductCard key={g.slug} grade={g} delay={i%3*60}/>)}</div>
 </section>
 <section className="container section"><SectionHead eyebrow="Other Families" title="Explore More Resin Systems"/>
  <div className="grid-3">{categories.filter(x=>x.slug!==c.slug).map(x=><Link key={x.slug} href={`/products/${x.slug}`} className="industry-card" data-reveal>
   {/* eslint-disable-next-line @next/next/no-img-element */}
   <img src={asset(x.image)} alt={`${x.name} by Alkora Chemicals`}/><span className="industry-card-body"><strong>{x.name}</strong><span className="industry-card-text">{x.homeLine}</span><em>Explore →</em></span></Link>)}</div>
 </section>
 <CtaBand/>
 </>;
}
