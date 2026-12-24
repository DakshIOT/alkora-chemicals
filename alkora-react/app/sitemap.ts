// @ts-nocheck
import {CATS,GRADES,SITE_URL,setCatalogData} from '../lib/data';
import {getCatalog} from '../lib/catalog';
export const dynamic='force-dynamic';
export default async function sitemap(){
 setCatalogData(await getCatalog());
 const base=['/','/about/','/products/','/industries/','/applications/','/quality-manufacturing/','/technical-resources/','/contact/','/request-a-quote/','/terms-and-conditions/','/privacy-policy/','/refund-policy/','/pricing/','/shipping-policy/','/disclaimer/','/sitemap/'];
 const cats=Object.keys(CATS).map(k=>'/products/'+k+'/');
 const grades=GRADES.map(g=>'/products/grade/'+g.id+'/');
 return [...base,...cats,...grades].map(u=>({url:SITE_URL+u,lastModified:new Date('2026-12-20'),changeFrequency:u==='/'||u==='/products/'?'weekly':'monthly',priority:u==='/'?1:u==='/products/'||u==='/contact/'?0.9:0.8}));
}
