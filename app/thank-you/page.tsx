import { seo } from "@/lib/seo";
import { ThankYou } from "@/components/forms";
export const metadata={...seo({title:"Thank You — Enquiry Received | Alkora Chemicals",
 description:"Thank you for your enquiry to Alkora Chemicals. Our team will review your resin requirements and respond with product suitability and commercial details.",
 path:"/thank-you",share:"/images/share/thank-you.jpg"}),robots:{index:false,follow:false}};
export default function Page(){return <section className="container section"><ThankYou/></section>;}
