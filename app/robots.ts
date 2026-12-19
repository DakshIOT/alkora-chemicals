export const dynamic = "force-static";
import type { MetadataRoute } from "next";
import { SITE } from "@/lib/data";
export default function robots():MetadataRoute.Robots{
 return {rules:{userAgent:"*",allow:"/",disallow:["/thank-you"]},sitemap:`${SITE.url}/sitemap.xml`};
}
