import Image from "next/image";
import Link from "next/link";
import { applications, faqs, grades, industries } from "@/lib/data";
import { seo } from "@/lib/seo";
import { CtaBand, Faqs, Marquee, SectionHead, TrustBar } from "@/components/ui";
import HeroSlider from "@/components/hero-slider";
import { CategoryGrid, CertSection, StatsBand, WhyBand } from "@/components/sections";
import ProductCard from "@/components/product-card";
import { ExpertCallback, RecentlyViewedStrip } from "@/components/enhancements";
import { asset } from "@/lib/base";
export const metadata=seo({title:"Alkora Chemicals — Alkyd, Epoxy & Polyester Resin Manufacturer in India",
 description:"ALKORA CHEMICALS offers specialised resin solutions for diverse industrial requirements — Alkyd Resins, Epoxy Resins, Polyester Resins and Amine Hardeners for paints, coatings, construction, automotive, marine and composite industries. Request a quote.",
 path:"/",share:"/images/share/home.jpg",keywords:["Alkora Chemicals","resin manufacturer India","alkyd resin","epoxy resin","polyester resin","amine hardener","industrial resin supplier Gujarat"]});
export default function Home(){
 const featured=[grades[0],grades[6],grades[11],grades[16]];
 return <>
 <HeroSlider/>
 <TrustBar items={[
  {icon:"⬢",title:"Quality-First Manufacturing",sub:"Raw-material inspection to finished-product testing"},
  {icon:"◆",title:"20 Resin Grades",sub:"Alkyd, Epoxy, Polyester & Amine Hardeners"},
  {icon:"◎",title:"Technical Support",sub:"Grade selection & formulation guidance"},
  {icon:"▦",title:"Pan-India Supply",sub:"Drums, IBCs & bags dispatched across India"}]}/>
 <Marquee items={["Alkyd Resins","Epoxy Resins","Polyester Resins","Amine Hardeners","Request a Quote","Technical Support"]}/>
 <section className="container home-intro" data-reveal>
  <div>
   <p className="eyebrow">Alkora Chemicals</p>
   <p className="lead">ALKORA CHEMICALS offers specialised resin solutions for diverse industrial requirements. Our product portfolio includes Alkyd Resins, Epoxy Resins, Polyester Resins and Amine Hardeners, serving the paints, coatings, construction, automotive, marine and composite industries.</p>
  </div>
  <div className="commit">
   <strong>Our Commitment</strong>
   Quality, product consistency, technical understanding and customer satisfaction are at the centre of our business approach.
  </div>
 </section>
 <section className="container section">
  <SectionHead eyebrow="Our Products" title="Specialised Resin Solutions for Every Industry"
   sub="Explore our range of industrial resins and curing systems, developed to address different manufacturing and application requirements."
   link={{href:"/products",label:"View all products"}}/>
  <CategoryGrid home/>
 </section>
 <section className="container section">
  <SectionHead eyebrow="Featured Grades" title="Grades Our Customers Enquire About Most"
   sub="Add grades to your enquiry cart with quantity and packaging — our team responds with product information and a commercial quotation."
   link={{href:"/products",label:"Browse all 20 grades"}}/>
  <div className="grid-4 featured-grades">{featured.map((g,i)=><ProductCard key={g.slug} grade={g} delay={i%3*60}/>)}</div>
  <RecentlyViewedStrip/>
 </section>
 <section className="container section"><WhyBand/></section>
 <section className="container section">
  <SectionHead eyebrow="Industries We Serve" title="Supporting Industries Through Advanced Resin Solutions"
   sub="Our resin portfolio serves diverse industrial sectors, providing suitable materials for different manufacturing processes and application requirements."
   link={{href:"/industries",label:"All industries"}}/>
  <div className="grid-4 home-topic-grid">{industries.slice(0,4).map(t=><Link key={t.slug} href={`/industries#${t.slug}`} className="industry-card" data-reveal>
   <Image src={asset(t.image)} alt={`${t.name} resin solutions by Alkora Chemicals`} width={700} height={520}/><span className="industry-card-body"><strong>{t.name}</strong><span className="industry-card-text">{t.blurb}</span><em>Explore →</em></span></Link>)}</div>
 </section>
 <section className="container section">
  <SectionHead eyebrow="Applications" title="Engineered for Diverse Industrial Applications"
   sub="Industrial coatings, surface protection, flooring, bonding and composite manufacturing."
   link={{href:"/applications",label:"All applications"}}/>
  <div className="grid-4 home-topic-grid">{applications.slice(0,4).map(t=><Link key={t.slug} href={`/applications#${t.slug}`} className="industry-card" data-reveal>
   <Image src={asset(t.image)} alt={`${t.name} with Alkora Chemicals resins`} width={700} height={520}/><span className="industry-card-body"><strong>{t.name}</strong><span className="industry-card-text">{t.blurb}</span><em>Explore →</em></span></Link>)}</div>
 </section>
 <section className="container section"><StatsBand/></section>
 <section className="container section"><CertSection/></section>
 <section className="container section">
  <SectionHead eyebrow="Technical Support" title="Talk to a Technical Expert"
   sub="Not sure which grade fits your formulation? Request a callback and our team will help you select the right resin system."/>
  <ExpertCallback/>
 </section>
 <section className="container section">
  <SectionHead eyebrow="FAQs" title="Frequently Asked Questions"/>
  <Faqs items={faqs.slice(0,5)}/>
  <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({"@context":"https://schema.org","@type":"FAQPage",mainEntity:faqs.slice(0,5).map(([q,a])=>({"@type":"Question",name:q,acceptedAnswer:{"@type":"Answer",text:a}}))})}}/>
 </section>
 <CtaBand/>
 </>;
}
