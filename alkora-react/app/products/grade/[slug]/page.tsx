// @ts-nocheck
import {notFound} from 'next/navigation';
import PageShell from '../../../../components/PageShell';
import {gradeMeta} from '../../../../lib/seo';
import {GRADES,SITE_URL,setCatalogData} from '../../../../lib/data';
import {getCatalog} from '../../../../lib/catalog';
import {pageProduct,catOf} from '../../../../lib/templates';
export const dynamic='force-dynamic';
export const dynamicParams=true;
export async function generateStaticParams(){
 setCatalogData(await getCatalog());
 return GRADES.map(g=>({slug:g.id}));
}
export async function generateMetadata({params}){
 setCatalogData(await getCatalog());
 const {slug}=await params;
 return gradeMeta(slug);
}
export default async function Page({params}){
 setCatalogData(await getCatalog());
 const {slug}=await params;
 const g=GRADES.find(x=>x.id===slug);
 if(!g)notFound();
 const origin=(process.env.NEXT_PUBLIC_ASSET_ORIGIN||SITE_URL).replace(/\/$/,'');
 const image=g.img?(/^https?:\/\//i.test(g.img)?g.img:origin+'/'+g.img.replace(/^\//,''))
   :origin+"/"+String(catOf(g).share||catOf(g).img||"/assets/hero-products.jpg").replace(/^\//,"");
 const ld={"@context":"https://schema.org","@type":"Product","name":g.code+" "+g.name,"description":g.desc||g.longDesc||"","category":catOf(g).name,"brand":{"@type":"Brand","name":"Alkora Chemicals"},"image":image,"sku":g.code,"url":SITE_URL+"/products/grade/"+g.id+"/","manufacturer":{"@type":"Organization","name":"Alkora Chemicals","email":"info@alkorachemicals.com","address":{"@type":"PostalAddress","streetAddress":"Shop 2B, Ground Floor, 94 Dinath Building, Cadell Road, Mahim","addressLocality":"Mumbai","addressRegion":"Maharashtra","postalCode":"400016","addressCountry":"IN"}}};
 return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(ld).replace(/</g,'\\u003c')}}/><PageShell html={pageProduct(slug)}/></>;
}
