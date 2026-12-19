export const dynamic = "force-static";
import type { MetadataRoute } from "next";
import { categories, grades, SITE } from "@/lib/data";
export default function sitemap():MetadataRoute.Sitemap{
 const now=new Date();
 const page=(path:string,priority:number)=>({url:`${SITE.url}${path}`,lastModified:now,changeFrequency:"monthly" as const,priority});
 return [
  page("/",1),page("/about",.8),page("/products",.95),page("/industries",.85),page("/applications",.85),
  page("/quality-manufacturing",.8),page("/technical-resources",.8),page("/request-a-quote",.9),page("/contact",.85),page("/enquiry-cart",.5),
  ...categories.map(c=>page(`/products/${c.slug}`,.9)),
  ...grades.map(g=>page(`/products/grade/${g.slug}`,.8)),
 ];
}
