export const SITE = {
  name: "Alkora Chemicals",
  legalName: "ALKORA CHEMICALS",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://www.alkorachemicals.com",
  email: "info@alkorachemicals.com",
  phone1: "+91 89750 90043",
  phone2: "+91 84217 22567",
  phone1Href: "tel:+918975090043",
  phone2Href: "tel:+918421722567",
  whatsapp: "918975090043",
  // Template placeholder address — client to confirm before launch.
  address: "Plot 42, GIDC Industrial Estate, Bharuch, Gujarat 392001, India",
  area: "Bharuch, Gujarat",
  tagline: "Advanced Resin Solutions for Industrial Applications",
};

export interface Category {
  slug: string; name: string; short: string; image: string; share: string;
  blurb: string; homeLine: string; description: string; applications: string[]; color: string;
}
export const categories: Category[] = [
  { slug:"alkyd-resins", name:"Alkyd Resins", short:"Alkyd", image:"/images/alkora/cat-alkyd.jpg", share:"/images/share/alkyd-resins.jpg", color:"#8f520e",
    homeLine:"Solutions for decorative and industrial coatings.",
    blurb:"Resin binders for decorative paints, synthetic enamels, primers and industrial coating formulations.",
    description:"Alkora alkyd resins are engineered for gloss, flow, adhesion and durable film formation across decorative and industrial coatings. Long, medium and short oil lengths, plus styrenated, urethane-modified and water-reducible variants, let formulators balance drying speed, hardness, flexibility and cost for enamels, primers and metal finishes.",
    applications:["Decorative paints & enamels","Industrial metal coatings","Primers & undercoats","Automotive refinishes"] },
  { slug:"epoxy-resins", name:"Epoxy Resins", short:"Epoxy", image:"/images/alkora/cat-epoxy.jpg", share:"/images/share/epoxy-resins.jpg", color:"#1c6247",
    homeLine:"Resin systems for flooring, protective coatings and adhesives.",
    blurb:"High-performance resin systems for industrial coatings, epoxy flooring, adhesives and protective linings.",
    description:"Alkora epoxy resins deliver adhesion, chemical resistance and mechanical strength for demanding industrial environments. Liquid and solid DGEBA, novolac, flexible and waterborne systems support flooring, tank and pipeline lining, adhesives, powder coatings and corrosion-protection formulations.",
    applications:["Epoxy flooring","Tank & pipeline lining","Industrial protective coatings","Adhesives & sealants"] },
  { slug:"polyester-resins", name:"Polyester Resins", short:"Polyester", image:"/images/alkora/cat-polyester.jpg", share:"/images/share/polyester-resins.jpg", color:"#17617d",
    homeLine:"Solutions for FRP and composite manufacturing.",
    blurb:"Resin solutions for FRP manufacturing, fibreglass products, composite materials and moulding applications.",
    description:"Alkora polyester resins serve both coating and composite manufacturers: saturated systems for powder and coil coatings, and unsaturated, isophthalic, orthophthalic and vinyl-ester systems for FRP, fibreglass, moulding and corrosion-resistant composite parts with controlled cure and dependable laminate quality.",
    applications:["FRP & composite manufacturing","Powder coatings","Fibreglass products","Moulding applications"] },
  { slug:"amine-hardeners", name:"Amine Hardeners", short:"Amine Hardeners", image:"/images/alkora/cat-amine.jpg", share:"/images/share/amine-hardeners.jpg", color:"#6d3484",
    homeLine:"Curing solutions for epoxy resin systems.",
    blurb:"Specialised curing agents for epoxy systems used in industrial coatings, flooring and adhesive formulations.",
    description:"Alkora amine hardeners are matched to epoxy systems for controlled pot life, cure speed, flexibility and chemical resistance. Polyamide, cycloaliphatic, modified aliphatic and phenalkamine curing agents support coatings, flooring, adhesives and lining applications in varied site conditions.",
    applications:["Epoxy flooring systems","Protective coatings","Adhesive formulations","Marine & lining systems"] },
];
export const categoryBySlug = (s:string)=>categories.find(c=>c.slug===s);

export interface Grade {
  code:string; slug:string; name:string; category:string; family:string;
  blurb:string; description:string; applications:string[]; features:string[];
  specs:Array<[string,string]>; viscosity:[number,number]; gardner:number;
  packaging:string[]; image:string; share:string;
}

function grade(code:string,cat:string,family:string,blurb:string,apps:string[],nv:string,visc:[number,number],acid:string,gardner:number,extra:[string,string]):Grade{
  const slug=code.toLowerCase();
  const c=categories.find(x=>x.short===cat)!;
  return { code, slug, category:cat, family, name:`${code} ${family} ${cat==="Amine Hardeners"?"Hardener":cat+" Resin"}`,
    blurb, applications:apps,
    description:`${code} is a ${family.toLowerCase()} ${cat.toLowerCase()} grade from Alkora Chemicals, developed for ${apps.slice(0,2).join(" and ").toLowerCase()} where consistent batch quality, predictable processing and dependable end-film performance matter. Our technical team can help match ${code} to your formulation, cure schedule and packaging requirement — request a quotation or technical data sheet for full guidance.`,
    features:["Consistent batch-to-batch quality","Technical and formulation support","Bulk and custom packaging options","TDS & SDS available on request"],
    specs:[["Appearance","Clear to pale amber liquid"],["Non-volatile content",nv],["Viscosity",`${visc[0].toLocaleString("en-IN")}–${visc[1].toLocaleString("en-IN")} cP at 25 °C`],["Acid value",acid],["Gardner colour",`≤ ${gardner}`],extra,["Shelf life","12 months in sealed container"]],
    viscosity:visc, gardner, packaging:["200 kg drum","1,000 kg IBC","Custom packaging on request"],
    image:`/images/alkora/grade-${slug}.jpg`, share:`/images/share/${slug}.jpg` };
}
export const grades:Grade[]=[
 grade("AK-240","Alkyd","Long Oil","High-gloss long oil alkyd for decorative enamels with excellent flow and brushability.",["Decorative paints & enamels","Household enamels","Wood coatings"],"70 ± 2 %",[2000,4000],"≤ 12",8,["Oil length","≈ 62 %"]),
 grade("AK-320","Alkyd","Medium Oil","Balanced medium oil alkyd for synthetic enamels, primers and industrial finishes.",["Synthetic enamels","Primers & undercoats","Industrial metal coatings"],"70 ± 2 %",[2500,4500],"≤ 10",8,["Oil length","≈ 55 %"]),
 grade("AK-410","Alkyd","Short Oil","Fast-drying short oil alkyd for stoving enamels and hard industrial coatings.",["Stoving enamels","Industrial metal coatings","Automotive primers"],"70 ± 2 %",[3000,6000],"≤ 12",9,["Oil length","≈ 38 %"]),
 grade("AK-515","Alkyd","Styrenated","Styrenated alkyd with rapid air drying for hammer finishes and quick-dry primers.",["Quick-dry primers","Hammer-tone finishes","Metal coatings"],"60 ± 2 %",[1500,3000],"≤ 8",7,["Drying","Fast air-dry"]),
 grade("AK-620","Alkyd","Urethane-Modified","Urethane-modified alkyd for abrasion-resistant floor and wood coatings.",["Floor coatings","Wood coatings","Decorative enamels"],"55 ± 2 %",[800,1800],"≤ 6",6,["Abrasion resistance","High"]),
 grade("AK-730","Alkyd","Water-Reducible","Water-reducible alkyd for low-VOC industrial and decorative coating systems.",["Low-VOC coatings","Industrial primers","Decorative paints"],"75 ± 2 %",[4000,8000],"≤ 45",10,["Reduction","Water / co-solvent"]),
 grade("EP-450","Epoxy","Liquid DGEBA","Standard liquid epoxy resin for flooring, adhesives and protective coatings.",["Epoxy flooring","Adhesives & sealants","Protective coatings"],"100 % (liquid)",[11000,15000],"—",2,["Epoxy equivalent weight","182–192 g/eq"]),
 grade("EP-520","Epoxy","Solid","Solid epoxy resin for powder coatings and high-build protective systems.",["Powder coatings","Protective coatings","Can & coil coatings"],"100 % (solid)",[4000,7000],"—",2,["Softening point","65–75 °C"]),
 grade("EP-610","Epoxy","Novolac","Novolac epoxy for high chemical and heat resistance in linings and composites.",["Tank & pipeline lining","Chemical-resistant coatings","Composites"],"100 % (liquid)",[8000,14000],"—",4,["Functionality","Multifunctional"]),
 grade("EP-720","Epoxy","Flexible","Flexible epoxy resin for crack-bridging membranes and resilient flooring.",["Waterproofing coatings","Flexible flooring","Sealants"],"100 % (liquid)",[5000,9000],"—",3,["Elongation","High"]),
 grade("EP-810","Epoxy","Waterborne","Waterborne epoxy dispersion for low-VOC primers and floor coatings.",["Low-VOC primers","Epoxy flooring","Metal coatings"],"55 ± 2 %",[500,1500],"—",3,["VOC","Low"]),
 grade("PE-120","Polyester","Saturated","Saturated polyester for durable powder and coil coating formulations.",["Powder coatings","Coil coatings","Appliance finishes"],"100 % (solid)",[3000,6000],"≤ 35",3,["Glass transition","≈ 60 °C"]),
 grade("PE-230","Polyester","Unsaturated GP","General-purpose unsaturated polyester for FRP laminates and moulded parts.",["FRP & composite manufacturing","Fibreglass products","Moulding applications"],"62 ± 2 %",[350,550],"≤ 25",4,["Gel time","15–25 min"]),
 grade("PE-340","Polyester","Isophthalic","Isophthalic polyester for marine and corrosion-resistant composite parts.",["Marine composites","Chemical tanks","FRP products"],"58 ± 2 %",[450,700],"≤ 20",4,["Chemical resistance","High"]),
 grade("PE-450","Polyester","Orthophthalic","Orthophthalic polyester for economical general-purpose FRP manufacturing.",["FRP panels","Fibreglass products","Moulding applications"],"60 ± 2 %",[300,500],"≤ 28",5,["Cure","MEKP initiated"]),
 grade("PE-560","Polyester","Vinyl Ester","Vinyl ester resin for aggressive chemical service and high-strength laminates.",["Chemical-resistant lining","Marine composites","Industrial tanks"],"55 ± 2 %",[250,450],"≤ 12",5,["Heat resistance","High"]),
 grade("AH-60","Amine Hardeners","Polyamide","Polyamide hardener for flexible, adherent epoxy coatings and adhesives.",["Protective coatings","Adhesives & sealants","Epoxy primers"],"100 % (liquid)",[8000,15000],"Amine value 220–260",10,["Pot life","4–6 hours"]),
 grade("AH-75","Amine Hardeners","Cycloaliphatic","Cycloaliphatic amine hardener for glossy, chemical-resistant epoxy floors.",["Epoxy flooring","Protective coatings","Tank lining"],"100 % (liquid)",[300,600],"Amine value 280–320",3,["Pot life","30–45 min"]),
 grade("AH-90","Amine Hardeners","Modified Aliphatic","Modified aliphatic hardener for fast cure in coatings and adhesive systems.",["Industrial coatings","Adhesive formulations","Flooring systems"],"100 % (liquid)",[400,900],"Amine value 300–350",5,["Pot life","25–40 min"]),
 grade("AH-110","Amine Hardeners","Phenalkamine","Phenalkamine hardener for surface-tolerant marine and protective coatings.",["Marine protective coatings","Surface-tolerant primers","Tank lining"],"100 % (liquid)",[3000,6000],"Amine value 240–280",14,["Cure at low temperature","Yes"]),
];
export const gradeBySlug=(s:string)=>grades.find(g=>g.slug===s);
export const gradesByCategory=(short:string)=>grades.filter(g=>g.category===short);

export interface Topic{slug:string;name:string;image:string;share:string;blurb:string;description:string;points:string[]}
function topic(slug:string,name:string,img:string,blurb:string,points:string[]):Topic{
 return {slug,name,image:`/images/alkora/${img}.jpg`,share:`/images/share/${slug}.jpg`,blurb,points,
 description:`${blurb} Alkora Chemicals supports manufacturers with resin systems selected for process conditions, substrate, cure schedule and end-use performance, backed by technical guidance from grade selection through scale-up. Share your application requirements and our team will recommend suitable Alkora grades and packaging.`};
}
export const industries:Topic[]=[
 topic("paints-coatings","Paints & Coatings","ind-paints","Resin binders for decorative paints, enamels, primers and protective coatings.",["Alkyd binders for gloss and flow","Epoxy systems for protection","Water-reducible low-VOC options"]),
 topic("construction-chemicals","Construction Chemicals","ind-construction","Resin systems for epoxy flooring, concrete protection and specialised construction formulations.",["Epoxy flooring systems","Concrete protection","Waterproofing formulations"]),
 topic("automotive","Automotive & Auto Ancillary","ind-automotive","Resin solutions for automotive coatings and component finishing.",["Primers and topcoats","Component finishing","Fast-drying systems"]),
 topic("protective-coatings","Industrial Protective Coatings","ind-protective","Materials for corrosion protection and industrial surface coatings.",["Corrosion protection","Chemical resistance","High-build systems"]),
 topic("powder-coatings","Powder Coatings","ind-powder","Suitable epoxy and polyester resin technologies for thermosetting powder coatings.",["Saturated polyester resins","Solid epoxy resins","Durable thermoset films"]),
 topic("marine-shipbuilding","Marine & Shipbuilding","ind-marine","Resin systems for marine protective coatings and composite applications.",["Marine protective coatings","Composite laminates","Surface-tolerant primers"]),
 topic("adhesives-sealants","Adhesives & Sealants","ind-adhesives","Resin and curing systems for industrial bonding applications.",["Epoxy adhesive systems","Flexible sealants","Matched hardeners"]),
 topic("frp-composites","FRP & Composite Manufacturing","ind-frp","Polyester and epoxy resin solutions for fibreglass and composite products.",["GP and isophthalic polyesters","Vinyl ester systems","Moulding resins"]),
];
export const applications:Topic[]=[
 topic("industrial-metal-coatings","Industrial Metal Coatings","app-metal","Resin solutions for protective and decorative metal finishes.",["Alkyd and epoxy binders","Hard, adherent films","Primer-to-topcoat systems"]),
 topic("decorative-paints-enamels","Decorative Paints & Enamels","app-decorative","Alkyd resin systems for attractive and durable coating formulations.",["High gloss and flow","Brushability","Colour retention"]),
 topic("epoxy-flooring","Epoxy Flooring","app-flooring","Epoxy resin and hardener systems for industrial and commercial flooring.",["Self-levelling systems","Chemical resistance","Matched hardeners"]),
 topic("powder-coating-applications","Powder Coatings","app-powder","Resin technologies for durable thermosetting powder coating formulations.",["Polyester and epoxy systems","Smooth cured films","Outdoor durability"]),
 topic("tank-pipeline-lining","Tank & Pipeline Lining","app-tank","Epoxy systems for suitable industrial protective lining applications.",["Novolac epoxy options","Chemical resistance","Phenalkamine curing"]),
 topic("automotive-primers-topcoats","Automotive Primers & Topcoats","app-automotive","Resin solutions for automotive coating formulations.",["Short-oil alkyds","Fast drying","Hard glossy films"]),
 topic("waterproofing-coatings","Waterproofing Coatings","app-waterproofing","Suitable resin systems for protective and waterproofing formulations.",["Flexible epoxy systems","Crack bridging","Concrete adhesion"]),
 topic("marine-protective-coatings","Marine Protective Coatings","app-marine","Resin systems for marine and corrosion protection applications.",["Surface-tolerant primers","Corrosion protection","Composite repair"]),
];

export const faqs=[
 ["Does Alkora Chemicals publish product prices?","No. Resin pricing depends on grade, quantity, packaging and delivery location, so Alkora Chemicals works on a request-a-quote system. Add grades to the enquiry cart or submit the quote form and our team will respond with product information and a suitable commercial quotation."],
 ["Which resin families does Alkora Chemicals offer?","Alkora Chemicals offers Alkyd Resins, Epoxy Resins, Polyester Resins and Amine Hardeners for paints, coatings, construction, automotive, marine, adhesive and composite industries."],
 ["How do I request a quotation?","Select grades on the Products pages, add them to your enquiry cart with quantity, packaging preference and delivery location, then submit your details. You can also use the Request a Quote or Contact forms, call +91 89750 90043, or email info@alkorachemicals.com."],
 ["Can I get a Technical Data Sheet (TDS) or Safety Data Sheet (SDS)?","Yes. TDS, SDS, product catalogue, specifications and storage and handling guidelines are available on request through the Technical Resources page or the download-pack form on each grade page."],
 ["What packaging options are available?","Grades are typically supplied in 200 kg drums and 1,000 kg IBCs, with custom packaging available on request depending on the product and order quantity."],
 ["Can Alkora help select the right grade for my application?","Yes. Share your substrate, application method, cure conditions and performance requirements through the quote form or expert callback, and our technical team will recommend suitable grades."],
 ["Which industries does Alkora Chemicals serve?","Paints and coatings, construction chemicals, automotive and auto ancillary, industrial protective coatings, powder coatings, marine and shipbuilding, adhesives and sealants, and FRP and composite manufacturing."],
 ["How quickly will Alkora respond to an enquiry?","Our team reviews every enquiry and typically responds within one to two business days with product suitability guidance and commercial details."],
];
export const qualityAreas=["Raw Material Inspection","Manufacturing Process Control","Laboratory Testing","Finished Product Evaluation","Batch Consistency","Safe Packaging and Storage"];
export const resources=["Product Technical Data Sheets (TDS)","Safety Data Sheets (SDS)","Product Catalogue","Product Specifications","Storage and Handling Guidelines"];
