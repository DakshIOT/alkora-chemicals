import {SITE_URL} from '../lib/data';
export const dynamic='force-static';
export default function robots(){
 const base=new URL(SITE_URL).pathname.replace(/\/$/,'');
 return {rules:{userAgent:'*',allow:'/',disallow:[base+'/enquiry-cart/',base+'/thank-you/',base+'/admin/',base+'/api/admin/']},sitemap:SITE_URL+'/sitemap.xml'};
}
