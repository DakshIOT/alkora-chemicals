import { seo } from "@/lib/seo";
import { Hero, SectionHead } from "@/components/ui";
import { EnquiryCart } from "@/components/forms";
export const metadata={...seo({title:"Enquiry Cart — Request a Quotation | Alkora Chemicals",
 description:"Add your required Alkora Chemicals products to the enquiry cart and submit quantity, packaging and delivery requirements for a commercial quotation.",
 path:"/enquiry-cart",share:"/images/share/enquiry-cart.jpg"}),robots:{index:false,follow:true}};
export default function Page(){return <>
 <Hero eyebrow="Cart / Request a Quote" image="/images/alkora/quality-packaging.jpg" imageAlt="Alkora Chemicals resin packaging"
  titleLines={["Your Product Selection.","Our Quotation."]}
  sub="Add your required products to the enquiry cart and submit your requirements. Our team will review your selection and contact you with product information and a suitable commercial quotation."/>
 <section className="container section"><SectionHead eyebrow="Enquiry Cart" title="Review & Submit Your Enquiry"/><EnquiryCart/></section>
</>;}
