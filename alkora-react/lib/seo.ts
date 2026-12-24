// @ts-nocheck
import type {Metadata} from "next";
import {seoFor,catOf} from "./templates";
import {CATS,GRADES,SITE_URL} from "./data";
const ASSET_ORIGIN=(process.env.NEXT_PUBLIC_ASSET_ORIGIN||SITE_URL).replace(/\/$/,"");
function absImg(src:string){
 if(!src)return ASSET_ORIGIN+"/assets/alkora/share/home.jpg";
 if(/^https?:\/\//i.test(src))return src;
 return ASSET_ORIGIN+"/"+src.replace(/^\//,"");
}
const PATHS={home:"/",about:"/about/",products:"/products/",industries:"/industries/",applications:"/applications/",quality:"/quality-manufacturing/",technical:"/technical-resources/",contact:"/contact/",enquiry:"/enquiry-cart/",quote:"/request-a-quote/",thanks:"/thank-you/",terms:"/terms-and-conditions/",privacy:"/privacy-policy/",refund:"/refund-policy/",pricing:"/pricing/",shipping:"/shipping-policy/",disclaimer:"/disclaimer/",sitemap:"/sitemap/"};
export function meta(page:string):Metadata{
 const m=seoFor(page); const img="/"+m[2].replace(/^\//,"");
 return {title:m[0],description:m[1],keywords:["Alkora Chemicals","resin manufacturer Mumbai","resin supplier Mahim","alkyd resin manufacturer India","epoxy resin supplier Mumbai","polyester resin supplier","amine hardener supplier"],other:{"geo.region":"IN-MH","geo.placename":"Mahim, Mumbai","geo.position":"19.04031;72.83961",ICBM:"19.04031, 72.83961"},alternates:{canonical:SITE_URL+(PATHS[page]||"/")},
 robots:(page==="thanks"||page==="404")?{index:false,follow:false}:page==="enquiry"?{index:false,follow:true}:{index:true,follow:true},
 openGraph:{type:"website",locale:"en_IN",url:SITE_URL+(PATHS[page]||"/"),siteName:"Alkora Chemicals",title:m[0],description:m[1],images:[{url:ASSET_ORIGIN+img,width:1200,height:630}]},
 twitter:{card:"summary_large_image",title:m[0],description:m[1],images:[ASSET_ORIGIN+img]}};
}
export function gradeMeta(id:string):Metadata{
 const g=GRADES.find((x:any)=>x.id===id); if(!g) return meta("404");
 const c=catOf(g);
 const title=g.seoTitle||(g.code+" "+g.name+" | "+c.name+" — Alkora Chemicals");
 const desc=g.seoDescription||[
   g.desc||g.longDesc||"",
   (g.apps&&g.apps.length)?"Applications: "+g.apps.join(", ")+".":"",
   (g.pack&&g.pack.length)?"Packaging: "+g.pack.join(", ")+".":"",
   "Request TDS/SDS and a quotation from Alkora Chemicals, India."
 ].filter(Boolean).join(" ");
 const img=g.img?absImg(g.img):absImg(c.share||c.img);
 return {title,description:desc,alternates:{canonical:SITE_URL+"/products/grade/"+g.id+"/"},
 openGraph:{type:"website",siteName:"Alkora Chemicals",title,description:desc,images:[{url:img,width:1200,height:630}]},
 twitter:{card:"summary_large_image",title,description:desc,images:[img]}};
}
export function catMeta(key:string):Metadata{
 const c=CATS[key]; if(!c) return meta("404");
 const title=c.name+" — Grades, Specs & Quote | Alkora Chemicals";
 const img=absImg(c.share||c.img);
 return {title,description:c.long||c.desc,alternates:{canonical:SITE_URL+"/products/"+key+"/"},
 openGraph:{type:"website",siteName:"Alkora Chemicals",title,description:c.desc||c.long,images:[{url:img,width:1200,height:630}]},
 twitter:{card:"summary_large_image",title,description:c.desc||c.long,images:[img]}};
}
