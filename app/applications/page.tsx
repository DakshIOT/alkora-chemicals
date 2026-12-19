import { applications } from "@/lib/data";
import { seo } from "@/lib/seo";
import { CtaBand, Hero, SectionHead } from "@/components/ui";
import { TopicCard } from "@/components/sections";
export const metadata=seo({title:"Applications — Industrial Coatings, Flooring & Composites | Alkora Chemicals",
 description:"Alkora Chemicals products support industrial metal coatings, decorative paints, epoxy flooring, powder coatings, tank lining, automotive primers, waterproofing and marine protective coatings.",
 path:"/applications",share:"/images/share/applications.jpg",keywords:["Alkora Chemicals applications","epoxy flooring resin","industrial metal coating resin","tank lining epoxy","marine protective coating resin"]});
export default function Applications(){return <>
 <Hero eyebrow="Applications" image="/images/alkora/app-flooring.jpg" imageAlt="Epoxy flooring application with Alkora Chemicals resins"
  titleLines={["Engineered for Diverse","Industrial Applications"]}
  sub="Our products support a wide range of applications across industrial coatings, surface protection, flooring, bonding and composite manufacturing."/>
 <section className="container section"><SectionHead eyebrow="Key Applications" title="Where Alkora Resins Perform"/>
  <div className="grid-2">{applications.map(t=><TopicCard key={t.slug} t={t}/>)}</div></section>
 <CtaBand/></>;}
