import { Suspense } from "react";
import { seo } from "@/lib/seo";
import { CtaBand, Hero, SectionHead } from "@/components/ui";
import { CategoryGrid } from "@/components/sections";
import Catalog from "@/components/catalog";
import { RecentlyViewedStrip } from "@/components/enhancements";
export const metadata=seo({title:"Our Products — Alkyd, Epoxy, Polyester Resins & Amine Hardeners | Alkora Chemicals",
 description:"Explore Alkora Chemicals industrial resins and curing systems: Alkyd Resins, Epoxy Resins, Polyester Resins and Amine Hardeners. View grades, specifications and request a quote.",
 path:"/products",share:"/images/share/products.jpg",keywords:["Alkora Chemicals products","alkyd resin grades","epoxy resin grades","polyester resin grades","amine hardener grades","resin catalogue India"]});
export default function Products(){return <>
 <Hero eyebrow="Our Products" image="/images/alkora/hero.jpg" imageAlt="Alkora Chemicals resin products"
  titleLines={["Specialised Resin Solutions","for Every Industry"]}
  sub="Explore our range of industrial resins and curing systems, developed to address different manufacturing and application requirements."/>
 <section className="container section"><SectionHead eyebrow="Product Families" title="Four Resin Families, One Technical Partner"/><CategoryGrid/></section>
 <section className="container section">
  <SectionHead eyebrow="Grade Catalogue" title="Browse All Grades" sub="Filter by family or application, shortlist grades, and add them to your enquiry cart for a quotation."/>
  <Suspense fallback={<p>Loading grades…</p>}><Catalog/></Suspense>
  <RecentlyViewedStrip/>
 </section>
 <CtaBand/>
</>;}
