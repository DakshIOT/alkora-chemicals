// @ts-nocheck
/* Approved catalogue/content data — extracted verbatim */
export const PHONE="+91 89750 90043", PHONE2="+91 84217 22567", WA="918975090043", EMAIL="info@alkorachemicals.com";
export const ADDRESS="Shop 2B, Ground Floor, 94 Dinath Building, Cadell Road, Mahim, Mumbai 400016, Maharashtra, India";
export const MAP_PLACE={label:"Alkora Chemicals",venue:"Alkora Chemicals",address:"Shop 2B, Ground Floor, 94 Dinath Building, Cadell Road, Mahim",locality:"Mumbai",region:"Maharashtra 400016",country:"India",lat:19.04031,lng:72.83961};
export let CATS={
 alkyd:{name:"Alkyd Resins",short:"Alkyd",color:"#cf7326",img:"/assets/cat-alkyd.jpg",share:"/assets/alkora/share/cat-alkyd.jpg",
  desc:"Resin binders for decorative paints, synthetic enamels, primers and industrial coating formulations.",
  long:"Alkora alkyd resins are engineered for gloss, drying performance and pigment wetting across decorative and industrial coatings — from long-oil enamels to fast-drying short-oil systems and water-reducible grades for lower-VOC formulations."},
 epoxy:{name:"Epoxy Resins",short:"Epoxy",color:"#57682e",img:"/assets/cat-epoxy.jpg",share:"/assets/alkora/share/cat-epoxy.jpg",
  desc:"High-performance resin systems for industrial coatings, epoxy flooring, adhesives and protective linings.",
  long:"Liquid, solid, novolac, flexible and waterborne epoxy resins for protective coatings, self-levelling flooring, tank lining, adhesives and composite systems — matched with Alkora amine hardeners for controlled cure."},
 polyester:{name:"Polyester Resins",short:"Polyester",color:"#2e6f73",img:"/assets/cat-polyester.jpg",share:"/assets/alkora/share/cat-polyester.jpg",
  desc:"Resin solutions for FRP manufacturing, fibreglass products, composite materials and moulding applications.",
  long:"Saturated polyester for powder coatings and coil systems, plus unsaturated, isophthalic, orthophthalic and vinyl-ester grades for FRP, pultrusion, casting and chemical-resistant composite fabrication."},
 amine:{name:"Amine Hardeners",short:"Hardener",color:"#8a4b8f",img:"/assets/cat-amino.jpg",share:"/assets/alkora/share/cat-amine.jpg",
  desc:"Specialised curing agents for epoxy systems used in industrial coatings, flooring and adhesive formulations.",
  long:"Polyamide, cycloaliphatic, modified aliphatic and phenalkamine hardeners that tune pot life, cure speed, flexibility and chemical resistance of Alkora epoxy systems for coatings, flooring and adhesives."}
};
/* specs: [label, value] · viz: viscosity 0-100, gardner 1-18, dryHours */
export let GRADES=[
{id:"ak-240",code:"AK-240",cat:"alkyd",name:"Long Oil Alkyd Resin",apps:["Decorative Paints & Enamels","Industrial Metal Coatings"],desc:"High-gloss long-oil alkyd for decorative enamels and architectural paints with excellent brushability, levelling and pigment wetting.",specs:[["Oil length","62–66%"],["Non-volatile content","70 ± 2%"],["Viscosity (25°C)","8–14 poise"],["Acid value","≤ 10 mg KOH/g"],["Colour (Gardner)","≤ 6"],["Solvent","Mineral turpentine"]],pack:["200 kg drum","IBC 1000 kg","Custom"],viz:[38,6,9]},
{id:"ak-320",code:"AK-320",cat:"alkyd",name:"Medium Oil Alkyd Resin",apps:["Industrial Metal Coatings","Automotive Primers & Topcoats"],desc:"Balanced medium-oil alkyd for synthetic enamels, primers and machinery paints — faster dry with durable gloss retention.",specs:[["Oil length","48–52%"],["Non-volatile content","60 ± 2%"],["Viscosity (25°C)","10–16 poise"],["Acid value","≤ 12 mg KOH/g"],["Colour (Gardner)","≤ 7"],["Solvent","Xylene / MTO"]],pack:["200 kg drum","IBC 1000 kg","Custom"],viz:[52,7,6]},
{id:"ak-410",code:"AK-410",cat:"alkyd",name:"Short Oil Alkyd Resin",apps:["Automotive Primers & Topcoats","Industrial Metal Coatings"],desc:"Fast-drying short-oil alkyd for stoving enamels, automotive refinishes and quick-turnaround industrial finishes.",specs:[["Oil length","32–36%"],["Non-volatile content","60 ± 2%"],["Viscosity (25°C)","14–22 poise"],["Acid value","≤ 14 mg KOH/g"],["Colour (Gardner)","≤ 8"],["Solvent","Xylene"]],pack:["200 kg drum","IBC 1000 kg","Custom"],viz:[66,8,3]},
{id:"ak-515",code:"AK-515",cat:"alkyd",name:"Styrenated Alkyd Resin",apps:["Industrial Metal Coatings","Decorative Paints & Enamels"],desc:"Styrene-modified alkyd for very fast air-dry primers and hammer-tone finishes with early hardness development.",specs:[["Oil length","38–42% (styrenated)"],["Non-volatile content","55 ± 2%"],["Viscosity (25°C)","6–11 poise"],["Acid value","≤ 8 mg KOH/g"],["Colour (Gardner)","≤ 6"],["Solvent","Xylene"]],pack:["200 kg drum","IBC 1000 kg","Custom"],viz:[44,6,1.5]},
{id:"ak-620",code:"AK-620",cat:"alkyd",name:"Urethane-Modified Alkyd",apps:["Decorative Paints & Enamels","Waterproofing Coatings"],desc:"Urethane alkyd for premium wood finishes and floor varnishes — high abrasion resistance and water tolerance.",specs:[["Oil length","55–60% (urethane)"],["Non-volatile content","55 ± 2%"],["Viscosity (25°C)","7–12 poise"],["Acid value","≤ 6 mg KOH/g"],["Colour (Gardner)","≤ 5"],["Solvent","Mineral turpentine"]],pack:["200 kg drum","IBC 1000 kg","Custom"],viz:[42,5,8]},
{id:"ak-730",code:"AK-730",cat:"alkyd",name:"Water-Reducible Alkyd",apps:["Decorative Paints & Enamels","Industrial Metal Coatings"],desc:"Water-reducible alkyd for lower-VOC decorative and industrial coatings with conventional enamel performance.",specs:[["Oil length","40–45%"],["Non-volatile content","65 ± 2%"],["Viscosity (25°C)","18–28 poise"],["Acid value","40–55 mg KOH/g"],["Colour (Gardner)","≤ 8"],["Diluent","Water / co-solvent"]],pack:["200 kg drum","IBC 1000 kg","Custom"],viz:[72,8,7]},
{id:"ep-450",code:"EP-450",cat:"epoxy",name:"Liquid Epoxy Resin (DGEBA)",apps:["Epoxy Flooring","Tank & Pipeline Lining","Marine Protective Coatings"],desc:"Standard liquid DGEBA epoxy for solvent-free flooring, protective coatings, adhesives and laminating systems.",specs:[["Epoxy equivalent weight","182–192 g/eq"],["Viscosity (25°C)","11,000–15,000 mPa·s"],["Colour (Gardner)","≤ 1"],["Hydrolysable chlorine","≤ 0.1%"],["Density (25°C)","1.16 g/ml"],["Form","Clear liquid"]],pack:["220 kg drum","IBC 1100 kg","Custom"],viz:[84,1,24]},
{id:"ep-520",code:"EP-520",cat:"epoxy",name:"Solid Epoxy Resin",apps:["Powder Coatings","Industrial Metal Coatings"],desc:"Solid epoxy for powder coatings and high-build protective systems with excellent edge coverage and chemical resistance.",specs:[["Epoxy equivalent weight","700–800 g/eq"],["Softening point","90–100°C"],["Colour (Gardner)","≤ 1"],["Viscosity (solution)","—"],["Form","Flakes / pastilles"],["Application","Powder coating"]],pack:["25 kg bag","500 kg jumbo bag","Custom"],viz:[58,1,0.5]},
{id:"ep-610",code:"EP-610",cat:"epoxy",name:"Novolac Epoxy Resin",apps:["Tank & Pipeline Lining","Marine Protective Coatings"],desc:"High-functionality novolac epoxy for chemical-resistant tank lining, secondary containment and high-temperature service.",specs:[["Epoxy equivalent weight","172–182 g/eq"],["Viscosity (52°C)","1,500–2,500 mPa·s"],["Functionality","3.6 avg."],["Colour (Gardner)","≤ 4"],["Form","Viscous liquid"],["Service","Chemical / heat"]],pack:["220 kg drum","IBC 1100 kg","Custom"],viz:[90,4,36]},
{id:"ep-720",code:"EP-720",cat:"epoxy",name:"Flexible Epoxy Resin",apps:["Waterproofing Coatings","Epoxy Flooring"],desc:"Flexibilised epoxy for crack-bridging waterproofing, expansion-joint systems and impact-resistant flooring.",specs:[["Epoxy equivalent weight","320–380 g/eq"],["Viscosity (25°C)","8,000–14,000 mPa·s"],["Elongation","High"],["Colour (Gardner)","≤ 3"],["Form","Liquid"],["Cure","Amine hardener"]],pack:["200 kg drum","IBC 1000 kg","Custom"],viz:[76,3,24]},
{id:"ep-810",code:"EP-810",cat:"epoxy",name:"Waterborne Epoxy Resin",apps:["Epoxy Flooring","Industrial Metal Coatings"],desc:"Waterborne epoxy dispersion for low-odour primers, floor coatings and industrial maintenance paints.",specs:[["Solids content","55 ± 2%"],["Epoxy equivalent weight","950–1,150 g/eq (solids)"],["Viscosity (25°C)","5,000–12,000 mPa·s"],["pH","7–9"],["Colour","Milky white"],["Diluent","Water"]],pack:["200 kg drum","IBC 1000 kg","Custom"],viz:[62,2,18]},
{id:"pe-120",code:"PE-120",cat:"polyester",name:"Saturated Polyester Resin",apps:["Powder Coatings","Automotive Primers & Topcoats"],desc:"Carboxyl-functional saturated polyester for TGIC/HAA powder coatings with smooth flow and outdoor durability.",specs:[["Acid value","30–36 mg KOH/g"],["Softening point","105–115°C"],["Viscosity (200°C)","3,000–5,000 mPa·s"],["Glass transition","~60°C"],["Form","Chips"],["Cure","TGIC / HAA"]],pack:["25 kg bag","500 kg jumbo bag","Custom"],viz:[54,2,0.4]},
{id:"pe-230",code:"PE-230",cat:"polyester",name:"Unsaturated Polyester Resin (GP)",apps:["Marine Protective Coatings","Tank & Pipeline Lining"],desc:"General-purpose unsaturated polyester for FRP hand lay-up, boat building, tanks and moulded fibreglass products.",specs:[["Viscosity (25°C)","400–600 mPa·s"],["Gel time (25°C)","12–20 min"],["Styrene content","38–42%"],["Acid value","≤ 28 mg KOH/g"],["HDT","~70°C"],["Form","Liquid"]],pack:["220 kg drum","IBC 1100 kg","Custom"],viz:[46,4,5]},
{id:"pe-340",code:"PE-340",cat:"polyester",name:"Isophthalic Polyester Resin",apps:["Tank & Pipeline Lining","Marine Protective Coatings"],desc:"Isophthalic polyester for chemical-resistant FRP, marine laminates and corrosion-protection equipment.",specs:[["Viscosity (25°C)","500–700 mPa·s"],["Gel time (25°C)","15–25 min"],["Styrene content","40–44%"],["Acid value","≤ 22 mg KOH/g"],["HDT","~95°C"],["Form","Liquid"]],pack:["220 kg drum","IBC 1100 kg","Custom"],viz:[50,4,6]},
{id:"pe-450",code:"PE-450",cat:"polyester",name:"Orthophthalic Polyester Resin",apps:["Decorative Paints & Enamels","Waterproofing Coatings"],desc:"Economical orthophthalic polyester for buttons, casting, putties and general moulding applications.",specs:[["Viscosity (25°C)","350–550 mPa·s"],["Gel time (25°C)","10–18 min"],["Styrene content","36–40%"],["Acid value","≤ 30 mg KOH/g"],["HDT","~65°C"],["Form","Liquid"]],pack:["220 kg drum","IBC 1100 kg","Custom"],viz:[42,5,4]},
{id:"pe-560",code:"PE-560",cat:"polyester",name:"Vinyl Ester Resin",apps:["Tank & Pipeline Lining","Marine Protective Coatings"],desc:"Bisphenol-A vinyl ester for aggressive chemical service, flue-gas ducts, scrubbers and high-performance FRP.",specs:[["Viscosity (25°C)","250–450 mPa·s"],["Gel time (25°C)","18–30 min"],["Styrene content","42–46%"],["Acid value","≤ 12 mg KOH/g"],["HDT","~105°C"],["Form","Liquid"]],pack:["220 kg drum","IBC 1100 kg","Custom"],viz:[40,3,8]},
{id:"ah-60",code:"AH-60",cat:"amine",name:"Polyamide Hardener",apps:["Marine Protective Coatings","Industrial Metal Coatings"],desc:"Polyamide curing agent for flexible, adherent epoxy coatings with long pot life and good surface tolerance.",specs:[["Amine value","210–230 mg KOH/g"],["Viscosity (25°C)","30,000–50,000 mPa·s"],["Recommended ratio","100 : 50 (with EP-450)"],["Pot life (25°C)","90–120 min"],["Colour (Gardner)","≤ 8"],["Form","Viscous liquid"]],pack:["200 kg drum","IBC 1000 kg","Custom"],viz:[88,8,36]},
{id:"ah-75",code:"AH-75",cat:"amine",name:"Cycloaliphatic Hardener",apps:["Epoxy Flooring","Tank & Pipeline Lining"],desc:"Cycloaliphatic amine for glossy, chemical-resistant flooring and lining systems with fast return to service.",specs:[["Amine value","260–290 mg KOH/g"],["Viscosity (25°C)","300–600 mPa·s"],["Recommended ratio","100 : 35 (with EP-450)"],["Pot life (25°C)","35–50 min"],["Colour (Gardner)","≤ 2"],["Form","Liquid"]],pack:["180 kg drum","IBC 900 kg","Custom"],viz:[36,2,18]},
{id:"ah-90",code:"AH-90",cat:"amine",name:"Modified Aliphatic Hardener",apps:["Epoxy Flooring","Waterproofing Coatings"],desc:"Modified aliphatic amine for low-temperature cure, damp-surface tolerance and fast-build floor coatings.",specs:[["Amine value","300–340 mg KOH/g"],["Viscosity (25°C)","150–350 mPa·s"],["Recommended ratio","100 : 30 (with EP-450)"],["Pot life (25°C)","25–40 min"],["Colour (Gardner)","≤ 3"],["Form","Liquid"]],pack:["180 kg drum","IBC 900 kg","Custom"],viz:[30,3,12]},
{id:"ah-110",code:"AH-110",cat:"amine",name:"Phenalkamine Hardener",apps:["Marine Protective Coatings","Tank & Pipeline Lining"],desc:"Cashew-derived phenalkamine for surface-tolerant marine and protective coatings curing in cold, humid conditions.",specs:[["Amine value","320–360 mg KOH/g"],["Viscosity (25°C)","1,500–3,500 mPa·s"],["Recommended ratio","100 : 35 (with EP-450)"],["Pot life (25°C)","30–45 min"],["Colour (Gardner)","≤ 14"],["Form","Dark liquid"]],pack:["200 kg drum","IBC 1000 kg","Custom"],viz:[56,14,16]}
];
export let INDUSTRIES=[
["Paints & Coatings","Resin binders for decorative paints, enamels, primers and protective coatings.","/assets/ind-paints.jpg","paint"],
["Construction Chemicals","Resin systems for epoxy flooring, concrete protection and specialised construction formulations.","/assets/ind-construction.jpg","building"],
["Automotive & Auto Ancillary","Resin solutions for automotive coatings and component finishing.","/assets/app-automotive.jpg","car"],
["Industrial Protective Coatings","Materials for corrosion protection and industrial surface coatings.","/assets/app-protective.jpg","shield"],
["Powder Coatings","Suitable epoxy and polyester resin technologies for thermosetting powder coatings.","/assets/alkora/powder.jpg","spray"],
["Marine & Shipbuilding","Resin systems for marine protective coatings and composite applications.","/assets/alkora/marine.jpg","ship"],
["Adhesives & Sealants","Resin and curing systems for industrial bonding applications.","/assets/alkora/adhesive.jpg","link"],
["FRP & Composite Manufacturing","Polyester and epoxy resin solutions for fibreglass and composite products.","/assets/ind-frp.jpg","layers"]];
export let APPLICATIONS=[
["Industrial Metal Coatings","Resin solutions for protective and decorative metal finishes.","/assets/app-industrial.jpg","factory"],
["Decorative Paints & Enamels","Alkyd resin systems for attractive and durable coating formulations.","/assets/app-decorative.jpg","paint"],
["Epoxy Flooring","Epoxy resin and hardener systems for industrial and commercial flooring.","/assets/app-flooring.jpg","grid"],
["Powder Coatings","Resin technologies for durable thermosetting powder coating formulations.","/assets/app-powder.jpg","spray"],
["Tank & Pipeline Lining","Epoxy systems for suitable industrial protective lining applications.","/assets/app-tank-lining.jpg","tank"],
["Automotive Primers & Topcoats","Resin solutions for automotive coating formulations.","/assets/app-auto-spray.jpg","car"],
["Waterproofing Coatings","Suitable resin systems for protective and waterproofing formulations.","/assets/alkora/waterproof.jpg","drop"],
["Marine Protective Coatings","Resin systems for marine and corrosion protection applications.","/assets/app-marine.jpg","ship"]];
export const QUALITY_STEPS=[
["Raw Material Inspection","Every incoming raw material is checked against specification before it enters production.","search"],
["Manufacturing Process Control","Reaction parameters are monitored through the batch to hold viscosity, solids and colour on target.","gauge"],
["Laboratory Testing","In-process and finished samples are tested for the properties that matter in your formulation.","flask"],
["Finished Product Evaluation","Final evaluation against the grade specification before release for packing.","check"],
["Batch Consistency","Batch records and retained samples keep grade-to-grade performance predictable.","layers"],
["Safe Packaging & Storage","Drums, IBCs and bags are sealed, labelled and stored to protect product integrity in transit.","box"]];
export const CERTS=[
["ISO 9001:2015","Quality Management","A quality management system focused on consistent product quality, process control and customer satisfaction."],
["ISO 14001:2015","Environmental Management","Environmental management practices that reduce impact across manufacturing, storage and dispatch."],
["ISO 45001:2018","Occupational Health & Safety","Workplace health and safety systems protecting the people who make and handle our resins."],
["REACH","Chemical Compliance","Alignment with REACH chemical-safety expectations for substances supplied into regulated markets."],
["RoHS","Restricted Substances","Formulation awareness for restricted-substance limits in coatings and industrial applications."]];
export const FAQS=[
["Which resin is right for my application?","Tell us what you are making — paint, flooring, FRP, adhesive or protective coating — and the performance you need. Alkora grades are grouped by application on every product page, and our technical team can recommend a grade and share its TDS before you commit."],
["How do I request a quotation?","Add grades to the Enquiry Cart with quantity, packaging preference and delivery location, then submit your details. You can also use the Request a Quote popup, the full Request a Quote page or WhatsApp us on "+PHONE+". Quotations are prepared against your exact quantity and delivery point."],
["Can I get TDS and SDS documents?","Yes. Technical Data Sheets, Safety Data Sheets, the product catalogue and storage guidelines are available through the Technical Resources page — submit the short request form and we will send the documents for the grades you need."],
["What packaging options are available?","Depending on the grade: 180–220 kg drums, 900–1100 kg IBCs, 25 kg bags and jumbo bags for solid resins, plus custom packaging on request. Mention your preference in the enquiry cart."],
["Do you supply samples for trials?","Sample quantities for formulation trials can be arranged for most grades. Share your application and expected monthly volume through the quote form or a callback request and our team will coordinate."],
["Which areas do you supply?","Alkora Chemicals serves industrial customers across India. Share your delivery location in the enquiry so freight and lead time can be included in your quotation."]];
export const ICONS={
arrow:'<path d="M4 12h15M13 6l6 6-6 6"/>',cart:'<circle cx="9" cy="20" r="1.6"/><circle cx="17" cy="20" r="1.6"/><path d="M3 3h2l2.4 12.2a1.5 1.5 0 0 0 1.5 1.2h7.9a1.5 1.5 0 0 0 1.5-1.2L20 7H6"/>',
search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/>',menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
phone:'<path d="M5 4h4l2 5-2.5 1.5a12 12 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z"/>',
mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
pin:'<path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11Z"/><circle cx="12" cy="10" r="2.6"/>',
clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
flask:'<path d="M10 3h4M10 3v5.5L5.5 17a2.4 2.4 0 0 0 2.1 3.5h8.8A2.4 2.4 0 0 0 18.5 17L14 8.5V3"/><path d="M8 14h8"/>',
shield:'<path d="M12 3 5 5.5V11c0 4.6 3 8 7 10 4-2 7-5.4 7-10V5.5Z"/><path d="m9 11.5 2 2 4-4.5"/>',
check:'<path d="m4.5 12.5 5 5 10-11"/>',box:'<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9Z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/>',
layers:'<path d="m12 3 9 5-9 5-9-5Z"/><path d="m3 13 9 5 9-5"/>',
doc:'<path d="M7 3h7l4 4v14H7Z"/><path d="M14 3v4h4M10 12h5M10 16h5"/>',
heart:'<path d="M12 20.5S4 15.5 4 9.8A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8 2.8c0 5.7-8 10.7-8 10.7Z"/>',
home:'<path d="m4 11 8-7 8 7v9h-5v-6h-6v6H4Z"/>',chev:'<path d="m6 9 6 6 6-6"/>',
paint:'<path d="M4 4h13v5H4zM17 6.5h2.5V12H11v3"/><rect x="9.5" y="15" width="3" height="6" rx="1"/>',
building:'<path d="M5 21V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v16M3 21h18M16 10h3v11"/><path d="M8.5 7h1M12 7h1M8.5 11h1M12 11h1M8.5 15h1M12 15h1"/>',
car:'<path d="M4 16 5.5 9.5A2 2 0 0 1 7.5 8h9a2 2 0 0 1 2 1.5L20 16M4 16h16M4 16v3h2.5M20 16v3h-2.5"/><circle cx="7.5" cy="16.5" r="1.6"/><circle cx="16.5" cy="16.5" r="1.6"/>',
spray:'<path d="M10 8h4v13h-4zM10 8V5h4v3M12 5V3M17 4l2-1M18 7h3M17 10l2 1"/>',
ship:'<path d="M4 15h16l-1.8 5H7L4 15ZM12 15V6M12 6h6l-1.5 4H12M6 11h4v4"/>',
link:'<path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 1 0-6-6l-1.5 1.5M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 1 0 6 6L12.5 17.5"/>',
factory:'<path d="M4 21V10l5 3v-3l5 3V6h6v15Z"/><path d="M8 17h2M13 17h2"/>',
grid:'<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 12h16M12 4v16"/>',
tank:'<ellipse cx="12" cy="5.5" rx="7" ry="2.5"/><path d="M5 5.5v13c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-13M5 12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5"/>',
drop:'<path d="M12 3.5s6 6.6 6 11a6 6 0 1 1-12 0c0-4.4 6-11 6-11Z"/>',
gauge:'<path d="M4 15a8 8 0 1 1 16 0"/><path d="m12 15 4-5"/><path d="M2.5 19h19"/>',
award:'<circle cx="12" cy="9" r="5.5"/><path d="m8.8 13.5-1.8 7 5-2.8 5 2.8-1.8-7"/><path d="m9.5 9 1.8 1.8L15 7"/>',
users:'<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 20c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><circle cx="17" cy="9.5" r="2.6"/><path d="M16.5 15.2c2.2.3 3.7 1.9 4.2 4.3"/>',
eye:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/>',
globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.7 2.6 4 5.7 4 9s-1.3 6.4-4 9c-2.7-2.6-4-5.7-4-9s1.3-6.4 4-9Z"/>',
leaf:'<path d="M5 19C5 10 11 4.5 20 4c.5 9-5 15-14 15"/><path d="M5 19c3-6 7-10 12-12"/>',
headset:'<path d="M4.5 14v-2a7.5 7.5 0 0 1 15 0v2"/><rect x="3.5" y="13.5" width="4" height="6" rx="1.6"/><rect x="16.5" y="13.5" width="4" height="6" rx="1.6"/><path d="M19.5 19.5c0 1.7-2 2.5-4.5 2.5"/>',
truck:'<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>',
up:'<path d="M12 19V5M6 11l6-6 6 6"/>',trash:'<path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13M10 11v5M14 11v5"/>',
download:'<path d="M12 4v11M7 11l5 5 5-5M4.5 20h15"/>',
wa:'<path fill="currentColor" stroke="none" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.4 1.8 2.2 1.2 1.1 2.3 1.5 2.6 1.6.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2.1 1c.3.2.5.3.6.4 0 .1 0 .7-.2 1.3Z"/>'};

/* ===== Dynamic catalog (admin-managed) =====
   CATS/GRADES/INDUSTRIES/APPLICATIONS above are the seeded fallback.
   setCatalogData() swaps in the live catalog (server: lib/catalog.ts
   getCatalog(); client: JSON embedded by the root layout) through ES
   module live bindings, so every importer sees the current data.
   Normalisation is defensive: missing optional grade fields
   (img/gallery/featured/featuredSort/sort/longDesc/seoTitle/
   seoDescription/tdsUrl/sdsUrl/suggested) and missing
   specs/viz/apps/pack/desc must collapse cleanly in templates. */
export let SETTINGS={featuredCount:4,featuredTitle:"Grades Our Customers Enquire About Most"};
function _str(v){return v==null?"":String(v)}
function _arr(v){return Array.isArray(v)?v:[]}
function _num(v){var n=Number(v);return isFinite(n)?n:null}
function _normCat(k,c){
 c=(c&&typeof c==="object")?c:{};
 var name=_str(c.name)||k;
 return Object.assign({},c,{
  name:name,
  short:_str(c.short)||name.replace(/\s+(Resins|Hardeners)$/,""),
  color:_str(c.color)||"#57682e",
  img:_str(c.img)||"/assets/hero-products.jpg",
  share:_str(c.share)||_str(c.img)||"/assets/alkora/share/products.jpg",
  desc:_str(c.desc),long:_str(c.long)||_str(c.desc)});
}
function _normGrade(g,i){
 g=(g&&typeof g==="object")?g:{};
 var specs=_arr(g.specs).map(function(s){
   return Array.isArray(s)?[_str(s[0]),_str(s[1])]
     :(s&&typeof s==="object"?[_str(s.label!=null?s.label:s[0]),_str(s.value!=null?s.value:s[1])]:null);
 }).filter(function(s){return s&&(s[0]||s[1])});
 var viz=(Array.isArray(g.viz)&&g.viz.length>=3&&g.viz.slice(0,3).every(function(v){return isFinite(Number(v))}))
   ?g.viz.slice(0,3).map(Number):null;
 return Object.assign({},g,{
  id:_str(g.id),code:_str(g.code)||_str(g.id).toUpperCase(),cat:_str(g.cat),
  name:_str(g.name),desc:_str(g.desc),longDesc:_str(g.longDesc),
  apps:_arr(g.apps).map(_str).filter(Boolean),
  specs:specs,
  pack:_arr(g.pack).map(_str).filter(Boolean),
  viz:viz,
  img:_str(g.img),
  gallery:_arr(g.gallery),
  featured:!!g.featured,
  featuredSort:_num(g.featuredSort),
  sort:_num(g.sort),
  seoTitle:_str(g.seoTitle),seoDescription:_str(g.seoDescription),
  tdsUrl:_str(g.tdsUrl),sdsUrl:_str(g.sdsUrl),
  suggested:_arr(g.suggested).map(function(x){return _str(x&&typeof x==="object"?(x.id||x.slug):x)}).filter(Boolean),
  suggestedFlag:g.suggested===true,
  _i:i});
}
function _normCard(x){
 if(Array.isArray(x))return [_str(x[0]),_str(x[1]),_str(x[2]),_str(x[3])||"layers"];
 if(x&&typeof x==="object")return [_str(x.name||x.title),_str(x.desc||x.description),_str(x.img||x.image),_str(x.icon)||"layers"];
 return null;
}
export function setCatalogData(c){
 if(!c||typeof c!=="object")return;
 var cats=c.cats!=null?c.cats:c.CATS;
 if(cats&&typeof cats==="object"&&!Array.isArray(cats)){
  var next={};Object.keys(cats).forEach(function(k){next[k]=_normCat(k,cats[k])});CATS=next;
 }
 var grades=c.grades!=null?c.grades:c.GRADES;
 if(Array.isArray(grades)){
  GRADES=grades.map(_normGrade).filter(function(g){return g.id})
   .sort(function(a,b){
     var sa=a.sort==null?Infinity:a.sort,sb=b.sort==null?Infinity:b.sort;
     return sa!==sb?sa-sb:a._i-b._i;
   });
 }
 var industries=c.industries!=null?c.industries:c.INDUSTRIES;
 if(Array.isArray(industries))INDUSTRIES=industries.map(_normCard).filter(function(x){return x&&x[0]});
 var applications=c.applications!=null?c.applications:c.APPLICATIONS;
 if(Array.isArray(applications))APPLICATIONS=applications.map(_normCard).filter(function(x){return x&&x[0]});
 var st=c.settings;
 if(st&&typeof st==="object"){
  var fc=Number(st.featuredCount);
  SETTINGS={
   featuredCount:[4,8,12].indexOf(fc)>=0?fc:4,
   featuredTitle:_str(st.featuredTitle).trim()||SETTINGS.featuredTitle};
 }
}

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://alkorachemicals.com').replace(/\/+$/, '');
