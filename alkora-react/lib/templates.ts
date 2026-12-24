// @ts-nocheck
/* Approved page templates — ported verbatim from approved build; hash links rewritten by fixHtml */

import {PHONE,PHONE2,WA,EMAIL,ADDRESS,MAP_PLACE,CATS,GRADES,INDUSTRIES,APPLICATIONS,SETTINGS,QUALITY_STEPS,CERTS,FAQS,ICONS} from './data';
import {fixHtml,ROUTES,ASSET_BASE} from './fix';
export function go(page){if(typeof location!=='undefined')location.href=ROUTES[page]||ROUTES.home}

export function icon(n){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(ICONS[n]||"")+"</svg>"}
export function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
export function grade(id){for(var i=0;i<GRADES.length;i++)if(GRADES[i].id===id)return GRADES[i];return null}
export function gimg(g){if(g&&g.img)return g.img;if(g&&g.gallery&&g.gallery.length){var f=g.gallery[0];var s=typeof f==="string"?f:(f&&(f.src||f.url||f.img||f.image));if(s)return s}var c=catOf(g);return (c&&c.img)||"/assets/hero-products.jpg"}
/* --- dynamic catalog helpers (data swapped via setCatalogData) --- */
export function catOf(g){var c=g?CATS[g.cat]:null;
 return c||{name:(g&&g.cat)||"Resin",short:(g&&g.cat)||"Resin",color:"#57682e",img:"/assets/hero-products.jpg",share:"/assets/alkora/share/products.jpg",desc:"",long:""}}
export function gradeCount(){return GRADES.length}
export function catCount(){return Object.keys(CATS).length}
var NUM_WORDS=["Zero","One","Two","Three","Four","Five","Six","Seven","Eight","Nine","Ten","Eleven","Twelve","Thirteen","Fourteen","Fifteen","Sixteen","Seventeen","Eighteen","Nineteen","Twenty"];
export function numWord(n,lower){var w=(n>=0&&n<NUM_WORDS.length)?NUM_WORDS[n]:String(n);return lower?w.toLowerCase():w}
export function catLabel(c){return String((c&&c.name)||"").replace(/\s+Resins$/,"")}
var LEGACY_FEATURED=["ak-240","ep-450","pe-230","ah-60"];
function byFeatured(a,b){
 var fa=a.featuredSort==null?Infinity:a.featuredSort,fb=b.featuredSort==null?Infinity:b.featuredSort;
 if(fa!==fb)return fa-fb;
 var sa=a.sort==null?Infinity:a.sort,sb=b.sort==null?Infinity:b.sort;
 return sa!==sb?sa-sb:0}
/* Featured grades: flagged ones in featuredSort order, sliced to the
   configured count (4/8/12); shortfalls fill from the legacy featured
   set, then catalogue order, so the section never renders gaps. */
export function featuredGrades(){
 var count=[4,8,12].indexOf(SETTINGS.featuredCount)>=0?SETTINGS.featuredCount:4;
 var out=GRADES.filter(function(g){return g.featured}).sort(byFeatured);
 var seen={};out.forEach(function(g){seen[g.id]=1});
 LEGACY_FEATURED.concat(GRADES.map(function(g){return g.id})).forEach(function(id){
  if(out.length>=count||seen[id])return;var g=grade(id);if(g){out.push(g);seen[id]=1}});
 return out.slice(0,count)}
/* Preferred ids first (existing curated lists), filled from featured
   then catalogue order; used wherever a fixed list could go stale. */
export function fillGrades(ids,n,excludeId){
 var out=[],seen={};if(excludeId)seen[excludeId]=1;
 (ids||[]).concat(featuredGrades().map(function(g){return g.id}),GRADES.map(function(g){return g.id}))
 .forEach(function(id){if(out.length>=n||seen[id])return;var g=grade(id);if(g){out.push(g);seen[id]=1}});
 return out}
export function emptyState(title,note){
 return '<div class="panel empty"><b>'+esc(title)+"</b>"+esc(note)+"</div>"}
/* onclick="fn('...')" with a dynamic string: escape for JS first, then
   for the attribute without touching the quote character. */
export function jsAttr(fn,val){
 var js=String(val==null?"":val).replace(/\\/g,"\\\\").replace(/'/g,"\\'");
 return fn+"('"+js.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")+"')"}
export function waLink(text){return "https://wa.me/"+WA+"?text="+encodeURIComponent(text)}
/* state (in-memory + localStorage like the approved theme) */
function load(k,d){try{if(typeof localStorage==="undefined")return d;var v=localStorage.getItem("alkora-"+k);return v?JSON.parse(v):d}catch(e){return d}}
export function save(k,v){try{if(typeof localStorage==="undefined")return;localStorage.setItem("alkora-"+k,JSON.stringify(v))}catch(e){}}
export let ENQUIRY=load("enquiry",[]), SHORTLIST=load("shortlist",[]), RECENT=load("recent",[]);
if(!Array.isArray(ENQUIRY))ENQUIRY=[];if(!Array.isArray(SHORTLIST))SHORTLIST=[];if(!Array.isArray(RECENT))RECENT=[];
export function refreshCatalogState(){
 ENQUIRY=ENQUIRY.filter(function(e,i){return e&&grade(e.id)&&ENQUIRY.findIndex(function(x){return x&&x.id===e.id})===i})
  .map(function(e){var g=grade(e.id);return{id:e.id,qty:e.qty==null?"":String(e.qty),unit:["kg","tonnes","drums","bags"].indexOf(e.unit)>=0?e.unit:"kg",
   pack:e.pack||(g.pack&&g.pack[0])||"Custom",location:e.location||"",notes:e.notes||""}});
 SHORTLIST=SHORTLIST.filter(function(id,i){return grade(id)&&SHORTLIST.indexOf(id)===i});
 RECENT=RECENT.filter(function(id,i){return grade(id)&&RECENT.indexOf(id)===i}).slice(0,4);
}
refreshCatalogState();
export let currentPage="home", currentParam="", lastRef="", lastEnquiryText="", lastSummary=[], lastSource="";
export let shopState={cat:"all",q:"",app:"all",sort:"featured"};
/* ================= chrome ================= */
export let NAV=[["Home","home"],["About","about"],["Products","products"],["Industries","industries"],["Applications","applications"],["Quality","quality"],["Technical","technical"],["Contact","contact"]];

export function logoHtml(plate){return '<a class="logo" href="#/home" aria-label="Alkora Chemicals home"><span class="logo-mark'+(plate?" logo-mark-plate":"")+'"><img src="assets/alkora-logo.png" alt="" width="343" height="384"></span><span><b>ALKORA</b><small>CHEMICALS</small></span></a>'}
export function renderChrome(){
 var links=NAV.map(function(l){return '<a href="#/'+l[1]+'" class="'+(currentPage===l[1]?"active":"")+'">'+l[0]+"</a>"}).join("");
 document.getElementById("site-header").innerHTML=fixHtml('<div class="wrap hd">'+logoHtml()+
  '<nav class="main" aria-label="Main navigation">'+links+"</nav>"+
  '<div class="hd-actions">'+
  '<button class="icon-btn" onclick="openSearch()" aria-label="Search products">'+icon("search")+"</button>"+
  '<button class="icon-btn" onclick="openShortlist()" aria-label="Enquiry shortlist">'+icon("heart")+(SHORTLIST.length?'<span class="badge">'+SHORTLIST.length+"</span>":"")+"</button>"+
  '<a class="icon-btn" href="#/enquiry" aria-label="Enquiry cart">'+icon("cart")+(ENQUIRY.length?'<span class="badge" id="enq-badge">'+ENQUIRY.length+"</span>":"")+"</a>"+
  '<button class="btn btn-orange btn-quote" onclick="openQuote()">Request a Quote '+icon("arrow")+"</button>"+
  '<button class="icon-btn burger" onclick="toggleNav(true)" aria-label="Open menu">'+icon("menu")+"</button></div></div>");
 document.getElementById("mobile-nav").innerHTML=fixHtml('<div class="drawer-head">'+logoHtml()+
  '<button class="x-btn" onclick="toggleNav(false,true)" aria-label="Close menu">✕</button></div>'+
  NAV.map(function(l){return '<a class="mlink '+(currentPage===l[1]?"active":"")+'" href="#/'+l[1]+'" onclick="toggleNav(false)">'+l[0]+icon("arrow")+"</a>"}).join("")+
  '<a class="mlink" href="#/enquiry" onclick="toggleNav(false)">Enquiry Cart ('+ENQUIRY.length+")"+icon("cart")+"</a>"+
  '<a class="mlink" href="#" onclick="toggleNav(false);openCallback();return false">Request a Callback'+icon("headset")+"</a>"+
  '<div class="drawer-cta"><button class="btn btn-orange" onclick="toggleNav(false);openQuote()">Request a Quote '+icon("arrow")+"</button>"+
  '<a class="btn btn-wa" target="_blank" rel="noopener" href="'+waLink("Hello Alkora Chemicals, I would like product information and a quotation.")+'">'+icon("wa")+" Chat on WhatsApp</a>"+
  '<a class="btn btn-outline" href="tel:+918975090043">'+icon("phone")+" Call "+PHONE+"</a></div>");
 document.getElementById("site-footer").innerHTML=fixHtml('<div class="wrap"><div class="ft">'+
  "<div>"+logoHtml(true)+'<p>Alkora Chemicals — resin manufacturer &amp; supplier in Mahim, Mumbai. Alkyd, Epoxy and Polyester Resins with Amine Hardeners for paints, coatings, flooring, FRP, marine and protective systems across India.</p>'+
  '<p style="margin-top:10px"><b style="color:#fff">Support:</b> <a href="mailto:'+EMAIL+'">'+EMAIL+'</a><br><a href="tel:+918975090043">'+PHONE+'</a></p>'+
  '<div class="ft-iso" style="margin:14px 0 0">'+CERTS.map(function(c){return "<span>"+c[0]+"</span>"}).join("")+"</div></div>"+
  "<div><h4>Sitemap</h4><ul>"+NAV.map(function(l){return '<li><a href="#/'+l[1]+'">'+l[0]+"</a></li>"}).join("")+
  '<li><a href="#/quote">Request a Quote</a></li><li><a href="#/enquiry">Enquiry Cart</a></li><li><a href="#/sitemap">Sitemap</a></li></ul></div>'+
  "<div><h4>Our Products</h4><ul>"+Object.keys(CATS).map(function(k){return '<li><a href="#/products" onclick="setCat(\''+esc(k)+'\')">'+esc(CATS[k].name)+"</a></li>"}).join("")+
  '<li><a href="#/products">All '+GRADES.length+' Grades</a></li><li><button class="ft-link" onclick="openQuote()">Request a Quote</button></li><li><a href="#/technical">TDS / SDS Request</a></li></ul></div>'+
  '<div><h4>Policies &amp; Support</h4><ul>'+
  '<li><a href="#/terms">Terms &amp; Conditions</a></li>'+
  '<li><a href="#/privacy">Privacy Policy</a></li>'+
   '<li><a href="#/pricing">Pricing</a></li>'+
  '<li><a href="#/shipping">Shipping &amp; Delivery Policy</a></li>'+
  '<li><a href="#/refund">Refund &amp; Cancellation Policy</a></li>'+
  '<li><a href="#/disclaimer">Disclaimer</a></li>'+
  '<li><a href="#/sitemap">Sitemap</a></li>'+
  '<li><a href="#/contact">Contact &amp; Directions</a></li>'+
  '<li><a href="mailto:'+EMAIL+'">Email Support</a></li></ul></div>'+
  "<div><h4>Contact Alkora Chemicals</h4><ul>"+
  '<li class="contact-li">'+icon("pin")+"<span>"+ADDRESS+"</span></li>"+
  '<li class="contact-li">'+icon("phone")+'<span><a href="tel:+918975090043">'+PHONE+'</a><br><a href="tel:+918421722567">'+PHONE2+"</a></span></li>"+
  '<li class="contact-li">'+icon("mail")+'<span><a href="mailto:'+EMAIL+'">'+EMAIL+"</a></span></li>"+
  '<li class="contact-li">'+icon("clock")+"<span>Mon–Sat, 9:00 AM – 7:00 PM IST</span></li></ul></div></div>"+
  '<div class="ft-bottom"><span>© '+new Date().getFullYear()+' Alkora Chemicals, Mahim, Mumbai. All rights reserved.</span><span>|</span><a href="#/terms">Terms &amp; Conditions</a><span>|</span><a href="#/privacy">Privacy Policy</a><span>|</span><a href="#/pricing">Pricing</a><span>|</span><a href="#/shipping">Shipping Policy</a><span>|</span><a href="#/refund">Refund Policy</a><span>|</span><a href="#/disclaimer">Disclaimer</a><span>|</span><a href="#/sitemap">Sitemap</a>'+
  '<span class="ft-visitors" title="Unique visitors to alkorachemicals.com"><span class="ft-visitors-ic">'+icon("eye")+'</span><b id="visitor-count" aria-label="Visitor count">—</b><span>Visitors</span></span>'+
  '<div class="ft-iso">'+Object.keys(CATS).map(function(k){return "<span>"+esc(catLabel(CATS[k]))+"</span>"}).join("")+"</div></div></div>");
 var wa=document.getElementById("wa-float");
 wa.href=waLink("Hello Alkora Chemicals, I would like product information and a quotation.");
 wa.innerHTML=icon("wa");
 document.getElementById("back-top").innerHTML=icon("up");
 document.getElementById("sticky-bar").innerHTML=fixHtml(
  '<a class="sb-call" href="tel:+918975090043">'+icon("phone")+"Call</a>"+
  '<a class="sb-wa" target="_blank" rel="noopener" href="'+waLink("Hello Alkora Chemicals, I would like a quotation for your resins.")+'">'+icon("wa")+"WhatsApp</a>"+
  '<button class="sb-quote" onclick="openQuote()">'+icon("doc")+"Request Quote</button>");
}
/* Scroll locking: body lock for native/touch, Lenis stop/start for wheel.
   Derived from what is actually open, so closing one layer never unlocks
   the page while another (drawer/search/modal) is still up. */

export function heroChip(c){
 if(typeof c==="string")return '<span class="hero-chip">'+icon("check")+"<span>"+esc(c)+"</span></span>";
 return '<a class="hero-chip" href="'+c[2]+'"'+(c[3]?' onclick="'+c[3]+'"':"")+">"+icon(c[1])+"<span>"+esc(c[0])+"</span></a>";
}
export function hero(o){
 return '<div class="hero"><div class="hero-media"><img src="'+o.img+'" alt="'+esc(o.alt||o.title)+'" fetchpriority="high" decoding="async"'+(o.pos?' style="object-position:'+o.pos+'"':"")+'>'+
 (o.video?'<video muted loop playsinline preload="metadata" poster="'+o.img+'" data-ambient><source src="'+o.video+'" type="video/mp4"></video>':"")+
 '<div class="hero-scrim"></div></div><div class="hero-inner"><div class="hero-copy">'+
 '<span class="eyebrow orange">'+esc(o.eyebrow)+"</span><h1>"+o.title+"</h1><p>"+esc(o.sub)+"</p>"+
 '<div class="hero-cta">'+o.cta+"</div>"+
 (o.chips?'<div class="hero-chips">'+o.chips.map(heroChip).join("")+"</div>":"")+
 "</div></div></div>";
}
/* Home hero slider: 3 short slides, each with its own video.
   Slide 1 keeps the Excel headline as the page H1; the full Excel
   intro paragraph lives in the intro section below the hero. */
export let HS_SLIDES=[
 {eyebrow:"Alkora Chemicals · Resin Manufacturer, India",
  lines:["Advanced Resin Solutions for",'<span class="accent">Industrial Applications</span>'],
  sub:"Alkyd, Epoxy and Polyester Resins with Amine Hardeners for paints, coatings, construction and marine.",
  img:"assets/hero-pour.jpg",video:"assets/hero-slide1.mp4",alt:"Amber resin pouring at Alkora Chemicals",
  chips:[["Alkyd Resins","paint","#/products","setCat('alkyd')"],
         ["Epoxy Resins","shield","#/products","setCat('epoxy')"],
         ["Polyester Resins","layers","#/products","setCat('polyester')"],
         ["Amine Hardeners","flask","#/products","setCat('amine')"]]},


 {eyebrow:"Alkyd · Epoxy · Polyester · Amine Hardeners",
  lines:["Built for Coatings,",'<span class="accent">Flooring &amp; Composites</span>'],
  sub:"__GRADE_COUNT_WORD__ grades for adhesion, chemical resistance, gloss and durability in protective and industrial systems.",
  img:"assets/hero-flooring.jpg",video:"assets/hero-flooring.mp4",alt:"Epoxy floor coating application with Alkora Chemicals resin",
  chips:[["Epoxy Flooring","grid","#/products","goApplication('Epoxy Flooring')"],
         ["Protective Coatings","shield","#/products","goIndustry('Industrial Protective Coatings')"],
         ["Marine Coatings","ship","#/products","goApplication('Marine Protective Coatings')"],
         ["FRP Composites","layers","#/products","goIndustry('FRP & Composite Manufacturing')"]]},

 {eyebrow:"Quality & Technical Support",
  lines:["Tested Batches.",'<span class="accent">Expert Guidance.</span>'],
  sub:"Batch-wise lab testing, TDS / SDS support and grade-selection help — share your application, get quoted.",
  img:"assets/hero-lab.jpg",video:"assets/hero-lab.mp4",alt:"Alkora Chemicals laboratory quality testing",
  chips:[["ISO 9001 · 14001 · 45001","award","#/quality"],
         ["TDS / SDS on Request","doc","#/technical"],
         ["Pan-India Supply","truck","#/contact"],
         ["Trial Samples","flask","#/quote"]]}
];
export function heroSlider(){
 var catIcons={alkyd:"paint",epoxy:"shield",polyester:"layers",amine:"flask"};
 var slidesData=HS_SLIDES.map(function(s,i){
  var copy=Object.assign({},s);
  copy.sub=String(s.sub).replace("__GRADE_COUNT_WORD__",numWord(GRADES.length));
  if(i===0&&catCount())copy.chips=Object.keys(CATS).slice(0,4).map(function(k){
   return [CATS[k].name,catIcons[k]||"layers","#/products","setCat('"+k+"')"]});
  if(i===1&&catCount())copy.eyebrow=Object.keys(CATS).map(function(k){return catLabel(CATS[k])}).join(" · ");
  return copy});
 var media=slidesData.map(function(s,i){
  return '<div class="hs-media'+(i===0?" active":"")+'" aria-hidden="true"><img src="'+s.img+'" alt=""'+(i===0?' fetchpriority="high"':' loading="lazy"')+'>'+
  '<video muted loop playsinline preload="'+(i===0?"auto":"none")+'" poster="'+s.img+'" data-hs-video><source src="'+s.video+'" type="video/mp4"></video></div>';
 }).join("");
 var slides=slidesData.map(function(s,i){
  var tag=i===0?"h1":"h2";
  return '<div class="hs-slide'+(i===0?" active":"")+'" role="group" aria-roledescription="slide" aria-label="'+(i+1)+" of "+slidesData.length+'"'+(i===0?"":' aria-hidden="true" inert')+'>'+
  '<span class="eyebrow orange">'+esc(s.eyebrow)+"</span>"+
  "<"+tag+' class="hs-title">'+s.lines.map(function(l){return '<span class="hs-line"><span>'+l+"</span></span>"}).join("")+"</"+tag+">"+
  "<p>"+esc(s.sub)+"</p>"+
  '<div class="hero-cta"><a class="btn btn-orange" href="#/products">Explore Products '+icon("arrow")+'</a>'+
  '<button class="btn btn-ghost" onclick="openQuote()">'+icon("doc")+"Request a Quote</button></div></div>";
 }).join("");
 var chipsets=slidesData.map(function(s,i){
  return '<div class="hero-chips hs-chipset'+(i===0?" active":"")+'" aria-hidden="'+(i===0?"false":"true")+'"'+(i===0?"":" inert")+">"+s.chips.map(heroChip).join("")+"</div>";
 }).join("");
 var segs=slidesData.map(function(s,i){
  return '<button class="hs-seg'+(i===0?" current":"")+'" data-hs-go="'+i+'" aria-label="Go to slide '+(i+1)+'"'+(i===0?' aria-current="true"':"")+'><i></i></button>';
 }).join("");
 return '<div class="hero hero-slider" id="hero-slider" role="region" aria-roledescription="carousel" aria-label="Alkora Chemicals highlights">'+
 '<div class="hero-inner"><div class="hero-copy"><div class="hs-stack">'+slides+"</div></div></div>"+
 '<div class="hero-media">'+media+'<div class="hero-scrim"></div></div>'+
 '<div class="hs-foot"><div class="hs-foot-inner"><div class="hs-chipsets">'+chipsets+"</div>"+
 '<div class="hs-controls"><div class="hs-progress">'+segs+"</div>"+
 '<span class="hs-count" aria-hidden="true"><b data-hs-count>01</b> / 0'+slidesData.length+"</span>"+
 '<div class="hs-arrows">'+
 '<button class="hs-btn hs-pause" data-hs-pause aria-label="Pause automatic slides" aria-pressed="false">'+
 '<svg class="hs-ico-play" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 5v14M15 5v14"/></svg>'+
 '<svg class="hs-ico-pause" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg></button>'+
 '<button class="hs-btn hs-prev" data-hs-prev aria-label="Previous slide">'+icon("arrow")+"</button>"+
 '<button class="hs-btn hs-next" data-hs-next aria-label="Next slide">'+icon("arrow")+"</button>"+
 "</div></div></div></div></div>";
}

export function trustBar(){
 var items=[["shield","Quality-First Manufacturing","Raw-material inspection to finished-product testing"],
 ["layers",GRADES.length+" Resin Grades",(function(){var f=Object.keys(CATS).map(function(k){return catLabel(CATS[k])});return f.length>1?f.slice(0,-1).join(", ")+" & "+f[f.length-1]:(f[0]||"Resin Systems")})()],
 ["headset","Technical Support","Grade selection & formulation guidance"],
 ["truck","Pan-India Supply","Drums, IBCs & bags dispatched across India"]];
 return '<div class="wrap trust"><div class="trust-card rv">'+items.map(function(i){
  return '<div class="trust-item">'+icon(i[0])+"<div><b>"+i[1]+"</b><span>"+i[2]+"</span></div></div>"}).join("")+"</div></div>";
}
export function marquee(){
 var words=["Alkyd Resins","Epoxy Resins","Polyester Resins","Amine Hardeners","Epoxy Flooring","Protective Coatings","FRP Composites","Marine Coatings","Powder Coatings"];
 var seq=words.map(function(w){return "<span>"+w+" <i>◆</i></span>"}).join("");
 return '<div class="marquee" aria-hidden="true"><div class="marquee-track">'+seq+seq+"</div></div>";
}
export function secHead(eyebrow,title,note,link){
 return '<div class="sec-head rv"><div><span class="eyebrow">'+esc(eyebrow)+"</span><h2>"+esc(title)+"</h2></div>"+
 (link||(note?'<p class="side-note">'+esc(note)+"</p>":""))+"</div>";
}
export function heartBtn(g){
 var on=SHORTLIST.indexOf(g.id)>=0;
 return '<button class="heart '+(on?"on":"")+'" aria-label="'+(on?"Remove from":"Add to")+' shortlist" onclick="event.stopPropagation();toggleShortlist(\''+g.id+'\',this)">'+icon("heart")+"</button>";
}
export function gradeCard(g,i){
 if(!g)return "";
 var c=catOf(g);
 return '<article class="pcard rv" style="--rvd:'+((i||0)%4*70)+'ms;--accent:'+esc(c.color)+'">'+
 '<div class="pimgwrap" onclick="'+jsAttr("openGrade",g.id)+'"><img class="pimg" loading="lazy" onerror="this.onerror=null;this.src=\'/assets/hero-products.jpg\'" src="'+esc(gimg(g))+'" alt="'+esc(g.code+" "+g.name+" by Alkora Chemicals")+'">'+
 '<span class="cat-chip">'+esc(c.name)+"</span>"+heartBtn(g)+"</div>"+
 '<div class="pbody"><span class="grade-code">'+esc(g.code)+"</span>"+
 '<h3><a href="/products/grade/'+esc(g.id)+'/">'+esc(g.name)+"</a></h3>"+
 (g.desc?'<p class="desc">'+esc(g.desc)+"</p>":"")+
 (g.apps&&g.apps.length?'<div class="tags">'+icon("check")+"<span>"+esc(g.apps.join(" · "))+"</span></div>":"")+
 (g.pack&&g.pack.length?'<div class="tags">'+icon("box")+"<span>"+esc(g.pack.join(" · "))+"</span></div>":"")+
 '<div class="pactions"><button class="btn btn-orange btn-sm" onclick="addToEnquiry(\''+esc(g.id)+'\',this)">'+icon("cart")+"Add to Enquiry</button>"+
 '<a class="btn btn-outline btn-sm" href="/products/grade/'+esc(g.id)+'/">Details '+icon("arrow")+"</a></div></div></article>";
}
export function catCards(){
 var keys=Object.keys(CATS);
 if(!keys.length)return emptyState("No product families are listed yet","Please contact our team for current resin availability and a quotation.");
 return '<div class="grid4 cat-grid">'+keys.map(function(k,i){var c=CATS[k];
  return '<div class="cat-card rv" style="--rvd:'+(i*70)+'ms" onclick="location.href=\''+ROUTES.products+'?cat='+encodeURIComponent(k)+'\'" role="link" tabindex="0" aria-label="'+esc(c.name)+'">'+
  '<img loading="lazy" src="'+esc(c.img||"/assets/hero-products.jpg")+'" alt="'+esc(c.name)+' by Alkora Chemicals, India"><div class="cat-label"><b>'+esc(c.name)+' <span class="arr">→</span></b>'+(c.desc?"<span>"+esc(c.desc)+"</span>":"")+'<span class="m-cta">View grades →</span></div></div>'}).join("")+"</div>";
}
export function goApplication(name){location.href=ROUTES.products+'?app='+encodeURIComponent(name)}
export function goIndustry(name){
 var map={"Paints & Coatings":{cat:"alkyd"},"Construction Chemicals":{app:"Epoxy Flooring"},
 "Automotive & Auto Ancillary":{app:"Automotive Primers & Topcoats"},
 "Industrial Protective Coatings":{app:"Industrial Metal Coatings"},"Powder Coatings":{app:"Powder Coatings"},
 "Marine & Shipbuilding":{app:"Marine Protective Coatings"},"Adhesives & Sealants":{cat:"epoxy"},
 "FRP & Composite Manufacturing":{cat:"polyester"}};
 var f=map[name]||{};location.href=ROUTES.products+"?cat="+(f.cat||"all")+"&app="+encodeURIComponent(f.app||"all")}
export function indCards(list,kind){
 list=(list||[]).filter(function(x){return x&&x[0]});
 if(!list.length)return emptyState(kind==="application"?"No applications are listed yet":"No industries are listed yet","Browse the product catalogue or contact our team for a grade recommendation.");
 return '<div class="grid4 ind-grid">'+list.map(function(x,i){
  var act=jsAttr(kind==="application"?"goApplication":"goIndustry",x[0]);
  return '<div class="ind-card rv" style="--rvd:'+(i%4*70)+'ms" onclick="'+act+'" role="link" tabindex="0" aria-label="'+esc(x[0])+' — view suitable grades">'+
  '<img loading="lazy" src="'+esc(x[2]||"/assets/hero-products.jpg")+'" alt="'+esc(x[0])+' — Alkora Chemicals resin solutions"><div class="ind-label">'+icon(x[3]||"layers")+"<b>"+esc(x[0])+"</b>"+(x[1]?"<span>"+esc(x[1])+"</span>":"")+'<span class="m-cta">View grades →</span></div></div>'}).join("")+"</div>";
}
export let sealSeq=0;
export function isoSeal(label){
 var gid="seal-"+label.replace(/[^a-z0-9]/gi,"")+"-"+(++sealSeq);
 return '<svg class="iso-seal" viewBox="0 0 120 120" role="img" aria-label="'+esc(label)+' certification badge">'+
 '<defs><path id="'+gid+'" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0"/></defs>'+
 '<circle cx="60" cy="60" r="57" fill="#122019"/><circle cx="60" cy="60" r="57" fill="none" stroke="#cf7326" stroke-width="2.5"/>'+
 '<circle cx="60" cy="60" r="34" fill="none" stroke="#e79c52" stroke-width="1.4" stroke-dasharray="3 4"/>'+
 '<text font-size="10.5" font-weight="700" letter-spacing="2.6" fill="#e8dcc3"><textPath href="#'+gid+'">ALKORA CHEMICALS • CERTIFIED QUALITY • </textPath></text>'+
 '<path d="m47 60 9 9 17-19" fill="none" stroke="#e79c52" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'+
 '<text x="60" y="88" text-anchor="middle" font-size="12.5" font-weight="800" fill="#ffffff">'+esc(label)+"</text></svg>";
}
export function isoRow(){
 return '<div class="iso-row">'+CERTS.map(function(c,i){
  return '<div class="iso-badge rv" style="--rvd:'+(i*60)+'ms" onclick="openCert('+i+')" role="button" tabindex="0" aria-label="About '+esc(c[0])+'">'+
  isoSeal(c[0].replace("ISO ","ISO "))+"<b>"+esc(c[0])+"</b><span>"+esc(c[1])+"</span></div>"}).join("")+"</div>";
}
export function statsBand(){
 var s=[["award","25+","Years of Industry Experience"],["layers",GRADES.length+"+","Product Grades Across Resin Systems"],
 ["users","500+","Industrial Customers Served"],["globe","Pan-India","Supply & Technical Support Reach"]];
 return '<div class="stats rv">'+s.map(function(x){
  return '<div class="stat">'+icon(x[0])+'<div><b data-count="'+x[1]+'">'+x[1]+"</b><span>"+x[2]+"</span></div></div>"}).join("")+"</div>";
}
export function faqHtml(){
 return FAQS.map(function(f,i){
  return '<div class="faq rv"><button onclick="toggleFaq(this)" aria-expanded="false">'+esc(f[0])+icon("chev")+'</button><div class="faq-a">'+esc(f[1])+"</div></div>"}).join("");
}
export function toggleFaq(btn){var open=btn.parentNode.classList.toggle("open");btn.setAttribute("aria-expanded",open?"true":"false")}
export function ctaBanner(title,sub){
 return '<div class="wrap"><div class="cta rv"><div class="cta-media"><img loading="lazy" src="assets/cta-tanks.jpg" alt="Alkora Chemicals resin plant storage tanks">'+
 '<video muted loop playsinline preload="metadata" poster="assets/cta-tanks.jpg" data-ambient><source src="assets/plant-tanks.mp4" type="video/mp4"></video></div>'+
 '<div class="cta-copy"><span class="eyebrow orange">Request a Quote</span><h2>'+esc(title||"Tell Us Your Resin Requirements")+"</h2><p>"+
 esc(sub||"Share your product selection, quantity and application details. Our team will review your requirements and respond with product suitability and commercial details.")+"</p>"+
 '<div class="hero-cta"><button class="btn btn-orange" onclick="openQuote()">'+icon("doc")+"Request a Quotation "+icon("arrow")+"</button>"+
 '<a class="btn btn-ghost" target="_blank" rel="noopener" href="'+waLink("Hello Alkora Chemicals, I would like a quotation for your resins.")+'">'+icon("wa")+"WhatsApp Us</a>"+
 '<button class="btn btn-ghost" onclick="openCallback()">'+icon("headset")+"Request a Callback</button></div></div></div></div>";
}
export function crumbs(items){
 return '<div class="crumbs">'+icon("home")+items.map(function(x,i){
  return (i?'<span>›</span>':"")+(x[1]?'<a href="#/'+x[1]+'">'+esc(x[0])+"</a>":'<span class="cur">'+esc(x[0])+"</span>")}).join("")+"</div>";
}

export function pageHome(){
 var featured=featuredGrades();
 return heroSlider()+
 trustBar()+marquee()+
 '<section class="home-intro"><div class="wrap rv"><span class="eyebrow">Alkora Chemicals</span>'+
 "<p><b>ALKORA CHEMICALS</b> offers specialised resin solutions for diverse industrial requirements — Alkyd, Epoxy and Polyester Resins with Amine Hardeners for paints, coatings, construction, automotive, marine and composite industries.</p></div></section>"+
 '<section><div class="wrap">'+secHead("Our Products","Specialised Resin Solutions for Every Industry",numWord(catCount())+" resin families, "+numWord(GRADES.length,true)+" grades — developed to address different manufacturing and application requirements.",
  '<a class="link-arrow" href="#/products">View All Products '+icon("arrow")+"</a>")+catCards()+"</div></section>"+
 (featured.length?'<section><div class="wrap">'+secHead("Featured Grades",SETTINGS.featuredTitle||"Grades Our Customers Enquire About Most","",
  '<a class="link-arrow" href="#/products">Browse All '+GRADES.length+' Grades '+icon("arrow")+"</a>")+
  '<div class="grid4 featured-grid">'+featured.map(gradeCard).join("")+"</div></div></section>":"")+
 '<section><div class="wrap"><div class="dark-band rv"><img class="band-img" loading="lazy" src="assets/why-flask.jpg" alt="Alkora Chemicals laboratory resin sample">'+
 '<div class="band-copy"><span class="eyebrow orange">Why Choose Alkora</span><h2>Quality, Consistency &amp; Technical Understanding</h2>'+
 "<p>Quality, product consistency, technical understanding and customer satisfaction are at the centre of our business approach — from raw-material inspection to safe packaging and dependable pan-India supply.</p>"+
 '<a class="btn btn-orange" href="#/about">About Alkora Chemicals '+icon("arrow")+"</a></div>"+
 '<div class="band-list">'+[["award","Consistent Quality","Batch-to-batch reliability"],["flask","Application Support","Grade selection & formulation guidance"],["factory","Manufacturing Focus","Process control & laboratory testing"],["leaf","Responsible Practices","Safe packaging, storage & handling"]]
 .map(function(x){return '<div class="bl">'+icon(x[0])+"<div><b>"+x[1]+"</b><span>"+x[2]+"</span></div></div>"}).join("")+"</div></div></div></section>"+
 (INDUSTRIES.length?'<section><div class="wrap">'+secHead("Industries We Serve","Supporting Industries Through Advanced Resin Solutions","",
  '<a class="link-arrow" href="#/industries">All Industries '+icon("arrow")+"</a>")+indCards(INDUSTRIES.slice(0,4),"industry")+"</div></section>":"")+
 (APPLICATIONS.length?'<section><div class="wrap">'+secHead("Applications","Engineered for Diverse Industrial Applications","",
  '<a class="link-arrow" href="#/applications">All Applications '+icon("arrow")+"</a>")+indCards(APPLICATIONS.slice(0,4),"application")+"</div></section>":"")+
 '<section><div class="wrap">'+secHead("Quality & Certifications","Quality Focused. Performance Driven.","Tap a badge to see what it means for your supply assurance.")+isoRow()+statsBand()+"</div></section>"+
 '<section><div class="wrap"><div class="split"><div class="rv"><span class="eyebrow">Technical Resources</span>'+
 '<h2 style="font-size:clamp(25px,3.2vw,33px);font-weight:900;margin:7px 0 12px">Technical Information at Your Fingertips</h2>'+
 '<p style="color:var(--muted)">Access essential product information and technical documentation to understand our resin systems and identify suitable products for your applications — TDS, SDS, catalogue, specifications and storage guidelines, sent on request.</p>'+
 '<div class="hero-cta" style="margin-top:18px"><a class="btn btn-olive" href="#/technical">'+icon("doc")+'Request TDS / SDS</a><button class="btn btn-outline" onclick="openCallback()">'+icon("headset")+"Talk to an Expert</button></div></div>"+
 '<div class="media-vid rv" style="height:340px"><img loading="lazy" src="assets/rnd-pipette.jpg" alt="Alkora Chemicals laboratory testing">'+
 '<video muted loop playsinline preload="metadata" poster="assets/rnd-pipette.jpg" data-ambient><source src="assets/rnd-pipette.mp4" type="video/mp4"></video></div></div></div></section>'+
 '<section><div class="wrap">'+secHead("FAQs","Questions, Answered","Grades, quotations, documents, packaging and supply — the essentials.")+
 '<div style="max-width:860px">'+faqHtml()+"</div></div></section>"+
 ctaBanner();
}
export function pageAbout(){
 var values=[["award","Quality","Consistent, specification-led products you can formulate with confidence.","assets/val-quality.jpg"],
 ["flask","Innovation","Application-led resin development for modern industrial manufacturing.","assets/val-innovation.jpg"],
 ["shield","Integrity","Honest specifications, transparent quotations and dependable commitments.","assets/val-integrity.jpg"],
 ["users","Customer Commitment","Technical support and a partnership approach for lasting value.","assets/val-customer.jpg"]];
 return hero({eyebrow:"About Alkora Chemicals",title:'Building Industrial Solutions Through <span class="accent">Advanced Resin Chemistry</span>',
  sub:"ALKORA CHEMICALS is focused on providing resin solutions for modern industrial manufacturing — Alkyd, Epoxy and Polyester Resins with Amine Hardeners for a wide range of industrial applications.",
  img:"assets/story-flask.jpg",alt:"Alkora Chemicals resin chemistry laboratory",
  cta:'<a class="btn btn-orange" href="#/products">Explore Products '+icon("arrow")+'</a><a class="btn btn-ghost" href="#/contact">Contact Our Team</a>'})+
 trustBar()+
 '<section><div class="wrap"><div class="split"><img class="rounded rv" loading="lazy" src="assets/hero-tanks.jpg" alt="Alkora Chemicals manufacturing plant tanks">'+
 '<div class="rv"><span class="eyebrow">Who We Are</span><h2 style="font-size:clamp(25px,3.2vw,33px);font-weight:900;margin:7px 0 12px">A Resin Partner for Indian Industry</h2>'+
 '<p style="color:var(--muted)">From decorative enamels and protective coatings to epoxy flooring, FRP composites and marine systems, Alkora resins sit at the heart of products our customers manufacture every day. We combine disciplined manufacturing, laboratory testing and application understanding so every drum, IBC and bag performs the way your formulation expects.</p>'+
 '<ul class="check-list">'+["Alkyd, Epoxy & Polyester Resins","Amine Hardener systems","TDS / SDS on request","Pan-India industrial supply"].map(function(x){return "<li>"+icon("check")+x+"</li>"}).join("")+"</ul>"+
 '<a class="btn btn-olive" href="#/quality">Our Quality Approach '+icon("arrow")+"</a></div></div></div></section>"+
 '<section><div class="wrap"><div class="grid2">'+
 '<div class="panel rv"><span class="eyebrow">Our Vision</span><h2 style="font-size:24px;font-weight:900;margin:8px 0 10px">A Trusted Name in Resins &amp; Specialty Chemicals</h2><p style="color:var(--muted);margin:0">To become a trusted name in the resin and specialty chemicals industry through quality-focused products and long-term customer relationships.</p></div>'+
 '<div class="panel rv"><span class="eyebrow">Our Mission</span><h2 style="font-size:24px;font-weight:900;margin:8px 0 10px">Dependable Resins, Continuously Improved</h2><p style="color:var(--muted);margin:0">To provide dependable resin solutions, understand customer requirements and continuously improve product quality and application performance.</p></div>'+
 "</div></div></section>"+
 '<section><div class="wrap">'+secHead("Our Values","What Drives Alkora Chemicals","Quality, innovation, integrity and customer commitment — in every batch.")+
 '<div class="grid4">'+values.map(function(v,i){return '<div class="value-card rv" style="--rvd:'+(i*70)+'ms"><div class="vbody">'+icon(v[0])+"<h3>"+v[1]+"</h3><p>"+v[2]+'</p></div><img loading="lazy" src="'+v[3]+'" alt="'+v[1]+' at Alkora Chemicals"></div>'}).join("")+"</div>"+
 statsBand()+"</div></section>"+
 '<section><div class="wrap">'+secHead("Certifications","Certified Systems Behind Every Grade","Tap a badge to see what it means for you.")+isoRow()+"</div></section>"+
 ctaBanner("Partner With Alkora Chemicals","Tell us about your application and volumes — we will recommend the right grade and prepare your quotation.");
}
export function filteredGrades(){
 var list=GRADES.filter(function(g){
  if(shopState.cat!=="all"&&g.cat!==shopState.cat)return false;
  if(shopState.app!=="all"&&(!g.apps||g.apps.indexOf(shopState.app)<0))return false;
  if(shopState.q){var q=shopState.q.toLowerCase().trim();
   var hay=(g.code+" "+g.name+" "+catOf(g).name+" "+(g.apps||[]).join(" ")+" "+(g.desc||"")).toLowerCase();
   var qn=q.replace(/[^a-z0-9]/g,""),hayn=hay.replace(/[^a-z0-9]/g,"");
   if(hay.indexOf(q)<0&&(!qn||hayn.indexOf(qn)<0))return false}
  return true});
 if(shopState.sort==="featured")list.sort(function(a,b){var fa=a.featured?0:1,fb=b.featured?0:1;return fa-fb||((a.featuredSort||0)-(b.featuredSort||0))||((a.sort||0)-(b.sort||0))});
 if(shopState.sort==="name")list.sort(function(a,b){return a.code<b.code?-1:a.code>b.code?1:0});
 if(shopState.sort==="cat")list.sort(function(a,b){return a.cat<b.cat?-1:a.cat>b.cat?1:(a.code<b.code?-1:a.code>b.code?1:0)});
 return list;
}
export function shopGridHtml(){
 var list=filteredGrades();
 if(!list.length)return GRADES.length
  ?'<div class="panel empty"><b>No grades match your filters</b>Try a different category, application or search term — or ask our team and we will recommend a grade.<br><br><button class="btn btn-olive" onclick="clearShopFilters()">Clear Filters</button></div>'
  :emptyState("No grades are currently listed","Please contact our team for current resin availability and a quotation.");
 return '<div class="grid4">'+list.map(gradeCard).join("")+"</div>";
}
var shopRenderSeq=0;
export function renderShopGrid(skeleton){
 var el=document.getElementById("shop-grid");if(!el)return;
 var seq=++shopRenderSeq;
 var count=document.getElementById("shop-count");
 var n=filteredGrades().length;
 if(count)count.innerHTML="Showing <b>"+n+"</b> of "+GRADES.length+" grades";
 if(skeleton){el.innerHTML='<div class="grid4">'+Array(8).fill('<div class="skel"></div>').join("")+"</div>";
  setTimeout(function(){if(seq!==shopRenderSeq||!document.body.contains(el))return;el.innerHTML=fixHtml(shopGridHtml());if(window.initReveal)window.initReveal(false);if(window.initCardGlow)window.initCardGlow()},420)}
 else{el.innerHTML=fixHtml(shopGridHtml());if(window.initReveal)window.initReveal(false);if(window.initCardGlow)window.initCardGlow()}
}
export function setCatPill(btn,k){shopState.cat=k;
 document.querySelectorAll(".cat-pill").forEach(function(b){var on=b===btn;b.classList.toggle("active",on);b.setAttribute("aria-pressed",on?"true":"false")});
 renderShopGrid(true)}
export function clearShopFilters(){shopState={cat:"all",q:"",app:"all",sort:"featured"};if(typeof window!=="undefined"&&window.clearShopFilters&&window.__alkoraRuntime)window.clearShopFilters()}
export function pageProducts(){
 var apps=[];APPLICATIONS.forEach(function(a){if(a[0]&&apps.indexOf(a[0])<0)apps.push(a[0])});
 GRADES.forEach(function(g){(g.apps||[]).forEach(function(a){if(apps.indexOf(a)<0)apps.push(a)})});
 var pills=[["all","All Grades"]].concat(Object.keys(CATS).map(function(k){return [k,CATS[k].name]}));
 return hero({eyebrow:"Our Products · Alkora Chemicals",title:'Specialised Resin Solutions for <span class="accent">Every Industry</span>',
  sub:"Explore our range of industrial resins and curing systems, developed to address different manufacturing and application requirements. Add grades to your enquiry cart and request a quotation — no obligation.",
  img:"assets/hero-products.jpg",alt:"Alkora Chemicals resin drums and IBCs ready for dispatch",
  cta:'<a class="btn btn-orange" href="#/enquiry">'+icon("cart")+'View Enquiry Cart</a><button class="btn btn-ghost" onclick="openQuote()">'+icon("doc")+"Request a Quote</button>",
  chips:[[GRADES.length+" Grades","layers","#/products"],[catCount()+" Resin Families","grid","#/products"],["TDS / SDS on Request","doc","#/technical"]]})+
 '<section><div class="wrap">'+crumbs([["Home","home"],["Products"]])+
 '<p class="shop-hint">View Product Details on any grade, or Enquire Now by adding grades to your enquiry cart for one combined quotation.</p>'+
 '<div class="cat-pills" role="tablist" aria-label="Product categories">'+pills.map(function(p){
   return '<button class="cat-pill '+(shopState.cat===p[0]?"active":"")+'" aria-pressed="'+(shopState.cat===p[0])+'" onclick="setCatPill(this,\''+esc(p[0])+'\')">'+esc(p[1])+"</button>"}).join("")+"</div>"+
 '<div class="toolbar"><span class="count" id="shop-count">Showing <b>'+filteredGrades().length+'</b> of '+GRADES.length+' grades</span>'+
 '<input type="search" placeholder="Search grades, e.g. AK-240, flooring, FRP…" value="'+esc(shopState.q)+'" aria-label="Search grades" oninput="shopSearch(this.value)">'+
 '<select aria-label="Filter by application" onchange="shopApp(this.value)"><option value="all">All Applications</option>'+
 apps.map(function(a){return '<option '+(shopState.app===a?"selected":"")+' value="'+esc(a)+'">'+esc(a)+"</option>"}).join("")+"</select>"+
 '<select aria-label="Sort grades" onchange="shopSort(this.value)">'+
 [["featured","Sort: Featured"],["name","Sort: Grade Code"],["cat","Sort: Category"]].map(function(o){
  return '<option value="'+o[0]+'" '+(shopState.sort===o[0]?"selected":"")+">"+o[1]+"</option>"}).join("")+"</select></div>"+
 '<div id="shop-grid">'+shopGridHtml()+'</div>'+
 (RECENT.length?'<section style="padding-bottom:0">'+secHead("Recently Viewed","Pick Up Where You Left Off","")+
  '<div class="recent-strip">'+RECENT.map(function(id,i){return gradeCard(grade(id),i)}).join("")+"</div></section>":"")+
 "</div></section>"+
 '<section><div class="wrap">'+secHead("Product Families",numWord(catCount())+" Resin Families, One Technical Partner","")+catCards()+"</div></section>"+
 ctaBanner();
}
export function specViz(g){
 var v=g&&g.viz;
 if(!Array.isArray(v)||v.length<3||v.slice(0,3).some(function(x){return !isFinite(Number(x))}))return "";
 v=v.slice(0,3).map(Number);
 return '<div class="viz-grid">'+
 '<div class="viz rv"><h4>Viscosity Profile</h4><p>Relative flow behaviour at application temperature.</p>'+
 '<div class="viz-flow"><i style="animation-duration:'+Math.max(.4,2.6-v[0]/45)+'s"></i></div>'+
 '<div class="viz-scale"><span>Free-flowing</span><b class="val">'+v[0]+"/100</b><span>High-build</span></div></div>"+
 '<div class="viz rv"><h4>Gardner Colour</h4><p>Colour scale position — lower is lighter and clearer.</p>'+
 '<div class="viz-track"><span class="viz-dot" data-left="'+Math.min(96,Math.max(4,4+v[1]/18*92))+'%"></span></div>'+
 '<div class="viz-scale"><span>1 · Water-white</span><b class="val">Gardner '+v[1]+"</b><span>18 · Dark</span></div></div>"+
 '<div class="viz rv"><h4>Cure / Dry Timeline</h4><p>Indicative handling time under standard conditions.</p>'+
 '<div class="viz-track" style="background:linear-gradient(90deg,#eef0e2,#a9bd7a,#57682e)"><span class="viz-dot" data-left="'+Math.min(96,Math.max(6,6+v[2]/40*90))+'%"></span></div>'+
 '<div class="viz-scale"><span>Minutes</span><b class="val">~'+v[2]+" hrs</b><span>Full cure</span></div></div></div>";
}
var GAL={
"ak-240":["Decorative enamel on architectural door","Long-oil alkyd resin in production"],
"ak-320":["Machinery enamel finish","Enamel colour drawdown testing"],
"ak-410":["Automotive primer application","Stoving enamel oven line"],
"ak-515":["Hammer-tone finish close-up","Fast-dry primer on structural steel"],
"ak-620":["Urethane alkyd wood finish","Water resistance on varnished wood"],
"ak-730":["Water-reducible enamel application","Resin diluted with water in lab"],
"ep-450":["Self-levelling epoxy flooring","Liquid epoxy mixing for bonding"],
"ep-520":["Powder coating application","Powder-coated outdoor metalwork"],
"ep-610":["Novolac tank lining application","Coated chemical plant pipework"],
"ep-720":["Flexible waterproofing membrane","Expansion joint coating"],
"ep-810":["Waterborne epoxy floor primer","Milky waterborne epoxy dispersion"],
"pe-120":["Saturated polyester powder-coat line","Coil-coated metal cladding sheets"],
"pe-230":["FRP hand lay-up laminating","Glass fibre mat and polyester resin"],
"pe-340":["Isophthalic FRP pipe winding","Marine fibreglass hull"],
"pe-450":["Cast cultured marble and buttons","Polyester putty application"],
"pe-560":["Vinyl ester chemical plant vessels","Vinyl ester laminate cross-section"],
"ah-60":["Polyamide marine primer on hull","Polyamide hardener mixing"],
"ah-75":["Glossy cycloaliphatic epoxy floor","Tank lining thickness check"],
"ah-90":["Fast-cure epoxy floor coating","Primer on damp concrete"],
"ah-110":["Phenalkamine splash-zone coating","Cashew-derived phenalkamine hardener"]};
/* Gallery: admin gallery (strings or {src,cap,alt}) wins; otherwise the
   existing 3-image convention with curated captions where known. */
export function galleryFor(g){
 var c=catOf(g);
 var galCaps=GAL[g.id]||[];
 var items=(g.gallery||[]).map(function(im,i){
  if(typeof im==="string"){
   if(!im)return null;
   var cap=i===0?"Product view":(/-2\.[a-z]+$/i.test(im)&&galCaps[0]?galCaps[0]:(/-3\.[a-z]+$/i.test(im)&&galCaps[1]?galCaps[1]:"View "+(i+1)));
   return {src:im,cap:cap,alt:g.code+" "+g.name+" — "+(i===0?"Alkora Chemicals "+c.name:cap)};}
  if(im&&typeof im==="object"){
   var src=im.src||im.url||im.img||im.image;if(!src)return null;
   var cap=im.cap||im.caption||im.label||(i===0?"Product view":"View "+(i+1));
   return {src:String(src),cap:String(cap),alt:String(im.alt||(g.code+" "+g.name+" — "+cap))};}
  return null}).filter(Boolean);
 if(items.length)return items;
 if(g.img)return [{src:g.img,cap:"Product view",alt:g.code+" "+g.name+" — Alkora Chemicals "+c.name}];
 var caps=GAL[g.id];
 if(caps)return [{src:"assets/alkora/"+g.id+".jpg",cap:"Product view",alt:g.code+" "+g.name+" — Alkora Chemicals "+c.name},
  {src:"assets/alkora/"+g.id+"-2.jpg",cap:caps[0],alt:g.code+" "+g.name+" — "+caps[0]},
  {src:"assets/alkora/"+g.id+"-3.jpg",cap:caps[1],alt:g.code+" "+g.name+" — "+caps[1]}];
 return [{src:gimg(g),cap:c.name,alt:g.code+" "+g.name+" — Alkora Chemicals "+c.name}];
}
export function docButtons(g,cls,requestLabel){
 var out="";
 if(g.tdsUrl)out+='<a class="btn '+cls+'" target="_blank" rel="noopener" href="'+esc(g.tdsUrl)+'">'+icon("download")+"TDS</a>";
 if(g.sdsUrl)out+='<a class="btn '+cls+'" target="_blank" rel="noopener" href="'+esc(g.sdsUrl)+'">'+icon("download")+"SDS</a>";
 if(out)return out;
 return '<button class="btn '+cls+'" onclick="'+jsAttr("openDocRequest",g.code+" "+g.name)+'">'+icon("download")+(requestLabel||"TDS / SDS")+"</button>";
}
export function pageProduct(id){
 var g=grade(id);
 if(!g)return page404("#/product/"+id);
 var c=catOf(g);
 var specs=g.specs||[],apps=g.apps||[],pack=g.pack||[];
 var desc=g.desc||g.longDesc||"";
 var sideCopy=(g.longDesc&&g.longDesc!==desc)?g.longDesc:(c.long||c.desc||"");
 /* Related: admin-suggested first, then same family, then featured /
    catalogue fill — never a short row while other grades exist. */
 var related=[],seen={};seen[g.id]=1;
 (g.suggested||[]).concat(
  GRADES.filter(function(x){return x.cat===g.cat}).map(function(x){return x.id}),
  GRADES.filter(function(x){return x.suggestedFlag}).map(function(x){return x.id}),
  featuredGrades().map(function(x){return x.id}),
  GRADES.map(function(x){return x.id})).forEach(function(rid){
   if(related.length>=4||seen[rid])return;var r=grade(rid);
   if(r){related.push(r);seen[rid]=1}});
 var gal=galleryFor(g);
 var multi=gal.length>1;
 var viz=specViz(g);
 var specTable=(specs.length||pack.length)
  ?'<table class="spec"><tr><th>Property</th><th>'+esc(g.code)+"</th></tr>"+
   specs.map(function(sp){return "<tr><td><b>"+esc(sp[0])+"</b></td><td>"+esc(sp[1])+"</td></tr>"}).join("")+
   (pack.length?"<tr><td><b>Packaging</b></td><td>"+esc(pack.join(" · "))+"</td></tr>":"")+
   "<tr><td><b>Storage</b></td><td>Store sealed, cool and dry, away from direct sunlight. Refer to SDS for handling.</td></tr></table>"+
   '<p class="spec-disclaimer">Indicative specification only — confirm current values against the latest TDS/SDS before use; properties may vary by batch and application conditions.</p>'
  :"";
 var specSection=(specTable||viz||sideCopy)
  ?'<section class="prod-spec-section"><div class="wrap" style="padding:0">'+
   secHead("Specification","Technical Specification — "+g.code,specs.length?"Indicative values; confirm against the current TDS for your batch.":"")+
   '<div class="split" style="align-items:start'+(specTable?"":";grid-template-columns:1fr")+'">'+(specTable?"<div>"+specTable+"</div>":"")+
   '<div>'+(sideCopy?'<p style="color:var(--muted);margin-top:0">'+esc(sideCopy)+"</p>":"")+
   '<div class="panel" style="padding:20px"><b>Need this grade in your formulation?</b><p style="color:var(--muted);font-size:13.5px">Request the TDS/SDS pack, a trial sample discussion, or a callback from our technical team.</p>'+
   '<div style="display:flex;gap:10px;flex-wrap:wrap">'+docButtons(g,"btn-olive btn-sm","Request Documents")+
   '<button class="btn btn-outline btn-sm" onclick="'+jsAttr("openCallback",g.code+" "+g.name)+'">Expert Callback</button></div></div></div></div>'+
   (viz?'<div style="margin-top:26px">'+viz+"</div>":"")+"</div></section>"
  :"";
 return '<div class="wrap">'+crumbs([["Home","home"],["Products","products"],[c.name,"products"],[g.code+" "+g.name]])+
 '<div class="prod-layout"><div class="prod-gallery rv" tabindex="0" role="group" aria-label="'+esc(g.code+" "+g.name)+' image gallery — use arrow keys or swipe" onkeydown="galKey(event)" ontouchstart="galTouch(event,false)" ontouchend="galTouch(event,true)">'+
 '<div class="prod-main" style="--accent:'+esc(c.color)+'"><img class="gal-main-img" onerror="this.onerror=null;this.src=\'/assets/hero-products.jpg\'" src="'+esc(gal[0].src)+'" alt="'+esc(gal[0].alt)+'">'+
 '<span class="cat-chip">'+esc(c.name)+"</span>"+heartBtn(g)+
 (multi?'<button type="button" class="gal-nav gal-prev" aria-label="Previous image" onclick="galNav(this,-1)">‹</button>'+
 '<button type="button" class="gal-nav gal-next" aria-label="Next image" onclick="galNav(this,1)">›</button>':"")+
 '<span class="gal-cap">'+esc(gal[0].cap)+"</span>"+(multi?'<span class="gal-count">1 / '+gal.length+"</span>":"")+"</div>"+
 (multi?'<div class="prod-thumbs"'+(gal.length!==3?' style="grid-template-columns:repeat('+gal.length+',1fr)"':"")+">"+gal.map(function(im,i){
   return '<button type="button" class="gal-thumb'+(i===0?" active":"")+'" data-src="'+esc(im.src)+'" data-cap="'+esc(im.cap)+'" data-alt="'+esc(im.alt)+'" aria-pressed="'+(i===0)+'" aria-label="View image '+(i+1)+': '+esc(im.cap)+'" onclick="setGallery(this)"><img loading="lazy" onerror="this.onerror=null;this.src=\'/assets/hero-products.jpg\'" src="'+esc(im.src)+'" alt=""></button>';
 }).join("")+"</div>":"")+"</div>"+
 '<div class="prod-info rv"><span class="eyebrow" style="color:'+esc(c.color)+'">'+esc(g.code)+" · "+esc(c.name)+"</span>"+
 '<h1 style="font-size:clamp(28px,3.6vw,40px);font-weight:900;margin:8px 0 12px">'+esc(g.code+" "+g.name)+"</h1>"+
 (desc?'<p style="color:var(--muted);font-size:15.5px">'+esc(desc)+"</p>":"")+
 (specs.length?'<div class="spec-strip">'+specs.slice(0,3).map(function(sp){return "<span>"+esc(sp[0])+": "+esc(sp[1])+"</span>"}).join("")+"</div>":"")+
 (apps.length?'<div class="tags" style="display:flex;gap:7px;font-size:13px;color:#4c5546;margin-bottom:8px">'+icon("check")+"<span><b>Applications:</b> "+esc(apps.join(" · "))+"</span></div>":"")+
 (pack.length?'<div class="tags" style="display:flex;gap:7px;font-size:13px;color:#4c5546;margin-bottom:20px">'+icon("box")+"<span><b>Packaging:</b> "+esc(pack.join(" · "))+"</span></div>":"")+
 '<div class="hero-cta"><button class="btn btn-orange" onclick="addToEnquiry(\''+esc(g.id)+'\',this)">'+icon("cart")+"Add to Enquiry</button>"+
 '<button class="btn btn-olive" onclick="openQuote(\''+esc(g.id)+'\')">'+icon("doc")+"Request a Quote</button>"+
 docButtons(g,"btn-outline")+"</div>"+
 '<p style="font-size:12.5px;color:var(--muted);margin-top:16px">Quotation prepared against your quantity, packaging and delivery location. '+
 '<a class="link-arrow" target="_blank" rel="noopener" href="'+waLink("Hello Alkora Chemicals, I would like a quotation for "+g.code+" "+g.name+".")+'">Ask on WhatsApp '+icon("arrow")+"</a></p>"+
 '<div class="prod-support"><div class="prod-support-head"><b>Technical &amp; Buying Support</b>'+
 '<button type="button" class="link-arrow" onclick="'+jsAttr("openCallback",g.code+" "+g.name)+'">Expert Callback '+icon("arrow")+"</button></div>"+
 '<div class="prod-trust">'+
 "<div>"+icon("shield")+"<b>Batch-Wise Quality Checks</b><span>Specification-led release with retained batch samples.</span></div>"+
 "<div>"+icon("flask")+"<b>Grade-Selection Help</b><span>Shortlisting by substrate, process and cure conditions.</span></div>"+
 "<div>"+icon("doc")+"<b>TDS / SDS Support</b><span>Current documents for your approval and audit file.</span></div>"+
 "</div></div></div></div>"+
 specSection+
 (related.length?'<section><div class="wrap" style="padding:0">'+
  secHead("Related Grades",related.every(function(r){return r.cat===g.cat})?"More "+c.name:"Related Grades","")+
  '<div class="grid4">'+related.map(gradeCard).join("")+"</div></div></section>":"")+"</div>"+
 ctaBanner("Get a Quotation for "+g.code,"Add "+g.code+" to your enquiry cart with quantity and delivery location, or message us directly.");
}
export function pageIndustries(){
 return hero({eyebrow:"Industries We Serve",title:'Supporting Industries Through <span class="accent">Advanced Resin Solutions</span>',
  sub:"Our resin portfolio serves diverse industrial sectors, providing suitable materials for different manufacturing processes and application requirements.",
  img:"assets/hero-industries.jpg",alt:"Paint and coatings manufacturing plant served by Alkora Chemicals resins",
  cta:'<a class="btn btn-orange" href="#/products">Explore Products '+icon("arrow")+'</a><button class="btn btn-ghost" onclick="openQuote()">Request a Quote</button>'})+
 '<section><div class="wrap">'+crumbs([["Home","home"],["Industries"]])+
 secHead(numWord(INDUSTRIES.length)+" Sectors","Resins Matched to Your Industry","Select an industry to browse suitable grades, or talk to our technical team for a recommendation.")+
 indCards(INDUSTRIES,"industry")+"</div></section>"+
 '<section><div class="wrap"><div class="split"><div class="rv"><span class="eyebrow">Grade Selection Support</span>'+
 '<h2 style="font-size:clamp(25px,3.2vw,33px);font-weight:900;margin:7px 0 12px">Not Sure Which Grade Fits Your Process?</h2>'+
 '<p style="color:var(--muted)">Share your substrate, application method, cure conditions and performance targets. We will shortlist Alkora grades, send TDS documents and support your trials.</p>'+
 '<div class="hero-cta" style="margin-top:16px"><button class="btn btn-olive" onclick="openCallback()">'+icon("headset")+'Request a Callback</button><a class="btn btn-outline" href="#/technical">Technical Resources</a></div></div>'+
 '<img class="rounded rv" loading="lazy" src="assets/app-industrial.jpg" alt="Industrial coating application with Alkora resins"></div></div></section>'+
 ctaBanner();
}
export function pageApplications(){
 return hero({eyebrow:"Applications",title:'Engineered for Diverse <span class="accent">Industrial Applications</span>',
  sub:"Our products support a wide range of applications across industrial coatings, surface protection, flooring, bonding and composite manufacturing.",
  img:"assets/hero-applications.jpg",alt:"Protective coating application on industrial plant using Alkora resins",
  cta:'<a class="btn btn-orange" href="#/products">Find Your Grade '+icon("arrow")+'</a><button class="btn btn-ghost" onclick="openQuote()">Request a Quote</button>'})+
 '<section><div class="wrap">'+crumbs([["Home","home"],["Applications"]])+
 secHead("Key Applications","Where Alkora Resins Perform","Every grade page lists its recommended applications, specifications and packaging.")+
 indCards(APPLICATIONS,"application")+"</div></section>"+
 (GRADES.length?'<section><div class="wrap">'+secHead("Start With a Grade","Popular Grades by Application","")+
 '<div class="grid4">'+fillGrades(["ep-450","ak-240","pe-340","ah-75"],4).map(function(g,i){return gradeCard(g,i)}).join("")+"</div></div></section>":"")+
 ctaBanner();
}
export function pageQuality(){
 return hero({eyebrow:"Quality & Manufacturing",title:'Quality Focused. <span class="accent">Performance Driven.</span>',
  sub:"At ALKORA CHEMICALS, quality is an important part of our product philosophy — raw material evaluation, manufacturing process monitoring and finished product testing on every batch.",
  img:"assets/hero-quality.jpg",video:"assets/plant-tanks.mp4",alt:"Alkora Chemicals manufacturing plant storage tanks",
  cta:'<a class="btn btn-orange" href="#/technical">Request TDS / SDS '+icon("arrow")+'</a><a class="btn btn-ghost" href="#/contact">Contact Quality Team</a>'})+
 '<section><div class="wrap">'+crumbs([["Home","home"],["Quality & Manufacturing"]])+
 '<div class="split"><div class="rv"><span class="eyebrow">Our Approach</span>'+
 '<h2 style="font-size:clamp(25px,3.2vw,33px);font-weight:900;margin:7px 0 12px">Consistency You Can Formulate Around</h2>'+
 '<p style="color:var(--muted)">We aim to maintain product consistency through appropriate quality checks, technical evaluation and responsible manufacturing practices — so viscosity, solids, colour and cure behaviour stay predictable from batch to batch and drum to drum.</p>'+
 '<ul class="check-list">'+["Specification-led release","Retained batch samples","Safe packaging & labelling","Technical evaluation support"].map(function(x){return "<li>"+icon("check")+x+"</li>"}).join("")+"</ul></div>"+
 '<div class="media-vid rv" style="height:340px"><img loading="lazy" src="assets/rnd-pipette.jpg" alt="Alkora Chemicals laboratory quality testing">'+
 '<video muted loop playsinline preload="metadata" poster="assets/rnd-pipette.jpg" data-ambient><source src="assets/rnd-pipette.mp4" type="video/mp4"></video></div></div></div></section>'+
 '<section><div class="wrap">'+secHead("Focus Areas","From Raw Material to Safe Packaging","Six checkpoints protect every Alkora grade before it reaches your plant.")+
 '<div class="process">'+QUALITY_STEPS.map(function(s,i){
  return '<div class="step-card rv" style="--rvd:'+(i%3*70)+'ms"><span class="num">0'+(i+1)+"</span>"+icon(s[2])+"<h3>"+s[0]+"</h3><p>"+s[1]+"</p></div>"}).join("")+"</div></div></section>"+
 '<section><div class="wrap">'+secHead("Certifications","ISO & Compliance Badges","Tap a badge to see what each certification means for your supply assurance.")+isoRow()+statsBand()+"</div></section>"+
 ctaBanner("Quality Questions? Talk to Us","Request certificates, TDS/SDS documents or a technical callback for your audit and approval process.");
}
export function pageTechnical(){
 var res=[["doc","Product Technical Data Sheets (TDS)","Grade specifications, typical properties, application guidance and packaging for every Alkora resin."],
 ["shield","Safety Data Sheets (SDS)","Hazard, handling, storage, first-aid and disposal information for safe use in your plant."],
 ["layers","Product Catalogue","The complete Alkora range — Alkyd, Epoxy, Polyester and Amine Hardeners with application mapping."],
 ["flask","Product Specifications","Detailed specification ranges for incoming-quality checks and vendor approval."],
 ["box","Storage & Handling Guidelines","Shelf life, temperature, drum handling and stock-rotation guidance for resin stores."],
 ["headset","Technical Support","Grade selection, formulation troubleshooting and trial support from our technical team."]];
 return hero({eyebrow:"Technical Resources",title:'Technical Information at <span class="accent">Your Fingertips</span>',
  sub:"Access essential product information and technical documentation to help you understand our resin systems and identify suitable products for your applications.",
  img:"assets/rnd-pipette.jpg",video:"assets/rnd-pipette.mp4",alt:"Alkora Chemicals technical laboratory",
  cta:'<button class="btn btn-orange" onclick="openDocRequest()">Request Documents '+icon("arrow")+'</button><a class="btn btn-ghost" href="#/products">Browse Grades</a>'})+
 '<section><div class="wrap">'+crumbs([["Home","home"],["Technical Resources"]])+
 secHead("Available Resources","Documents Sent on Request","Tell us the grades you need and we will send the matching documents. For additional technical information, contact our team.")+
 '<div class="grid3">'+res.map(function(r,i){
  return '<div class="res-card rv" style="--rvd:'+(i%3*70)+'ms">'+icon(r[0])+"<h3>"+r[1]+"</h3><p>"+r[2]+'</p><button class="btn btn-outline btn-sm" onclick="openDocRequest(\''+r[1]+'\')">'+icon("download")+"Request</button></div>"}).join("")+"</div></div></section>"+
 (GRADES.length?'<section><div class="wrap">'+secHead("Grade Documents","TDS / SDS by Grade","")+
 '<div class="grid4">'+GRADES.slice(0,8).map(gradeCard).join("")+"</div></div></section>":"")+
 '<section><div class="wrap"><div style="max-width:860px">'+secHead("FAQs","Technical & Ordering Questions","")+faqHtml()+"</div></div></section>"+
 ctaBanner();
}
export function fieldHtml(label,name,type,req,ph,val,prefix){
 var id=(prefix||"f")+"-"+name;
 var ac={name:"name",company:"organization",designation:"organization-title",mobile:"tel",email:"email"}[name]||"off";
 var im=name==="mobile"?' inputmode="tel"':(name==="email"?' inputmode="email"':"");
 return '<div class="field"><label for="'+id+'">'+label+(req?" <i>*</i>":"")+'</label><input id="'+id+'" name="'+name+'" type="'+(type||"text")+'" '+(req?"required":"")+
 ' autocomplete="'+ac+'"'+im+' placeholder="'+esc(ph||"")+'" value="'+esc(val||"")+'"></div>';
}
export function detailsFields(prefix,withDesignation){
 prefix=prefix||"f";
 return '<div aria-hidden="true" style="position:absolute;left:-9999px;top:-9999px;height:0;overflow:hidden"><label>Website<input name="website" type="text" tabindex="-1" autocomplete="off"></label></div><div class="form-grid">'+
 fieldHtml("Name","name","text",1,"Your full name","",""+prefix)+
 fieldHtml("Company Name","company","text",1,"Company name","",""+prefix)+
 (withDesignation?fieldHtml("Designation","designation","text",0,"e.g. Purchase Manager","",""+prefix):"")+
 fieldHtml("Mobile","mobile","tel",1,"+91 …","",""+prefix)+
 fieldHtml("Email","email","email",1,"you@company.com","",""+prefix)+
 fieldHtml("Product Requirement","requirement","text",0,"e.g. Epoxy flooring resin","",""+prefix)+
 fieldHtml("Quantity","quantity","text",0,"e.g. 2 tonnes / month","",""+prefix)+
 '<div class="field full"><label for="'+prefix+'-message">Message</label><textarea id="'+prefix+'-message" name="message" placeholder="Application, delivery location, timeline — anything that helps us quote accurately"></textarea></div></div>';
}
export function stepsHtml(active){
 var steps=["Select Grades","Enquiry Details","Quotation"];
 return '<div class="steps">'+steps.map(function(s,i){
  return (i?'<span class="step-line"></span>':"")+'<span class="step '+(i<=active?"on":"")+'"><span class="n">'+(i+1)+"</span>"+s+"</span>"}).join("")+"</div>";
}
export function pageEnquiry(){
 var items=ENQUIRY.map(function(e,i){var g=grade(e.id);if(!g)return "";
  return '<div class="enq-item rv"><div class="enq-head"><img src="'+esc(gimg(g))+'" alt="'+esc(g.code+" "+g.name)+'">'+
  "<div><span class=\"enq-selected\">Selected Product</span><h3>"+esc(g.code)+" — "+esc(g.name)+"</h3><small>"+esc(catOf(g).name)+((g.apps&&g.apps.length)?" · "+esc(g.apps.join(" · ")):"")+"</small></div>"+
  '<button class="remove-btn" onclick="removeEnquiry('+i+')">'+icon("trash")+" Remove</button></div>"+
  '<div class="enq-grid">'+
  '<div class="field"><label>Required Grade</label><input aria-label="Required Grade" value="'+g.code+" "+esc(g.name)+'" readonly></div>'+
  '<div class="field"><label>Quantity Required <i>*</i></label><input data-enq-qty="'+i+'" aria-label="Quantity Required" type="number" min="0" step="any" placeholder="e.g. 500" value="'+esc(e.qty)+'" oninput="updateEnquiry('+i+',\'qty\',this.value)"></div>'+
  '<div class="field"><label>Unit</label><select aria-label="Quantity unit" oninput="updateEnquiry('+i+',\'unit\',this.value)">'+
   ["kg","tonnes","drums","bags"].map(function(u){return '<option '+(e.unit===u?"selected":"")+">"+u+"</option>"}).join("")+"</select></div>"+
  '<div class="field"><label>Packaging Preference</label><select aria-label="Packaging Preference" oninput="updateEnquiry('+i+',\'pack\',this.value)">'+
   (g.pack||[]).concat(["Drum","IBC","Bag","Custom"]).filter(function(v,ix,a){return a.indexOf(v)===ix}).map(function(p){
    return '<option '+(e.pack===p?"selected":"")+">"+esc(p)+"</option>"}).join("")+"</select></div>"+
  '<div class="field"><label>Delivery Location</label><input aria-label="Delivery Location" placeholder="City, State" value="'+esc(e.location)+'" oninput="updateEnquiry('+i+',\'location\',this.value)"></div>'+
  '<div class="field"><label>Additional Requirements</label><input aria-label="Additional Requirements" placeholder="Trial sample, timeline…" value="'+esc(e.notes)+'" oninput="updateEnquiry('+i+',\'notes\',this.value)"></div>'+
  "</div></div>"}).join("");
 var body=ENQUIRY.length?
  '<div class="enq-layout"><div>'+items+
  '<a class="btn btn-outline" href="#/products">+ Add More Grades</a></div>'+
  '<form class="panel rv" novalidate onsubmit="submitEnquiry(event,\'enquiry\')"><span class="eyebrow">Your Details</span>'+
  '<h2 style="font-size:22px;font-weight:900;margin:7px 0 16px">Submit Your Enquiry</h2>'+detailsFields("enq")+
  '<button class="btn btn-orange" style="width:100%;margin-top:18px;min-height:52px;border-radius:12px" type="submit">'+icon("doc")+"Submit Your Enquiry</button>"+
  '<p style="font-size:12px;color:var(--muted);text-align:center;margin:12px 0 0">Our team will review your selection and contact you with product information and a suitable commercial quotation.</p></form></div>'
 :'<div class="panel empty"><b>Your enquiry cart is empty</b>Add Alkyd, Epoxy, Polyester or Amine Hardener grades and submit one combined quotation request.<br><br><a class="btn btn-orange" href="#/products">Browse Products '+icon("arrow")+"</a></div>";
 return hero({eyebrow:"Enquiry Cart",title:'Your Product Selection. <span class="accent">Our Quotation.</span>',
  sub:"Add your required products to the enquiry cart and submit your requirements. Our team will review your selection and contact you with product information and a suitable commercial quotation.",
  img:"assets/cta-tanks.jpg",alt:"Alkora Chemicals resin storage and dispatch",
  cta:'<a class="btn btn-orange" href="#/products">Browse Grades '+icon("arrow")+'</a><button class="btn btn-ghost" onclick="openQuote()">Request a Quote Instead</button>'})+
 '<section><div class="wrap">'+crumbs([["Home","home"],["Enquiry Cart"]])+stepsHtml(ENQUIRY.length?1:0)+body+"</div></section>";
}
export function updateEnquiry(i,key,val){if(ENQUIRY[i]){ENQUIRY[i][key]=val;save("enquiry",ENQUIRY)}}
export function removeEnquiry(i){
 var removed=ENQUIRY.splice(i,1)[0];save("enquiry",ENQUIRY);renderChrome();render();
 var g=grade(removed.id);
 toast((g?g.code:"Item")+" removed from enquiry cart","Undo",function(){
  ENQUIRY.splice(Math.min(i,ENQUIRY.length),0,removed);save("enquiry",ENQUIRY);renderChrome();render()});
}
export let quotePrefill="";
export function prefillQuote(id){var g=grade(id);quotePrefill=g?g.code+" "+g.name:""}
export function pageQuote(){
 return hero({eyebrow:"Request a Quote",title:'Tell Us Your <span class="accent">Resin Requirements</span>',
  sub:"Looking for the right resin solution for your manufacturing process? Share your product selection, required quantity and application details with our team.",
  img:"assets/hero-quote.jpg",alt:"Alkora Chemicals resin drums checked for dispatch — request a quotation",
  cta:'<a class="btn btn-orange" href="#/enquiry">'+icon("cart")+'Use Enquiry Cart</a><a class="btn btn-ghost" target="_blank" rel="noopener" href="'+waLink("Hello Alkora Chemicals, I would like a quotation for your resins.")+'">'+icon("wa")+"WhatsApp Us</a>"})+
 '<section><div class="wrap">'+crumbs([["Home","home"],["Request a Quote"]])+stepsHtml(1)+
 '<div class="enq-layout"><form class="panel rv" novalidate onsubmit="submitEnquiry(event,\'quote\')"><span class="eyebrow">Quotation Request</span>'+
 '<h2 style="font-size:24px;font-weight:900;margin:7px 0 6px">Request a Quotation</h2>'+
 '<p style="color:var(--muted);font-size:13.5px;margin:0 0 18px">We will review your requirements and get in touch regarding product suitability and commercial details.</p>'+
 '<div class="field" style="margin-bottom:16px"><label for="quote-grade">Select Product / Grade (optional)</label><select id="quote-grade" name="grade"><option value="">Not sure — recommend a grade</option>'+
 Object.keys(CATS).map(function(k){var inCat=GRADES.filter(function(g){return g.cat===k});
   if(!inCat.length)return "";
   return '<optgroup label="'+esc(CATS[k].name)+'">'+inCat.map(function(g){
   var label=g.code+" "+g.name;
   return '<option value="'+esc(label)+'" '+(quotePrefill===label?"selected":"")+">"+esc(label)+"</option>"}).join("")+"</optgroup>"}).join("")+
 "</select></div>"+(ENQUIRY.length?cartSummaryHtml("quote-include-cart"):"")+detailsFields("quote",true)+
 '<button class="btn btn-orange" style="width:100%;margin-top:18px;min-height:52px;border-radius:12px" type="submit">'+icon("doc")+"Request a Quotation</button></form>"+
 '<div><div class="panel rv" style="margin-bottom:16px"><h3 style="font-size:17px;font-weight:900;margin-bottom:10px">What Happens Next?</h3>'+
 ["We review your grade, quantity and delivery location.","Our technical team confirms suitability for your application.","You receive a commercial quotation with packaging and lead time."].map(function(s,i){
  return '<div class="summary-line"><span>Step '+(i+1)+"</span><b style='text-align:right;max-width:70%'>"+s+"</b></div>"}).join("")+"</div>"+
 '<div class="panel rv"><h3 style="font-size:17px;font-weight:900;margin-bottom:8px">Prefer to Talk?</h3>'+
 '<p style="color:var(--muted);font-size:13.5px">Call <a href="tel:+918975090043"><b>'+PHONE+'</b></a>, email <a href="mailto:'+EMAIL+'"><b>'+EMAIL+'</b></a>, or request a callback at a time that suits you.</p>'+
 '<div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn-olive btn-sm" onclick="openCallback()">'+icon("headset")+'Request Callback</button>'+
 '<a class="btn btn-wa btn-sm" target="_blank" rel="noopener" href="'+waLink("Hello Alkora Chemicals, I would like a quotation for your resins.")+'">'+icon("wa")+"WhatsApp</a></div></div></div>"+
 "</div></div></section>";
}
export function pageContact(){
 var cards=[["phone","Call Us",'<a href="tel:+918975090043">'+PHONE+'</a><br><a href="tel:+918421722567">'+PHONE2+"</a>"],
 ["mail","Email Support",'<a href="mailto:'+EMAIL+'">'+EMAIL+"</a><br>Product information, specifications &amp; quotations"],
 ["pin","Visit / Write To",ADDRESS+'<br><a href="#/contact" onclick="scrollToMap();return false" style="color:var(--orange);font-weight:700">View map &amp; directions</a>']];
 return hero({eyebrow:"Contact Us",title:'Let\'s Connect and Build <span class="accent">Stronger Partnerships</span>',
  sub:"Alkora Chemicals, Shop 2B, Ground Floor, 94 Dinath Building, Cadell Road, Mahim, Mumbai 400016 — Alkyd, Epoxy and Polyester Resins with Amine Hardeners. Email info@alkorachemicals.com or call us for quotations, TDS and SDS.",
  img:"assets/hero-contact.jpg",pos:"65% 50%",alt:"Contact Alkora Chemicals, resin manufacturer and supplier in Mahim, Mumbai",
  cta:'<a class="btn btn-orange" href="tel:+918975090043">'+icon("phone")+"Call "+PHONE+'</a><a class="btn btn-ghost" target="_blank" rel="noopener" href="'+waLink("Hello Alkora Chemicals, I have a business enquiry.")+'">'+icon("wa")+"WhatsApp Us</a>"})+
 '<section><div class="wrap">'+crumbs([["Home","home"],["Contact"]])+
 '<div class="contact-cards" style="margin-bottom:26px">'+cards.map(function(c,i){
  return '<div class="contact-card rv" style="--rvd:'+(i*70)+'ms">'+icon(c[0])+"<div><h3>"+c[1]+"</h3><p>"+c[2]+"</p></div></div>"}).join("")+"</div>"+
 '<div class="enq-layout"><form class="panel rv" novalidate onsubmit="submitEnquiry(event,\'contact\')"><span class="eyebrow">Send Your Enquiry</span>'+
 '<h2 style="font-size:24px;font-weight:900;margin:7px 0 6px">Connect With Alkora Chemicals</h2>'+
 '<p style="color:var(--muted);font-size:13.5px;margin:0 0 18px">For product information, technical specifications, quotations and business opportunities.</p>'+
 detailsFields("contact")+
 '<button class="btn btn-orange" style="width:100%;margin-top:18px;min-height:52px;border-radius:12px" type="submit">'+icon("mail")+"Send Your Enquiry</button></form>"+
 '<div><div class="media-vid rv" style="height:300px;margin-bottom:16px"><img loading="lazy" src="assets/contact-pipette.jpg" alt="Alkora Chemicals technical team laboratory">'+
 '<video muted loop playsinline preload="metadata" poster="assets/contact-pipette.jpg" data-ambient><source src="assets/rnd-pipette.mp4" type="video/mp4"></video></div>'+
 '<div class="panel rv"><h3 style="font-size:17px;font-weight:900;margin-bottom:8px">Request a Callback</h3>'+
 '<p style="color:var(--muted);font-size:13.5px">Pick a time slot and our technical team will call you back about grades, trials or quotations.</p>'+
 '<button class="btn btn-olive" onclick="openCallback()">'+icon("headset")+"Schedule Callback</button></div></div>"+
  "</div>"+contactMapHtml()+"</div></section>";
}
export function directionsUrl(){
 if(typeof window!=="undefined"&&window.MapHelpers&&window.MapHelpers.mapsDirectionsUrl)return window.MapHelpers.mapsDirectionsUrl(MAP_PLACE);
 return "https://www.google.com/maps/dir/?api=1&destination="+encodeURIComponent("Alkora Chemicals, "+ADDRESS);
}
export function contactMapHtml(){
 return '<section class="map-section" id="visit-us"><div class="map-card rv">'+
 '<div class="map-frame"><div class="alkora-map" id="alkora-map" role="application" aria-label="Interactive map showing Alkora Chemicals, Shop 2B, Ground Floor, 94 Dinath Building, Cadell Road, Mahim, Mumbai 400016"></div>'+
 '<div class="map-fallback" id="alkora-map-fallback"><img loading="lazy" width="900" height="520" src="assets/alkora-map-mahim.png" alt="Map of Cadell Road, Mahim, Mumbai showing the location of Alkora Chemicals near Lady Jamshedji Road">'+
 '<a href="https://www.facebook.com/maps/attribution_terms" target="_blank" rel="noopener">© OpenStreetMap contributors, Map Data Legal Notices</a></div></div>'+
 '<div class="map-info" id="alkora-map-info"><span class="eyebrow">Visit Us · Mahim, Mumbai</span><h3>Alkora Chemicals</h3>'+
 '<div class="map-row">'+icon("pin")+"<span>"+ADDRESS+"</span></div>"+
 '<div class="map-row">'+icon("phone")+'<span><a href="tel:+918975090043">'+PHONE+'</a><br><a href="tel:+918421722567">'+PHONE2+"</a></span></div>"+
 '<div class="map-row">'+icon("mail")+'<span><a href="mailto:'+EMAIL+'">'+EMAIL+"</a></span></div>"+
 '<div class="map-row">'+icon("clock")+"<span>Mon–Sat, 9:00 AM – 7:00 PM IST</span></div>"+
 "<p>Resin manufacturer &amp; supplier for Mumbai, Maharashtra and customers across India. Please call or email before visiting so our technical team can assist you.</p>"+
 '<div class="map-actions"><a class="btn btn-orange btn-sm" target="_blank" rel="noopener" href="'+directionsUrl()+'">'+icon("pin")+"Get Directions</a>"+
 '<a class="btn btn-outline btn-sm" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query='+encodeURIComponent("Alkora Chemicals, "+ADDRESS)+'">Open in Maps</a></div>'+
 "</div></div></section>";
}
export function scrollToMap(){var el=document.getElementById("visit-us");if(el)el.scrollIntoView({behavior:"smooth",block:"start"})}
var mapAssetsLoading=false;
export function initContactMap(){
 var el=document.getElementById("alkora-map");if(!el)return;
 function showFallback(){var f=document.getElementById("alkora-map-fallback");if(f)f.style.display="block"}
 function mount(){
  if(!window.MapHelpers||!window.HatchMaps){showFallback();return}
  var row=document.getElementById("alkora-map-info");
  try{
   MapHelpers.mountPlaceListMap(el,{places:[MAP_PLACE],rows:row?[row]:[],baseStyle:"light"},showFallback);
  }catch(e){showFallback()}
 }
 if(window.MapHelpers&&window.HatchMaps){mount();return}
 if(mapAssetsLoading)return;mapAssetsLoading=true;
 var css=document.createElement("link");css.rel="stylesheet";css.href=ASSET_BASE+"/assets/hatch-maps.css";document.head.appendChild(css);
 function load(src,next){var sc=document.createElement("script");sc.src=src;sc.onload=next;sc.onerror=showFallback;document.head.appendChild(sc)}
 load(ASSET_BASE+"/assets/hatch-maps.js",function(){load(ASSET_BASE+"/assets/map_helpers.js",mount)});
}
/* ================= policies & sitemap ================= */
export var POLICY_UPDATED="20 December 2026";
export function policyContactHtml(){
 return '<div class="policy-contact"><b>Contact Alkora Chemicals</b><p>'+ADDRESS+'<br>'+
 'Email support: <a href="mailto:'+EMAIL+'">'+EMAIL+'</a> · Phone: <a href="tel:+918975090043">'+PHONE+'</a> / <a href="tel:+918421722567">'+PHONE2+'</a><br>'+
 'Working hours: Monday to Saturday, 9:00 AM – 7:00 PM IST.</p></div>';
}
export var POLICIES={
terms:{label:"Terms & Conditions",eyebrow:"Legal · Alkora Chemicals, Mumbai",
 title:'Terms &amp; <span class="accent">Conditions</span>',
 sub:"Terms for enquiries, quotations, orders, payments and delivery of Alkyd, Epoxy and Polyester Resins and Amine Hardeners supplied by Alkora Chemicals, Mahim, Mumbai.",
 img:"assets/technical-docs.jpg",alt:"Alkora Chemicals terms and conditions for resin quotations and orders",
 intro:"These Terms & Conditions apply to this website and to enquiries, quotations and orders placed with Alkora Chemicals, Shop 2B, Ground Floor, 94 Dinath Building, Cadell Road, Mahim, Mumbai 400016, Maharashtra, India. By using this website, requesting a quotation or placing an order, you agree to these terms. Alkora Chemicals supplies industrial resins and hardeners to businesses and trade buyers; this website is an enquiry and quotation platform and does not sell products online at listed prices.",
 sections:[
 ["1. Business and products","<p>Alkora Chemicals manufactures and supplies Alkyd Resins, Epoxy Resins, Polyester Resins and Amine Hardeners for paints, coatings, epoxy flooring, FRP composites, marine and protective coating applications. Product descriptions, grades and specifications on this website are for general information. Final specifications for an order are those confirmed in writing in our quotation, order confirmation, Technical Data Sheet (TDS) and invoice.</p>"],
 ["2. Enquiries and quotations","<ul><li>Prices are not listed on this website. Quotations are prepared against your grade, quantity, packaging and delivery location.</li><li>A quotation is valid for the period stated on it; if no period is stated, it is valid for 15 days from its date.</li><li>Submitting an enquiry, adding grades to the enquiry cart or requesting a callback does not create a contract. A contract is formed only when we confirm your order in writing.</li><li>Please provide accurate contact, billing, delivery and tax details so we can process your enquiry and order.</li></ul>"],
 ["3. Orders, pricing and taxes","<ul><li>Order acceptance is subject to product availability, credit approval (where applicable) and confirmation of price, packaging, taxes and delivery schedule.</li><li>Prices in a quotation state whether they include or exclude GST and other applicable taxes, packing, freight and insurance. Applicable taxes will be charged as per Indian law at the time of invoicing.</li><li>If an obvious pricing or specification error occurs in a quotation, we may correct it before accepting the order and will inform you promptly.</li></ul>"],
 ["4. Payments","<ul><li>Payment terms — advance payment, payment against a payment link, bank transfer, or credit terms where agreed — will be stated in the quotation or order confirmation.</li><li>Where an online payment link is shared by Alkora Chemicals, please pay only through that link or to the bank account named on our invoice. We will never ask for your card PIN, CVV, net-banking password or OTP by phone, email or WhatsApp.</li><li>Orders may be held until advance or due payment is received and cleared.</li><li>If a payment fails or is debited without confirmation, contact <a href=\"mailto:info@alkorachemicals.com\">info@alkorachemicals.com</a> with the transaction reference; failed-payment reversals are handled by your bank/payment provider and, where a refund is due from us, under our Refund &amp; Cancellation Policy.</li></ul>"],
 ["5. Delivery and shipping","<ul><li>Delivery timelines, dispatch point, freight terms and risk transfer will be stated in the order confirmation. Indicative lead times are estimates and may change due to production, transport or events beyond our control; we will inform you of material delays.</li><li>Please ensure the delivery address, contact person and unloading arrangements are correct and available. Additional charges caused by incorrect details, re-delivery or detention may be payable by the buyer.</li><li>Risk in the goods passes on delivery (or on dispatch where freight is arranged by the buyer). Ownership passes when payment for the goods is received in full.</li></ul>"],
 ["6. Inspection, quality and claims","<p>Please inspect goods on delivery and report visible damage, shortage or wrong supply within 7 days of receipt, with photographs and the invoice/delivery details, to <a href=\"mailto:info@alkorachemicals.com\">info@alkorachemicals.com</a>. Quality claims must be raised promptly and before the material is consumed, mixed or processed, so we can test retained samples. Our liability for defective goods is limited, at our option, to replacement, re-supply or refund of the affected goods as described in the Refund &amp; Cancellation Policy.</p>"],
 ["7. Safe use and compliance","<p>Industrial resins and hardeners must be stored, handled and used in accordance with the applicable TDS and Safety Data Sheet (SDS), label instructions and applicable laws. The buyer is responsible for confirming suitability for its application, conducting trials, and complying with workplace, environmental, transport and end-use regulations.</p>"],
 ["8. Website use and intellectual property","<p>Website content, including text, images, grade names and the Alkora Chemicals name and logo, belongs to Alkora Chemicals or its licensors and may not be copied or used commercially without written permission. You must not misuse this website, submit false enquiries, or attempt to disrupt its operation.</p>"],
 ["9. Limitation of liability","<p>To the maximum extent permitted by law, Alkora Chemicals is not liable for indirect or consequential losses, loss of profit or production losses arising from use of this website or delayed supply. Nothing in these terms limits liability that cannot be limited under applicable law.</p>"],
 ["10. Governing law and contact","<p>These terms are governed by the laws of India. Courts in Mumbai, Maharashtra will have jurisdiction over disputes arising from this website, quotations and orders, subject to applicable law. For questions about these terms, email <a href=\"mailto:info@alkorachemicals.com\">info@alkorachemicals.com</a> or write to Alkora Chemicals, Shop 2B, Ground Floor, 94 Dinath Building, Cadell Road, Mahim, Mumbai 400016.</p>"]]},
privacy:{label:"Privacy Policy",eyebrow:"Legal · Alkora Chemicals, Mumbai",
 title:'Privacy <span class="accent">Policy</span>',
 sub:"How Alkora Chemicals, Mahim, Mumbai collects, uses and protects information you share through enquiries, quotations, calls, email and WhatsApp.",
 img:"assets/hero-contact.jpg",alt:"Alkora Chemicals privacy policy — contact and enquiry information",
 intro:"This Privacy Policy explains how Alkora Chemicals, Shop 2B, Ground Floor, 94 Dinath Building, Cadell Road, Mahim, Mumbai 400016, Maharashtra, India collects, uses, shares and protects personal information when you visit this website, submit an enquiry or quotation request, call, email or message us, or place an order. Our support email is info@alkorachemicals.com.",
 sections:[
 ["1. Information we collect","<ul><li><b>Enquiry and order details:</b> name, company name, email address, phone/WhatsApp number, city and delivery location, product grades, quantities, packaging and application details you share.</li><li><b>Billing and delivery details:</b> billing/delivery address and tax details needed to prepare quotations, invoices and dispatch documents.</li><li><b>Communications:</b> messages, emails, call details and callback preferences.</li><li><b>Website information:</b> basic technical information such as browser/device type and pages visited, and information stored in your browser to remember your enquiry cart and shortlist on this device.</li><li><b>Payment information:</b> where a payment link is used, payment is processed by the payment provider/bank. We receive payment status and transaction references; we do not collect or store your full card number, CVV, PIN or net-banking password.</li></ul>"],
 ["2. How we use information","<ul><li>To respond to enquiries, prepare quotations and confirm orders.</li><li>To provide TDS, SDS, catalogue, samples, technical support and callbacks.</li><li>To arrange payment, invoicing, dispatch, delivery and after-sales support.</li><li>To maintain business, tax and accounting records and comply with law.</li><li>To improve our products, website and customer service, and to send product or company updates where permitted; you may opt out of marketing messages at any time.</li></ul>"],
 ["3. Sharing of information","<p>We do not sell personal information. We share information only as needed with service providers who help us operate — for example email/communication tools, transporters and logistics partners, payment providers and banks, and professional advisers — and where required by law, regulation or a lawful request from an authority. WhatsApp and email messages are also subject to those providers' own privacy terms.</p>"],
 ["4. Cookies and browser storage","<p>This website may use cookies or browser storage to remember your enquiry cart, shortlist and preferences and to understand website usage. You can clear or block these in your browser settings; some features, such as the enquiry cart, may then not work as intended.</p>"],
 ["5. Data security and retention","<p>We use reasonable administrative and technical measures to protect information against unauthorised access, loss or misuse. No internet transmission is completely secure, so please do not send passwords, OTPs or full payment-card details by email or WhatsApp. We retain enquiry, order and invoice records for as long as needed for business, tax and legal purposes.</p>"],
 ["6. Your choices and rights","<p>You may request access to, correction of, or deletion of your personal information held by us, and may opt out of marketing communications, by emailing <a href=\"mailto:info@alkorachemicals.com\">info@alkorachemicals.com</a>. We may need to verify your identity and may retain records where required by law or for legitimate business purposes.</p>"],
 ["7. Children","<p>This website and our industrial products are intended for businesses and adults. We do not knowingly collect personal information from children.</p>"],
 ["8. Changes and grievance contact","<p>We may update this policy from time to time; the updated version will be posted on this page with a revised date. For privacy questions or grievances, contact Alkora Chemicals, Shop 2B, Ground Floor, 94 Dinath Building, Cadell Road, Mahim, Mumbai 400016, or email <a href=\"mailto:info@alkorachemicals.com\">info@alkorachemicals.com</a> or call +91 89750 90043.</p>"]]},
refund:{label:"Refund & Cancellation Policy",eyebrow:"Legal · Alkora Chemicals, Mumbai",
 title:'Refund &amp; <span class="accent">Cancellation Policy</span>',
 sub:"Cancellation, returns and refunds for quotation-based resin orders, advance payments and payment-link transactions with Alkora Chemicals, Mumbai.",
 img:"assets/hero-quality.jpg",alt:"Alkora Chemicals refund and cancellation policy for resin orders",
 intro:"Alkora Chemicals, Shop 2B, Ground Floor, 94 Dinath Building, Cadell Road, Mahim, Mumbai 400016 supplies industrial resins and hardeners against enquiries and quotations. Products are not sold online at listed prices on this website. This policy explains how order cancellations, returns and refunds are handled where an advance payment, payment link or other payment has been made. For any refund or cancellation request, email info@alkorachemicals.com with your quotation/invoice number and payment reference.",
 sections:[
 ["1. Order cancellation before dispatch","<ul><li>You may request cancellation of a confirmed order before dispatch by emailing <a href=\"mailto:info@alkorachemicals.com\">info@alkorachemicals.com</a> or calling +91 89750 90043.</li><li>If the order has not been packed, customised or dispatched, we will cancel it and refund any advance paid, less any bank/payment charges already incurred and any agreed costs.</li><li>Custom-made, specially packed or made-to-order material may not be cancellable once production or packing has started; any cancellation in such cases, and applicable charges, will be confirmed in writing.</li></ul>"],
 ["2. Cancellation after dispatch","<p>Once goods have been dispatched, an order generally cannot be cancelled. If delivery is refused without a valid reason (such as wrong or damaged supply), return freight, handling and any loss in value may be deducted from any refund.</p>"],
 ["3. Damaged, wrong or short supply","<ul><li>Please inspect goods on delivery and report visible damage, leakage, shortage or wrong supply within 7 days of receipt to <a href=\"mailto:info@alkorachemicals.com\">info@alkorachemicals.com</a>, with photographs, invoice number and delivery details.</li><li>Keep the affected material and packaging available for inspection and do not use, mix or process disputed material until we advise.</li><li>Where our error or transit damage covered by us is confirmed, we will, at our option, replace/re-supply the affected goods, issue a credit note, or refund the amount paid for the affected goods including applicable delivery charges for those goods.</li></ul>"],
 ["4. Quality claims","<p>If you believe material does not meet the agreed specification, notify us promptly and before consumption, with batch details and test information. We may test retained samples and, where a defect is confirmed, replace the affected goods or refund/credit the amount paid for them. Claims arising from incorrect storage, handling, mixing ratios, application method or use outside the TDS/SDS guidance are not eligible for refund.</p>"],
 ["5. Returns","<p>Industrial chemical products can be returned only with our prior written approval, in original unopened packaging, in saleable condition and with batch labels intact, and in compliance with transport and safety requirements. Approved returns must be sent to the address we confirm in writing. Unless the return is due to our error or confirmed defect/damage, return freight and handling are payable by the buyer and may be deducted from the refund.</p>"],
 ["6. Refund method and timeline","<ul><li>Approved refunds are made to the original payment method/account wherever possible — for payment-link/card/UPI/net-banking payments, back to the source account; for bank transfers, to the payer's bank account after verification.</li><li>We will process an approved refund within 7 business days of approval and receipt of any required details/documents. After processing, banks/payment providers may take a further 5–10 business days to credit the amount, depending on the payment method.</li><li>Failed or duplicate payments: if an amount is debited but the payment is not confirmed, it is normally auto-reversed by your bank/payment provider. If a duplicate payment is received by us, email <a href=\"mailto:info@alkorachemicals.com\">info@alkorachemicals.com</a> with both transaction references and we will refund the duplicate after verification.</li><li>Refunds are made in Indian Rupees (INR) for the amount actually received by us, less any deductions described in this policy.</li></ul>"],
 ["7. How to request a cancellation or refund","<p>Email <a href=\"mailto:info@alkorachemicals.com\">info@alkorachemicals.com</a> or call +91 89750 90043 / +91 84217 22567 with: your name and company, quotation/invoice/order number, payment date and transaction reference, reason for cancellation/refund, and photographs where goods are damaged or wrong. Our address is Alkora Chemicals, Shop 2B, Ground Floor, 94 Dinath Building, Cadell Road, Mahim, Mumbai 400016, Maharashtra, India. Please contact us first so we can resolve the issue quickly before raising a chargeback or payment dispute.</p>"]]},
pricing:{label:"Pricing",eyebrow:"Pricing · Alkora Chemicals, Mumbai",
 title:'<span class="accent">Pricing</span>',
 sub:"How resin and hardener prices are quoted by Alkora Chemicals, Mahim, Mumbai — quotation-based B2B supply with no online listed prices.",
 img:"assets/hero-quote.jpg",alt:"Alkora Chemicals pricing and quotation process for industrial resins",
 intro:"Alkora Chemicals supplies industrial resins and hardeners on a quotation basis. Prices are not listed online because the final price depends on the grade, quantity, packaging, delivery location and prevailing raw-material costs.",
 sections:[
 ["1. How to get a price","<p>Send an enquiry with the product/grade, quantity required, packaging preference and delivery location, or contact us at <a href=\"mailto:info@alkorachemicals.com\">info@alkorachemicals.com</a> / +91 89750 90043 / +91 84217 22567. We will share a written quotation stating the price, taxes, delivery terms and validity period.</p>"],
 ["2. What the quotation includes","<ul><li>Product grade, quantity and packaging.</li><li>Price and taxes as applicable under Indian law at the time of invoicing.</li><li>Delivery terms and any delivery charges.</li><li>Payment terms and quotation validity period.</li></ul>"],
 ["3. Amount payable","<p>The price in the accepted quotation/invoice is the amount payable; no additional amount is charged online beyond the invoiced total. Taxes are charged as applicable under Indian law at the time of invoicing.</p>"],
 ["4. Price changes and errors","<p>Quotations are valid for the period stated in them. If an obvious pricing or specification error occurs in a quotation, we may correct it before accepting the order.</p>"],
 ["5. Contact for pricing","<p>Alkora Chemicals, Shop 2B, Ground Floor, 94 Dinath Building, Cadell Road, Mahim, Mumbai 400016 · <a href=\"mailto:info@alkorachemicals.com\">info@alkorachemicals.com</a> · +91 89750 90043 / +91 84217 22567.</p>"]]},
shipping:{label:"Shipping & Delivery Policy",eyebrow:"Delivery · Alkora Chemicals, Mumbai",
 title:'Shipping &amp; <span class="accent">Delivery Policy</span>',
 sub:"Dispatch and delivery terms for industrial resin and hardener orders supplied by Alkora Chemicals across India from Mahim, Mumbai.",
 img:"assets/hero-products.jpg",alt:"Alkora Chemicals shipping and delivery of resin drums across India",
 intro:"Alkora Chemicals delivers industrial resin and hardener orders across India from Mahim, Mumbai. Delivery is arranged after order confirmation against a written quotation/invoice; delivery charges, if any, are stated in the quotation before payment.",
 sections:[
 ["1. Dispatch timelines","<p>Dispatch timelines depend on grade availability, quantity and packaging, and are confirmed in writing at order acceptance. Transit time varies by destination.</p>"],
 ["2. Delivery charges","<p>Delivery charges, if any, are stated in the quotation before payment. Any additional charges agreed after order confirmation will be confirmed in writing.</p>"],
 ["3. Inspection on delivery","<p>Customers should inspect goods on delivery and report visible damage or shortage within 48 hours, with photographs, to <a href=\"mailto:info@alkorachemicals.com\">info@alkorachemicals.com</a> so we can assist with the transporter/claim. Please also see our Refund &amp; Cancellation Policy for damaged, wrong or short supply.</p>"],
 ["4. Risk and title","<p>Risk and title transfer as stated in the invoice/terms.</p>"],
 ["5. Delivery questions","<p>For delivery questions, contact <a href=\"mailto:info@alkorachemicals.com\">info@alkorachemicals.com</a> or +91 89750 90043. Alkora Chemicals, Shop 2B, Ground Floor, 94 Dinath Building, Cadell Road, Mahim, Mumbai 400016.</p>"]]},
disclaimer:{label:"Disclaimer",eyebrow:"Legal · Alkora Chemicals, Mumbai",
 title:'<span class="accent">Disclaimer</span>',
 sub:"Important information about product specifications, technical data, website content and safe use of Alkora Chemicals resins and hardeners.",
 img:"assets/hero-lab.jpg",alt:"Alkora Chemicals disclaimer — resin specifications and technical information",
 intro:"This Disclaimer applies to this website and to product and technical information provided by Alkora Chemicals, Shop 2B, Ground Floor, 94 Dinath Building, Cadell Road, Mahim, Mumbai 400016, Maharashtra, India. For current specifications, TDS or SDS, email info@alkorachemicals.com.",
 sections:[
 ["1. General information only","<p>Website content — including product descriptions, applications, specifications, packaging, images and articles — is provided for general information for business and trade users. It does not constitute a binding offer, warranty or professional advice for a specific application. Prices are not listed on this website; commercial terms are confirmed only in a written quotation or order confirmation.</p>"],
 ["2. Specifications and suitability","<p>Typical properties and specification ranges are indicative and based on laboratory testing of representative samples. Actual batch values may vary within the agreed specification. Because formulations, substrates, application methods and conditions vary, users must conduct their own trials and confirm suitability of a grade for their intended use before production or commercial application.</p>"],
 ["3. TDS, SDS and safe use","<p>Always follow the current Technical Data Sheet (TDS), Safety Data Sheet (SDS), product label and applicable laws for storage, handling, mixing, application, personal protective equipment, transport and disposal. Request the latest TDS/SDS for your grade from <a href=\"mailto:info@alkorachemicals.com\">info@alkorachemicals.com</a> before use. Alkora Chemicals is not responsible for misuse, incorrect storage or application contrary to technical and safety guidance.</p>"],
 ["4. Images and availability","<p>Images on this website are illustrative of resin types, applications and industries and may not depict the exact product, packaging or facility. Product availability, grades and packaging may change without notice and are subject to confirmation at quotation/order stage.</p>"],
 ["5. External links","<p>This website may link to external websites or services such as maps, WhatsApp or payment providers for convenience. Alkora Chemicals does not control and is not responsible for the content, availability or privacy practices of external sites.</p>"],
 ["6. Limitation of liability","<p>To the maximum extent permitted by law, Alkora Chemicals will not be liable for loss or damage arising from reliance on website information without independent verification and trials, or from use of products outside agreed specifications and guidance. This does not limit liability that cannot be limited under applicable law, and does not affect rights under a written order contract.</p>"],
 ["7. Updates and contact","<p>We may update website content and this Disclaimer at any time without prior notice; please check this page for the current version. Questions: Alkora Chemicals, Shop 2B, Ground Floor, 94 Dinath Building, Cadell Road, Mahim, Mumbai 400016 · <a href=\"mailto:info@alkorachemicals.com\">info@alkorachemicals.com</a> · +91 89750 90043.</p>"]]}
};
export function policyPage(key){
 var pol=POLICIES[key];
 var toc=pol.sections.map(function(sec,i){return '<a href="#/'+key+'" onclick="scrollPolicySection('+i+');return false">'+esc(sec[0])+"</a>"}).join("");
 var body=pol.sections.map(function(sec,i){return '<h2 id="policy-sec-'+i+'">'+esc(sec[0])+"</h2>"+sec[1]}).join("");
 var others=Object.keys(POLICIES).filter(function(k){return k!==key}).map(function(k){
  return '<a class="btn btn-outline btn-sm" href="#/'+k+'">'+POLICIES[k].label+"</a>"}).join("");
 return hero({eyebrow:pol.eyebrow,title:pol.title,sub:pol.sub,img:pol.img,
  alt:pol.alt,cta:'<a class="btn btn-orange" href="mailto:'+EMAIL+'">'+icon("mail")+"Email Support</a>"+
  '<a class="btn btn-ghost" href="#/contact">Contact &amp; Directions</a>'})+
 '<section><div class="wrap">'+crumbs([["Home","home"],[pol.label]])+
 '<div class="policy-layout"><aside class="policy-toc rv"><h3>'+pol.label+'</h3>'+toc+
 '<a href="#/sitemap">Sitemap</a></aside>'+
 '<article class="policy-doc rv"><span class="updated">Last updated: '+POLICY_UPDATED+'</span>'+
 "<p>"+pol.intro+"</p>"+body+policyContactHtml()+
 '<div class="policy-links">'+others+'<a class="btn btn-olive btn-sm" href="#/quote">Request a Quote</a></div>'+
 "</article></div></div></section>";
}
export function scrollPolicySection(i){var el=document.getElementById("policy-sec-"+i);if(el)el.scrollIntoView({behavior:"smooth",block:"start"})}
export function pageSitemap(){
 var main=NAV.concat([["Request a Quote","quote"],["Enquiry Cart","enquiry"],["Sitemap","sitemap"]]);
 var mainHtml=main.map(function(l){return '<li><a href="#/'+l[1]+'">'+l[0]+"<span>Page</span></a></li>"}).join("");
 var catHtml=Object.keys(CATS).length?Object.keys(CATS).map(function(k){
  return '<li><a href="#/products" onclick="setCat(\''+esc(k)+'\')">'+esc(CATS[k].name)+"<span>"+GRADES.filter(function(g){return g.cat===k}).length+" grades</span></a></li>"}).join("")
  :"<li><span>No product categories listed yet</span></li>";
 var gradeHtml=GRADES.length?GRADES.map(function(g){
  return '<li><a href="#/product/'+esc(g.id)+'">'+esc(g.code)+" "+esc(g.name)+"<span>"+esc(catOf(g).short)+"</span></a></li>"}).join("")
  :"<li><span>No grades listed yet</span></li>";
 var polHtml=Object.keys(POLICIES).map(function(k){
  return '<li><a href="#/'+k+'">'+POLICIES[k].label+"<span>Policy</span></a></li>"}).join("")+
  '<li><a href="#/contact">Contact &amp; Directions<span>Mahim, Mumbai</span></a></li>'+
  '<li><a href="mailto:'+EMAIL+'">Email Support<span>'+EMAIL+"</span></a></li>";
 return hero({eyebrow:"Sitemap · Alkora Chemicals",title:'Website <span class="accent">Sitemap</span>',
  sub:"Every page on the Alkora Chemicals website — products, "+GRADES.length+" resin grades, policies and contact details for our Mahim, Mumbai office.",
  img:"assets/hero-products.jpg",alt:"Alkora Chemicals website sitemap — resin products, grades and policies",
  cta:'<a class="btn btn-orange" href="#/products">Explore Products '+icon("arrow")+'</a><a class="btn btn-ghost" href="#/contact">Contact Us</a>'})+
 '<section><div class="wrap">'+crumbs([["Home","home"],["Sitemap"]])+
 '<div class="sitemap-grid">'+
 '<div class="sitemap-card rv"><h3>Main Pages</h3><ul>'+mainHtml+"</ul></div>"+
 '<div class="sitemap-card rv"><h3>Product Categories</h3><ul>'+catHtml+"</ul></div>"+
 '<div class="sitemap-card rv"><h3>Policies &amp; Support</h3><ul>'+polHtml+"</ul></div>"+
 '<div class="sitemap-card rv" style="grid-column:1/-1"><h3>All '+GRADES.length+' Resin Grades</h3><ul>'+gradeHtml+"</ul></div>"+
 "</div></div></section>";
}
export function copyRef(){
 var done=function(){toast("Reference "+lastRef+" copied")};
 if(navigator.clipboard&&navigator.clipboard.writeText)
  navigator.clipboard.writeText(lastRef).then(done,function(){toast("Reference: "+lastRef)});
 else toast("Reference: "+lastRef);
}
export function thanksCheckSvg(){
 return '<svg class="thanks-check" viewBox="0 0 100 100" role="img" aria-label="Enquiry received successfully">'+
 '<circle cx="50" cy="50" r="45"/><path d="M32 51.5 45 64 69 38"/></svg>';
}
export function popularGradesHtml(title,note){
 var list=fillGrades(["ep-450","ak-240","pe-340","ah-75"],4);
 if(!list.length)return "";
 return '<section><div class="wrap">'+secHead("Explore Products",title,note)+
 '<div class="grid4">'+list.map(function(g,i){return gradeCard(g,i)}).join("")+"</div></div></section>";
}
export function pageThanks(){
 var head,actions;
 if(lastRef){
  head=thanksCheckSvg()+
   '<span class="eyebrow">Enquiry Received'+(lastSource?" · "+esc(lastSource):"")+"</span>"+
   "<h1>Thank You — Your Enquiry Is With Us</h1>"+
   '<p class="lede">Our team will review your requirements and contact you with product information and a suitable commercial quotation, typically within one business day.</p>'+
   '<div class="ref-row"><span class="ref-box">Reference: '+esc(lastRef)+"</span>"+
   '<button class="btn btn-outline btn-sm ref-copy" onclick="copyRef()">Copy Reference</button></div>'+
   (lastSummary.length?'<dl class="thanks-summary">'+lastSummary.map(function(r){
     return "<div><dt>"+esc(r[0])+"</dt><dd>"+esc(r[1])+"</dd></div>"}).join("")+"</dl>":"")+
   '<div class="thanks-steps">'+
   [["We Review Your Requirement","Grade, quantity, packaging and delivery location are checked by our team."],
    ["Technical Confirmation","Suitability for your application is confirmed, with TDS/SDS if you need them."],
    ["You Receive Your Quotation","Commercial details with packaging and lead time, typically within one business day."]]
   .map(function(st,i){return '<div class="thanks-step"><span class="n">'+(i+1)+"</span><b>"+st[0]+"</b><span>"+st[1]+"</span></div>"}).join("")+"</div>";
  actions='<a class="btn btn-wa" target="_blank" rel="noopener" href="'+waLink(lastEnquiryText||("Hello Alkora Chemicals, my enquiry reference is "+lastRef+". Please share my quotation."))+'">'+icon("wa")+"Confirm on WhatsApp</a>"+
   '<a class="btn btn-outline" href="tel:+918975090043">'+icon("phone")+"Call "+PHONE+"</a>"+
   '<a class="btn btn-outline" href="mailto:'+EMAIL+"?subject="+encodeURIComponent("Enquiry "+lastRef+" — Alkora Chemicals")+"&body="+encodeURIComponent(lastEnquiryText||"")+'">'+icon("mail")+"Email Us</a>"+
   '<a class="btn btn-orange" href="#/products">Explore Products '+icon("arrow")+"</a>";
 }else{
  head='<div class="thanks-badge">'+icon("flask")+"</div>"+
   '<span class="eyebrow">Thank You</span>'+
   "<h1>Thank You for Visiting Alkora Chemicals</h1>"+
   '<p class="lede">There is no recent enquiry in this session — if you have just submitted one, check WhatsApp or your email for the reference we shared. Ready to start? Tell us your resin requirement and we will respond, typically within one business day.</p>';
  actions='<button class="btn btn-orange" onclick="openQuote()">'+icon("doc")+"Request a Quote</button>"+
   '<a class="btn btn-wa" target="_blank" rel="noopener" href="'+waLink("Hello Alkora Chemicals, I would like product information and a quotation.")+'">'+icon("wa")+"WhatsApp Us</a>"+
   '<a class="btn btn-outline" href="#/products">Explore Products '+icon("arrow")+"</a>";
 }
 return '<section><div class="wrap">'+crumbs([["Home","home"],["Thank You"]])+
 '<div class="thanks-card rv in">'+head+
 '<div class="hero-cta thanks-actions">'+actions+"</div>"+
 '<p class="thanks-sub">Or head back to the <a href="#/home">home page</a> · <a href="#/technical">Technical Resources (TDS / SDS)</a> · <a href="#/contact">Contact</a></p>'+
 "</div></div></section>"+
 popularGradesHtml("While You Wait, Explore Popular Grades","Alkyd, Epoxy, Polyester and Amine Hardener grades our customers enquire about most.")+
 ctaBanner("Need Documents While You Wait?","Request TDS, SDS or the product catalogue for the grades in your enquiry.");
}
/* ================= 404 page ================= */
export function nfSimilar(tried){
 var t=String(tried||"").toLowerCase();
 var catMap={ak:"alkyd",ep:"epoxy",pe:"polyester",ah:"amine"};
 var m=t.match(/(ak|ep|pe|ah)[-\s]?(\d*)/);
 if(m&&catMap[m[1]]&&CATS[catMap[m[1]]])
  return fillGrades(GRADES.filter(function(g){return g.cat===catMap[m[1]]}).map(function(g){return g.id}),4);
 var words=t.replace(/[^a-z ]/g," ").split(/\s+/).filter(function(w){return w.length>3});
 var hits=GRADES.filter(function(g){
  var hay=(g.code+" "+g.name+" "+catOf(g).name+" "+(g.apps||[]).join(" ")).toLowerCase();
  return words.some(function(w){return hay.indexOf(w)>=0})});
 return hits.length?fillGrades(hits.map(function(g){return g.id}),4):[];
}
export function nfSuggest(q){
 var input=document.getElementById("nf-q");
 if(input){input.value=q;input.focus()}
 nfSearch(q);
}
export function nfSearch(q){
 var box=document.getElementById("nf-results");if(!box)return;
 q=String(q||"").toLowerCase().trim();
 if(!q){box.innerHTML="";return}
 var hits=GRADES.filter(function(g){
  return (g.code+" "+g.name+" "+catOf(g).name+" "+(g.apps||[]).join(" ")).toLowerCase().indexOf(q)>=0}).slice(0,6);
 var pages=NAV.concat([["Request a Quote","quote"],["Enquiry Cart","enquiry"],["Technical Resources","technical"]])
  .filter(function(pg,i,a){return pg[0].toLowerCase().indexOf(q)>=0&&a.findIndex(function(x){return x[1]===pg[1]})===i}).slice(0,3);
 box.innerHTML=
  hits.map(function(g){return '<a class="nf-result" href="#/product/'+esc(g.id)+'"><img src="'+esc(gimg(g))+'" alt=""><span><b>'+esc(g.code)+" "+esc(g.name)+"</b><small>"+esc(catOf(g).name)+((g.apps&&g.apps.length)?" · "+esc(g.apps.join(" · ")):"")+'</small></span><span class="arr">→</span></a>'}).join("")+
  pages.map(function(pg){return '<a class="nf-result" href="#/'+pg[1]+'"><span><b>'+esc(pg[0])+'</b><small>Page</small></span><span class="arr">→</span></a>'}).join("")+
  (!hits.length&&!pages.length?'<p class="nf-none">No matches for “'+esc(q)+'” — try a grade code like EP-450, a resin family, or an application like epoxy flooring. Or request a quote and we will recommend a grade.</p>':"");
}
export function page404(tried){
 var similar=nfSimilar(tried);
 var gradeSection=similar.length?
  '<section><div class="wrap">'+secHead("Closest Matches","Grades You May Be Looking For","The page or grade you asked for is not in the current catalogue — these are the nearest matches.")+
  '<div class="grid4">'+similar.map(function(g,i){return gradeCard(g,i)}).join("")+"</div></div></section>"
  :popularGradesHtml("Popular Grades to Explore","Start with the Alkyd, Epoxy, Polyester and Amine Hardener grades our customers enquire about most.");
 return '<section><div class="wrap">'+crumbs([["Home","home"],["404 — Page Not Found"]])+
 '<div class="nf-hero rv in"><div class="nf-copy">'+
 '<span class="eyebrow orange">Alkora Chemicals · Error 404</span>'+
 '<div class="nf-code" aria-hidden="true">404</div>'+
 "<h1>This Page Has Cured and Moved On</h1>"+
 "<p>The page, product or grade you are looking for could not be found. Search the catalogue below, browse a resin family, or tell us your requirement and we will point you to the right grade.</p>"+
 (tried?'<span class="nf-tried" title="Requested address">You tried: '+esc(tried)+"</span>":"")+
 '<form class="nf-search" role="search" onsubmit="event.preventDefault();nfSearch(document.getElementById(\'nf-q\').value)">'+
 '<input id="nf-q" type="search" placeholder="Search grades, resins, applications…" aria-label="Search Alkora grades and pages" autocomplete="off" oninput="nfSearch(this.value)">'+
 '<button class="btn btn-orange" type="submit">'+icon("search")+"Search</button></form>"+
 '<div class="nf-chips" aria-label="Popular searches">'+
 ["EP-450","Epoxy Flooring","Alkyd Resins","FRP","Powder Coatings","Amine Hardeners"].map(function(q){
  return '<button type="button" class="nf-chip" onclick="nfSuggest(\''+q+'\')">'+q+"</button>"}).join("")+"</div>"+
 '<div class="nf-results" id="nf-results" aria-live="polite"></div>'+
 '<div class="hero-cta nf-cta"><button class="btn btn-orange" onclick="openQuote()">'+icon("doc")+"Request a Quote</button>"+
 '<a class="btn btn-ghost" href="#/home">'+icon("home")+"Back to Home</a>"+
 '<a class="btn btn-ghost" href="#/products">Browse Products '+icon("arrow")+"</a></div>"+
 '</div><div class="nf-media"><img src="assets/hero-pour.jpg" alt="Amber resin pouring at Alkora Chemicals">'+
 '<video muted loop playsinline preload="metadata" poster="assets/hero-pour.jpg" data-ambient><source src="assets/hero-pour.mp4" type="video/mp4"></video>'+
 '<span class="tag">ALKYD · EPOXY · POLYESTER · AMINE HARDENERS</span></div></div>'+
 "</div></section>"+
 gradeSection+
 '<section><div class="wrap">'+secHead("Resin Families","Browse by Product Category","")+
 catCards()+"</div></section>"+
 '<section><div class="wrap"><div class="nf-links">'+
 '<div class="nf-link-panel rv"><h3>Industries We Serve</h3><p>Resin solutions matched to your sector — pick one to see suitable grades.</p><div class="nf-link-chips">'+
 INDUSTRIES.map(function(x){return '<button onclick="'+jsAttr("goIndustry",x[0])+'">'+esc(x[0])+"</button>"}).join("")+
 '</div></div>'+
 '<div class="nf-link-panel rv"><h3>Applications</h3><p>From epoxy flooring to marine protective coatings — find grades by use.</p><div class="nf-link-chips">'+
 APPLICATIONS.map(function(x){return '<button onclick="'+jsAttr("goApplication",x[0])+'">'+esc(x[0])+"</button>"}).join("")+
 "</div></div></div></div></section>"+
 ctaBanner("Still Not Finding Your Grade?","Tell us your application, quantity and delivery location — our technical team will recommend the right Alkora grade.");
}
/* ================= validation + quote popup ================= */

export function cartLines(){
 return ENQUIRY.map(function(x){var g=grade(x.id);if(!g)return "";
  return "- "+g.code+" "+g.name+" | "+(x.qty||"?")+" "+x.unit+" | "+x.pack+" | "+(x.location||"delivery location TBC")+(x.notes?" | "+x.notes:"")})
  .filter(Boolean);
}
export function cartSummaryHtml(id,compact){
 if(!ENQUIRY.length)return "";
 if(compact){
  var codes=ENQUIRY.map(function(x){var g=grade(x.id);return g?g.code:""}).filter(Boolean);
  var shown=codes.slice(0,3).join(", ")+(codes.length>3?" +"+(codes.length-3)+" more":"");
  return '<div class="quote-cart-line">'+icon("cart")+
   "<b>Enquiry Cart ("+ENQUIRY.length+")</b><span>"+esc(shown)+"</span>"+
   '<label><input type="checkbox" id="'+id+'" name="includeCart" checked> Include</label></div>';
 }
 return '<div class="quote-cart"><b>Enquiry Cart ('+ENQUIRY.length+(ENQUIRY.length===1?" grade":" grades")+')</b><ul>'+
  ENQUIRY.map(function(x){var g=grade(x.id);return g?"<li>"+esc(g.code+" "+g.name)+
   (x.qty?" — "+esc(x.qty)+" "+esc(x.unit):"")+" · "+esc(x.pack)+
   (x.location?" · "+esc(x.location):"")+"</li>":""}).join("")+"</ul>"+
  '<label><input type="checkbox" id="'+id+'" name="includeCart" checked> Include these cart grades in this quotation request</label></div>';
}
export function quoteProductOptions(selected){
 var html='<option value="">Not sure — recommend a grade</option>'+(catCount()?'<optgroup label="Product Category">'+
  Object.keys(CATS).map(function(k){var label=CATS[k].name;
   return '<option value="'+esc(label)+'"'+(selected===label?" selected":"")+">"+esc(label)+"</option>"}).join("")+"</optgroup>":"");
 html+=Object.keys(CATS).map(function(k){
  var inCat=GRADES.filter(function(g){return g.cat===k});
  if(!inCat.length)return "";
  return '<optgroup label="'+esc(CATS[k].name)+'">'+inCat.map(function(g){
   var label=g.code+" "+g.name;
   return '<option value="'+esc(label)+'"'+(selected===label?" selected":"")+">"+esc(label)+"</option>"}).join("")+"</optgroup>"}).join("");
 return html;
}
export function quotePackOptions(selectedGrade){
 var packs=["Recommend suitable packaging","200 kg drum","220 kg drum","IBC 1000 kg","IBC 1100 kg","25 kg bag","500 kg jumbo bag","Custom"];
 if(selectedGrade)packs=(selectedGrade.pack||[]).concat(packs).filter(function(v,i,a){return a.indexOf(v)===i});
 return packs.map(function(p){return '<option value="'+esc(p)+'">'+esc(p)+"</option>"}).join("");
}
export function updateQuotePack(select){
 var pack=document.getElementById("qp-pack");if(!pack)return;
 var g=null;GRADES.forEach(function(x){if(select.value===x.code+" "+x.name)g=x});
 var current=pack.value;pack.innerHTML=quotePackOptions(g);
 if([].some.call(pack.options,function(o){return o.value===current}))pack.value=current;
}
export function toggleQuoteMore(btn){
 var more=document.getElementById("qp-more");if(!more)return;
 var open=more.classList.toggle("open");
 btn.setAttribute("aria-expanded",open?"true":"false");
 btn.firstChild.textContent=open?"Fewer details ":"More details (delivery, message) ";
}

export let SEO={
 home:["Alkora Chemicals — Resin Manufacturer & Supplier in Mahim, Mumbai, India","Alkora Chemicals, Mahim, Mumbai supplies Alkyd, Epoxy and Polyester Resins with Amine Hardeners for paints, coatings, flooring, FRP and marine applications across India. info@alkorachemicals.com","assets/alkora/share/home.jpg"],
 about:["About Alkora Chemicals, Mumbai — Advanced Resin Chemistry","Vision, mission and values of Alkora Chemicals, Mahim, Mumbai — manufacturer and supplier of Alkyd, Epoxy and Polyester Resins and Amine Hardeners in India.","assets/alkora/share/about.jpg"],
 products:["Alkyd, Epoxy & Polyester Resins — __N__ Grades | Alkora Chemicals","Browse __N__ Alkora resin grades: Alkyd, Epoxy, Polyester and Amine Hardeners with specifications, applications and packaging. Request a quote.","assets/alkora/share/products.jpg"],
 industries:["Industries We Serve — Paints, Construction, Marine, FRP | Alkora Chemicals","Alkora resin solutions for paints and coatings, construction chemicals, automotive, powder coatings, marine, adhesives and FRP composites.","assets/alkora/share/industries.jpg"],
 applications:["Resin Applications — Flooring, Coatings, Lining, Waterproofing | Alkora Chemicals","Epoxy flooring, industrial metal coatings, decorative enamels, tank lining, automotive primers, waterproofing and marine coatings with Alkora resins.","assets/alkora/share/applications.jpg"],
 quality:["Quality & Manufacturing — ISO 9001, 14001, 45001 | Alkora Chemicals","Raw material inspection, process control, laboratory testing and safe packaging at Alkora Chemicals. ISO 9001, ISO 14001 and ISO 45001 systems.","assets/alkora/share/quality.jpg"],
 technical:["Technical Resources — TDS, SDS & Catalogue | Alkora Chemicals","Request Alkora Chemicals Technical Data Sheets, Safety Data Sheets, product catalogue, specifications and storage guidelines.","assets/alkora/share/technical.jpg"],
 contact:["Contact Alkora Chemicals, Mahim, Mumbai — +91 89750 90043","Contact Alkora Chemicals, Shop 2B, Ground Floor, 94 Dinath Building, Cadell Road, Mahim, Mumbai 400016 for resin quotations, TDS/SDS and technical support. Email info@alkorachemicals.com, call +91 89750 90043. Map and directions.","assets/alkora/share/contact.jpg"],
 enquiry:["Enquiry Cart — Request a Resin Quotation | Alkora Chemicals","Add Alkora resin grades with quantity, packaging and delivery location and submit one combined quotation request.","assets/alkora/share/enquiry.jpg"],
 quote:["Request a Quote — Alkyd, Epoxy & Polyester Resins | Alkora Chemicals","Tell Alkora Chemicals your resin requirements — grade, quantity and application — and receive product suitability and commercial details.","assets/alkora/share/quote.jpg"],
 thanks:["Thank You — Enquiry Received | Alkora Chemicals","Your Alkora Chemicals enquiry has been received. Our team will respond with product information and a quotation.","assets/alkora/share/thanks.jpg"],
 terms:["Terms & Conditions | Alkora Chemicals, Mumbai","Terms for enquiries, quotations, orders, payments and delivery of Alkyd, Epoxy and Polyester Resins and Amine Hardeners from Alkora Chemicals, Mahim, Mumbai. Support: info@alkorachemicals.com","assets/alkora/share/technical.jpg"],
 privacy:["Privacy Policy | Alkora Chemicals, Mumbai","How Alkora Chemicals, Mahim, Mumbai collects, uses and protects enquiry, quotation, order and contact information. Support: info@alkorachemicals.com","assets/alkora/share/contact.jpg"],
 refund:["Refund & Cancellation Policy | Alkora Chemicals, Mumbai","Cancellation, returns and refund timelines for quotation-based resin orders and advance/payment-link payments to Alkora Chemicals, Mumbai. Support: info@alkorachemicals.com","assets/alkora/share/quality.jpg"],
 pricing:["Pricing | Alkora Chemicals, Mumbai","Alkora Chemicals resin pricing is quotation-based: price depends on grade, quantity, packaging and delivery location. Request a written quotation. Support: info@alkorachemicals.com","assets/alkora/share/quote.jpg"],
 shipping:["Shipping & Delivery Policy | Alkora Chemicals, Mumbai","Shipping and delivery policy for Alkora Chemicals resin orders across India: dispatch timelines, delivery charges in quotation, and 48-hour damage reporting.","assets/alkora/share/products.jpg"],
 disclaimer:["Disclaimer | Alkora Chemicals, Mumbai","Disclaimer on resin specifications, TDS/SDS, suitability trials, website content and safe use — Alkora Chemicals, Mahim, Mumbai.","assets/alkora/share/technical.jpg"],
 sitemap:["Sitemap | Alkora Chemicals, Mumbai","Sitemap of Alkora Chemicals — main pages, Alkyd, Epoxy, Polyester and Amine Hardener categories, all __N__ resin grades, policies and contact details, Mahim, Mumbai.","assets/alkora/share/products.jpg"],
 "404":["404 — Page Not Found | Alkora Chemicals","The page or resin grade you are looking for could not be found. Search Alkora Chemicals Alkyd, Epoxy and Polyester Resins and Amine Hardeners, or request a quote.","assets/alkora/share/home.jpg"]};

export function seoFor(page){
 var m=SEO[page]||SEO.home;
 return m.map(function(x){return String(x).replace(/__N__/g,String(GRADES.length))});
}
export function setStateLists(e,s,r){ENQUIRY=e;SHORTLIST=s;RECENT=r}
export function setShopState(s){shopState=s}
export function setQuotePrefill(v){quotePrefill=v}
export function setLast(ref,text,summary,source){lastRef=ref;lastEnquiryText=text;lastSummary=summary;lastSource=source}

export function setCurrentPage(p){currentPage=p}
export function getLists(){return{ENQUIRY,SHORTLIST,RECENT}}
