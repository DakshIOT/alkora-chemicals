import Image from "next/image";
import Link from "next/link";
import { categories, gradesByCategory, type Category, type Topic } from "@/lib/data";
import { CertBadges } from "./enhancements";
import { QuoteButton } from "./quote-modal";
import { asset } from "@/lib/base";
export function CategoryCard({c,home=false}:{c:Category;home?:boolean}){
 return <article className="alk-cat-card" data-reveal>
  <Image src={asset(c.image)} alt={`${c.name} by Alkora Chemicals`} width={800} height={500}/>
  <div className="alk-cat-body"><p className="eyebrow">{gradesByCategory(c.short).length} grades</p><h3>{c.name}</h3><p>{home?c.homeLine:c.blurb}</p>
  <Link href={`/products/${c.slug}`} className="btn btn--olive btn--sm" aria-label={`View ${c.name} products`}><span>View Product Details</span><span className="btn-arrow" aria-hidden="true">→</span></Link></div></article>;
}
export function CategoryGrid({home=false}:{home?:boolean}){return <div className={`grid-4${home?" home-category-grid":""}`}>{categories.map(c=><CategoryCard key={c.slug} c={c} home={home}/>)}</div>;}
export function TopicCard({t}:{t:Topic}){
 return <article className="alk-topic-card alk-topic" id={t.slug} data-reveal>
  <Image src={asset(t.image)} alt={`${t.name} — Alkora Chemicals resin solutions`} width={800} height={600}/>
  <div className="alk-topic-body"><h3>{t.name}</h3><p>{t.description}</p>
  <ul className="alk-checks">{t.points.map(p=><li key={p}>{p}</li>)}</ul>
  <p style={{marginTop:"1rem"}}><QuoteButton className="text-link quote-text-btn" prefill={{context:t.name}}>Enquire for this application →</QuoteButton></p></div></article>;
}
export function StatsBand(){return <div className="stats-band" data-reveal>
 <div className="stat"><strong><span data-count="25">25</span>+</strong><span>Years of Industry Experience</span></div>
 <div className="stat"><strong><span data-count="20">20</span>+</strong><span>Resin Grades Across Alkyd, Epoxy, Polyester &amp; Hardeners</span></div>
 <div className="stat"><strong><span data-count="500">500</span>+</strong><span>Clients Across Industries</span></div>
 <div className="stat stat--reach"><strong>Pan-India &amp; Global Reach</strong><span>Serving customers across domestic &amp; export markets</span></div>
</div>;}
export function CertSection(){return <div data-reveal><p className="eyebrow">Certifications &amp; Compliance</p>
 <h2>Quality You Can Specify With Confidence</h2>
 <p className="section-sub">Alkora Chemicals operates to recognised quality, environmental and safety standards. Hover or tap a badge to see what it means for your supply chain.</p>
 <CertBadges/></div>;}
export function WhyBand(){return <div className="dark-band why-band" data-reveal>
 <div className="dark-band-media"><Image src={asset("/images/alkora/why.jpg")} alt="Alkora Chemicals laboratory resin flask" width={1000} height={900} data-parallax="8"/></div>
 <div className="dark-band-copy"><p className="eyebrow eyebrow--light">Why Choose Alkora · Our Commitment</p>
  <h2>More Than a Supplier — A Technical Partner.</h2>
  <p>Quality, product consistency, technical understanding and customer satisfaction are at the centre of our business approach. We help you select, formulate and scale with confidence.</p>
  <Link href="/quality-manufacturing" className="btn btn--orange">Our Quality Approach →</Link></div>
 <div className="dark-band-list">
  <div><strong>Consistent Quality</strong><span>Batch-to-batch reliability</span></div>
  <div><strong>Application Support</strong><span>Formulation &amp; performance guidance</span></div>
  <div><strong>Manufacturing Expertise</strong><span>Process control &amp; laboratory testing</span></div>
  <div><strong>Dependable Supply</strong><span>Bulk packaging &amp; pan-India dispatch</span></div>
 </div></div>;}
