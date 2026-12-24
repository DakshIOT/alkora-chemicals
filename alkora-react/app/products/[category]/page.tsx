// @ts-nocheck
import {notFound} from 'next/navigation';
import PageShell from '../../../components/PageShell';
import {catMeta} from '../../../lib/seo';
import {CATS,GRADES,setCatalogData} from '../../../lib/data';
import {getCatalog} from '../../../lib/catalog';
import {hero,crumbs,gradeCard,secHead,ctaBanner,icon,esc,emptyState} from '../../../lib/templates';
export const dynamic='force-dynamic';
export const dynamicParams=true;
export async function generateStaticParams(){
 setCatalogData(await getCatalog());
 return Object.keys(CATS).map(category=>({category}));
}
export async function generateMetadata({params}){
 setCatalogData(await getCatalog());
 const {category}=await params;
 return catMeta(category);
}
export default async function Page({params}){
 setCatalogData(await getCatalog());
 const {category}=await params;
 const c=CATS[category];
 if(!c)notFound();
 const grades=GRADES.filter(g=>g.cat===category);
 const m=c.name.match(/^(.*?)\s+(Resins|Hardeners)$/);
 const title=m?esc(m[1])+' <span class="accent">'+esc(m[2])+'</span>':esc(c.name);
 const html=hero({eyebrow:c.name+' · Alkora Chemicals',title,sub:c.long||c.desc,img:c.img,alt:c.name+' by Alkora Chemicals',
  cta:'<a class="btn btn-orange" href="/enquiry-cart/">'+icon('cart')+'View Enquiry Cart</a><button class="btn btn-ghost" onclick="openQuote()">'+icon('doc')+'Request a Quote</button>',
  chips:[[grades.length+' Grades','layers','/products/'],['TDS / SDS on Request','doc','/technical-resources/']]})
 +'<section><div class="wrap">'+crumbs([["Home","home"],["Products","products"],[c.name]])
 +secHead(c.name,grades.length+' Grades Available',c.desc)
 +(grades.length
   ?'<div class="grid4">'+grades.map((g,i)=>gradeCard(g,i)).join('')+'</div>'
   :emptyState('No grades are currently listed in '+c.name,'Please contact our team for current availability, or browse the full catalogue.'))
 +'</div></section>'+ctaBanner();
 return <PageShell html={html}/>;
}
