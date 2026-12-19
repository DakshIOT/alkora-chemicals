import { industries } from "@/lib/data";
import { seo } from "@/lib/seo";
import { CtaBand, Hero, SectionHead } from "@/components/ui";
import { TopicCard } from "@/components/sections";
export const metadata=seo({title:"Industries We Serve — Resin Solutions | Alkora Chemicals",
 description:"Alkora Chemicals resin portfolio serves paints & coatings, construction chemicals, automotive, protective coatings, powder coatings, marine, adhesives and FRP composite industries.",
 path:"/industries",share:"/images/share/industries.jpg",keywords:["Alkora Chemicals industries","resins for paints coatings","resins for construction chemicals","marine resin supplier","FRP resin manufacturer"]});
export default function Industries(){return <>
 <Hero eyebrow="Industries We Serve" image="/images/alkora/hero-tanks.jpg" imageAlt="Alkora Chemicals serving industrial sectors"
  titleLines={["Supporting Industries Through","Advanced Resin Solutions"]}
  sub="Our resin portfolio serves diverse industrial sectors, providing suitable materials for different manufacturing processes and application requirements."/>
 <section className="container section"><SectionHead eyebrow="Sectors" title="Eight Industries, One Resin Partner"/>
  <div className="grid-2">{industries.map(t=><TopicCard key={t.slug} t={t}/>)}</div></section>
 <CtaBand/></>;}
