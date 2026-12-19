"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { gradeBySlug, grades, SITE } from "@/lib/data";
import { useCart } from "./cart-context";
import { NumberRoll } from "./enhancements";
import { asset } from "@/lib/base";

function refNumber(){return `ALK-${new Date().getFullYear()}-${Math.random().toString(36).slice(2,8).toUpperCase()}`;}
function submitDemo(payload:unknown){
 // INTEGRATION POINT: POST payload to email/CRM API (info@alkorachemicals.com) when domain/email are connected.
 try{sessionStorage.setItem("alkora-last-enquiry",JSON.stringify(payload));}catch{}
}
const emailOk=(v:string)=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
const phoneOk=(v:string)=>v.replace(/\D/g,"").length>=10;

export function EnquiryCart(){
 const {items,update,remove,clear}=useCart();const router=useRouter();
 const [form,setForm]=useState({name:"",company:"",mobile:"",email:"",message:""});
 const [error,setError]=useState("");
 if(items.length===0)return <div className="empty-state" data-reveal><h2>Your enquiry cart is empty</h2>
  <p>Add Alkora grades from the Products pages, then submit your quantity, packaging and delivery requirements for a quotation.</p>
  <Link href="/products" className="btn btn--olive">Explore Products →</Link></div>;
 const submit=(e:FormEvent)=>{e.preventDefault();
  if(form.name.trim().length<2||!form.company.trim()||!phoneOk(form.mobile)||!emailOk(form.email)){setError("Please complete name, company, a valid mobile number and email.");return;}
  const reference=refNumber();
  submitDemo({type:"enquiry-cart",reference,items,customer:form,submittedAt:new Date().toISOString()});
  clear();router.push(`/thank-you?ref=${reference}`);};
 return <div>
  <div className="alk-steps"><div className="alk-step"><b>1</b><strong>Select products</strong><p>Add grades to your enquiry cart.</p></div>
  <div className="alk-step"><b>2</b><strong>Share requirements</strong><p>Quantity, packaging and delivery location.</p></div>
  <div className="alk-step"><b>3</b><strong>Receive quotation</strong><p>Our team reviews and responds with commercial details.</p></div></div>
  {items.map(item=>{const g=gradeBySlug(item.gradeSlug);if(!g)return null;return <div className="alk-enquiry-row" key={item.gradeSlug}>
   <Image src={asset(g.image)} alt={g.name} width={220} height={164}/>
   <div><p className="eyebrow">Selected Product · {g.category}</p><h3><Link href={`/products/grade/${g.slug}`}>{g.name}</Link></h3><p><strong>Required Grade:</strong> {g.code} — {g.family}</p><p>{g.blurb}</p></div>
   <div className="field"><label>Quantity Required</label>
    <div style={{display:"flex",gap:".4rem"}}><input type="number" min={1} value={item.quantity} onChange={e=>update(item.gradeSlug,{quantity:Math.max(1,Number(e.target.value)||1)})} aria-label={`Quantity for ${g.code}`}/>
    <select value={item.unit} onChange={e=>update(item.gradeSlug,{unit:e.target.value as "kg"|"tonnes"})} aria-label="Quantity unit"><option value="kg">kg</option><option value="tonnes">tonnes</option></select></div>
    <small><NumberRoll value={item.quantity}/> {item.unit}</small></div>
   <div className="field"><label>Packaging Preference</label>
    <select aria-label="Packaging Preference" value={item.packaging} onChange={e=>update(item.gradeSlug,{packaging:e.target.value})}>
     <option>200 kg drum</option><option>1,000 kg IBC</option><option>Bag packaging</option><option>Custom packaging</option></select></div>
   <div className="field"><label>Delivery Location</label>
    <input aria-label="Delivery Location" value={item.deliveryLocation} onChange={e=>update(item.gradeSlug,{deliveryLocation:e.target.value})} placeholder="City, State"/>
    <label style={{marginTop:".6rem"}}>Additional Requirements</label>
    <input aria-label="Additional Requirements" value={item.requirements} onChange={e=>update(item.gradeSlug,{requirements:e.target.value})} placeholder="Grade / application notes"/></div>
   <button type="button" className="icon-danger" aria-label={`Remove ${g.code}`} onClick={()=>remove(item.gradeSlug)}>×</button>
  </div>;})}
  <form className="panel" onSubmit={submit} noValidate><h2>Your Details</h2>
   <p className="section-sub">Submit your enquiry and our team will contact you with product information and a suitable commercial quotation.</p>
   <div className="form-grid">
    <div className="field"><label>Name *</label><input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} autoComplete="name" aria-label="Name"/></div>
    <div className="field"><label>Company *</label><input required value={form.company} onChange={e=>setForm({...form,company:e.target.value})} autoComplete="organization" aria-label="Company"/></div>
    <div className="field"><label>Mobile *</label><input required value={form.mobile} onChange={e=>setForm({...form,mobile:e.target.value})} autoComplete="tel" placeholder="+91 …" aria-label="Mobile"/></div>
    <div className="field"><label>Email *</label><input required type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} autoComplete="email" aria-label="Email"/></div>
    <div className="field full"><label>Message</label><textarea value={form.message} onChange={e=>setForm({...form,message:e.target.value})} placeholder="Application, target timeline, anything else…" aria-label="Message"/></div>
   </div>
   {error&&<p className="enh-field-error" role="alert">{error}</p>}
   <button className="btn btn--orange btn--block" type="submit">Submit Your Enquiry →</button>
   <p className="enh-form-note">Demo submission for now — email/CRM connection will be enabled with the domain. You can also WhatsApp us on {SITE.phone1}.</p>
  </form></div>;
}

export function QuoteForm(){
 const router=useRouter();
 const [form,setForm]=useState({name:"",company:"",mobile:"",email:"",product:"",quantity:"",packaging:"200 kg drum",delivery:"",message:""});
 const [error,setError]=useState("");
 const submit=(e:FormEvent)=>{e.preventDefault();
  if(form.name.trim().length<2||!form.company.trim()||!phoneOk(form.mobile)||!emailOk(form.email)||!form.product){setError("Please complete name, company, valid mobile/email and product requirement.");return;}
  const reference=refNumber();submitDemo({type:"request-a-quote",reference,...form,submittedAt:new Date().toISOString()});
  router.push(`/thank-you?ref=${reference}`);};
 return <form className="panel" onSubmit={submit} noValidate><h2>Request a Quotation</h2>
  <div className="form-grid">
   <div className="field"><label>Name *</label><input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} aria-label="Name" autoComplete="name"/></div>
   <div className="field"><label>Company *</label><input required value={form.company} onChange={e=>setForm({...form,company:e.target.value})} aria-label="Company" autoComplete="organization"/></div>
   <div className="field"><label>Mobile *</label><input required value={form.mobile} onChange={e=>setForm({...form,mobile:e.target.value})} placeholder="+91 …" aria-label="Mobile" autoComplete="tel"/></div>
   <div className="field"><label>Email *</label><input required type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} aria-label="Email" autoComplete="email"/></div>
   <div className="field"><label>Product Requirement *</label>
    <select aria-label="Product Requirement" required value={form.product} onChange={e=>setForm({...form,product:e.target.value})}>
     <option value="" disabled>Select a grade</option>
     {grades.map(g=><option key={g.slug} value={g.name}>{g.name}</option>)}
     <option>Not sure — need recommendation</option></select></div>
   <div className="field"><label>Quantity Required</label><input value={form.quantity} onChange={e=>setForm({...form,quantity:e.target.value})} placeholder="e.g. 2 tonnes / month" aria-label="Quantity Required"/></div>
   <div className="field"><label>Packaging Preference</label>
    <select aria-label="Packaging Preference" value={form.packaging} onChange={e=>setForm({...form,packaging:e.target.value})}><option>200 kg drum</option><option>1,000 kg IBC</option><option>Bag packaging</option><option>Custom packaging</option></select></div>
   <div className="field"><label>Delivery Location</label><input value={form.delivery} onChange={e=>setForm({...form,delivery:e.target.value})} placeholder="City, State" aria-label="Delivery Location"/></div>
   <div className="field full"><label>Application / Additional Requirements</label><textarea value={form.message} onChange={e=>setForm({...form,message:e.target.value})} aria-label="Application / Additional Requirements"/></div>
  </div>
  {error&&<p className="enh-field-error" role="alert">{error}</p>}
  <button className="btn btn--orange btn--block" type="submit">Request a Quotation →</button>
  <p className="enh-form-note">Prefer multiple products? <Link href="/products" className="text-link">Build an enquiry cart</Link> instead.</p>
 </form>;
}

export function ContactForm(){
 const router=useRouter();
 const [form,setForm]=useState({name:"",company:"",mobile:"",email:"",product:"",quantity:"",message:""});
 const [error,setError]=useState("");
 const submit=(e:FormEvent)=>{e.preventDefault();
  if(form.name.trim().length<2||!phoneOk(form.mobile)||!emailOk(form.email)){setError("Please complete name and a valid mobile number and email.");return;}
  const reference=refNumber();submitDemo({type:"contact",reference,...form,submittedAt:new Date().toISOString()});
  router.push(`/thank-you?ref=${reference}`);};
 return <form className="panel" onSubmit={submit} noValidate><h2>Send Your Enquiry</h2>
  <div className="form-grid">
   <div className="field"><label>Name *</label><input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} aria-label="Name" autoComplete="name"/></div>
   <div className="field"><label>Company</label><input value={form.company} onChange={e=>setForm({...form,company:e.target.value})} aria-label="Company" autoComplete="organization"/></div>
   <div className="field"><label>Mobile *</label><input required value={form.mobile} onChange={e=>setForm({...form,mobile:e.target.value})} placeholder="+91 …" aria-label="Mobile" autoComplete="tel"/></div>
   <div className="field"><label>Email *</label><input required type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} aria-label="Email" autoComplete="email"/></div>
   <div className="field"><label>Product Requirement</label><input value={form.product} onChange={e=>setForm({...form,product:e.target.value})} placeholder="e.g. Epoxy resin for flooring" aria-label="Product Requirement"/></div>
   <div className="field"><label>Quantity</label><input value={form.quantity} onChange={e=>setForm({...form,quantity:e.target.value})} placeholder="e.g. 1 tonne" aria-label="Quantity"/></div>
   <div className="field full"><label>Message</label><textarea value={form.message} onChange={e=>setForm({...form,message:e.target.value})} aria-label="Message"/></div>
  </div>
  {error&&<p className="enh-field-error" role="alert">{error}</p>}
  <button className="btn btn--orange btn--block" type="submit">Send Your Enquiry →</button>
 </form>;
}

export function ThankYou(){
 const [ref,setRef]=useState("");
 const [summary,setSummary]=useState<string[]>([]);
 useEffect(()=>{
  const r=new URLSearchParams(location.search).get("ref")||"";
  setRef(r);
  try{
   const raw=sessionStorage.getItem("alkora-last-enquiry");
   if(raw){
    const d=JSON.parse(raw);
    if(!r||d.reference===r){
     const lines:string[]=[];
     if(d.productLabel||d.product)lines.push(`Product: ${d.productLabel||d.product}`);
     if(d.quantity)lines.push(`Quantity: ${d.quantity}${d.unit?` ${d.unit}`:""}`);
     if(Array.isArray(d.cart))d.cart.forEach((item:any)=>{const g=gradeBySlug(item.gradeSlug);
      if(g)lines.push(`${g.name} — ${item.quantity} ${item.unit}, ${item.packaging}${item.deliveryLocation?`, deliver to ${item.deliveryLocation}`:""}`);});
     if(d.name)lines.push(`Submitted by ${d.name}${d.company?` (${d.company})`:""}`);
     setSummary(lines);
    }
   }
  }catch{}
 },[]);
 const waText=encodeURIComponent(`Hello Alkora Chemicals, I just submitted an enquiry${ref?` (reference ${ref})`:""}. Please share product suitability and commercial details.`);
 return <div className="thanks-wrap"><div className="panel confirmation thanks-card" data-reveal>
  <div className="tick" aria-hidden="true">✓</div>
  <p className="eyebrow">Enquiry Received</p>
  <h1>Thank You — We&rsquo;re On It</h1>
  {ref?<p className="thanks-ref">Your enquiry reference is <span className="alk-ref">{ref}</span></p>
      :<p>Thanks for reaching out to Alkora Chemicals. If you submitted an enquiry, our team has it and will respond shortly.</p>}
  <p>Our team will review your requirements and get in touch regarding product suitability and commercial details, typically within one to two business days.</p>
  {summary.length>0&&<div className="thanks-summary"><h2>What you sent us</h2>
   <ul>{summary.map((l,i)=><li key={i}>{l}</li>)}</ul></div>}
  <div className="thanks-actions">
   <a className="btn btn--olive" target="_blank" rel="noreferrer" href={`https://wa.me/${SITE.whatsapp}?text=${waText}`}>WhatsApp Us</a>
   <a className="btn btn--orange" href={SITE.phone1Href}>Call {SITE.phone1}</a>
   <Link href="/products" className="btn btn--ghost">Explore Products</Link>
   <Link href="/" className="btn btn--ghost">Back to Home</Link>
  </div>
  <p className="thanks-note">Prefer email? Write to <a className="text-link" href={`mailto:${SITE.email}`}>{SITE.email}</a>{ref?<> quoting reference <strong>{ref}</strong></>:null}.</p>
 </div></div>;
}

export function AddToEnquiry({slug}:{slug:string}){
 const {add}=useCart();const g=gradeBySlug(slug);if(!g)return null;
 return <button type="button" className="btn btn--orange" onClick={()=>add(g)} aria-label={`Add ${g.name} to enquiry`}><svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="9" cy="20" r="1.6"/><circle cx="17" cy="20" r="1.6"/><path d="M3 3h2l2.4 12.2a1.5 1.5 0 0 0 1.5 1.2h7.9a1.5 1.5 0 0 0 1.5-1.2L20 7H6"/></svg><span>Add to Enquiry</span></button>;
}
