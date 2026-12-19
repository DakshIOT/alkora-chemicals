import type { Metadata } from "next";
import { SITE } from "./data";
export function seo(opts:{title:string;description:string;path:string;share:string;keywords?:string[]}):Metadata{
  const url=`${SITE.url}${opts.path}`;
  return {
    metadataBase:new URL(SITE.url),
    title:opts.title, description:opts.description,
    keywords:opts.keywords??["Alkora Chemicals","resin manufacturer India","alkyd resin","epoxy resin","polyester resin","amine hardener"],
    alternates:{canonical:url},
    openGraph:{title:opts.title,description:opts.description,url,siteName:SITE.name,type:"website",locale:"en_IN",
      images:[{url:`${SITE.url}${opts.share}`,width:1200,height:630,alt:`${opts.title} — Alkora Chemicals`}]},
    twitter:{card:"summary_large_image",title:opts.title,description:opts.description,images:[`${SITE.url}${opts.share}`]},
    robots:{index:true,follow:true},
  };
}
export const orgJsonLd={
 "@context":"https://schema.org","@type":"Organization",name:SITE.name,url:SITE.url,email:SITE.email,
 telephone:SITE.phone1,description:"Alkora Chemicals offers specialised Alkyd, Epoxy and Polyester Resins and Amine Hardeners for industrial applications across India.",
 contactPoint:[{"@type":"ContactPoint",telephone:SITE.phone1,contactType:"sales",areaServed:"IN",availableLanguage:["English","Hindi","Gujarati"]}],
};
