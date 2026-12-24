// @ts-nocheck
/* Approved interaction runtime — ported from approved build, hash routing replaced with real routes */

import {PHONE,EMAIL,WA,CATS,GRADES,INDUSTRIES,APPLICATIONS,CERTS} from '../lib/data';

import * as T from '../lib/templates';
import {fixHtml,ROUTES,BASE} from '../lib/fix';

const {NAV,icon,esc,grade,gimg,waLink,save,renderChrome,heroSlider,gradeCard,catCards,indCards,fieldHtml,shopGridHtml,filteredGrades,pageEnquiry,pageThanks,page404,setStateLists,setShopState,setQuotePrefill,setLast,setCurrentPage,goApplication,goIndustry,toggleFaq,nfSearch,nfSuggest,copyRef,initContactMap,scrollToMap,scrollPolicySection,catOf,jsAttr}=T;

let ENQUIRY=[],SHORTLIST=[],RECENT=[],shopState={cat:'all',q:'',app:'all',sort:'featured'},quotePrefill='',lastRef='',lastEnquiryText='',lastSummary=[],lastSource='';

function syncLists(){setStateLists(ENQUIRY,SHORTLIST,RECENT);setShopState(shopState);setQuotePrefill(quotePrefill);setLast(lastRef,lastEnquiryText,lastSummary,lastSource)}

function load(k,d){try{var v=localStorage.getItem('alkora-'+k);return v?JSON.parse(v):d}catch(e){return d}}

function syncScrollLock(){
 var locked=!!document.querySelector(".mobile-nav.open,.overlay.open");
 document.body.classList.toggle("nav-lock",locked);
 if(window.__lenis){if(locked)window.__lenis.stop();else window.__lenis.start()}
}
function jumpToTop(){
 if(window.__lenis)window.__lenis.scrollTo(0,{immediate:true});
 window.scrollTo(0,0);
}
function scrollTopSmooth(){
 if(document.querySelector(".mobile-nav.open,.overlay.open"))return;
 /* Cancel any in-flight Lenis animation and resync its target, then let
    the browser's own smooth scroll do the trip — normal native feel, and
    Lenis follows via native scroll events instead of fighting it. */
 if(window.__lenis){window.__lenis.stop();window.__lenis.start()}
 var reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 window.scrollTo({top:0,behavior:reduce?"auto":"smooth"});
}
var navLastFocus=null;
function toggleNav(open,returnFocus){
 var nav=document.getElementById("mobile-nav"),wasOpen=nav.classList.contains("open");
 if(open&&!wasOpen)navLastFocus=document.activeElement;
 nav.classList.toggle("open",open);
 document.getElementById("nav-backdrop").classList.toggle("open",open);
 syncScrollLock();
 if(open)setTimeout(function(){var b=nav.querySelector(".x-btn");if(b)b.focus()},60);
 else if(returnFocus&&navLastFocus&&document.contains(navLastFocus))navLastFocus.focus();
}
var toastTimer=null;
function toast(msg,actionLabel,actionFn){
 var t=document.getElementById("toast");
 t.innerHTML="<span>"+esc(msg)+"</span>"+(actionLabel?'<button id="toast-action">'+esc(actionLabel)+"</button>":"");
 t.classList.add("show");
 if(actionLabel)document.getElementById("toast-action").onclick=function(){hideToast();actionFn&&actionFn()};
 clearTimeout(toastTimer);toastTimer=setTimeout(hideToast,4200);
}
function hideToast(){document.getElementById("toast").classList.remove("show")}
/* ================= shared components ================= */
/* Hero chip: plain string = static pill; [label, icon, href, onclick]
   = tappable pill linking to the matching category/application/page. */

var hsCleanup=null;
function initHeroSlider(){
 if(hsCleanup){hsCleanup();hsCleanup=null}
 var root=document.getElementById("hero-slider");
 if(!root)return;
 var slides=[].slice.call(root.querySelectorAll(".hs-slide"));
 var chipsets=[].slice.call(root.querySelectorAll(".hs-chipset"));
 var medias=[].slice.call(root.querySelectorAll(".hs-media"));
 var segs=[].slice.call(root.querySelectorAll(".hs-seg"));
 var count=root.querySelector("[data-hs-count]");
 var pauseBtn=root.querySelector("[data-hs-pause]");
 var stack=root.querySelector(".hs-stack");
 var chipsetsWrap=root.querySelector(".hs-chipsets");
 var reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 var mobileMq=window.matchMedia("(max-width: 820px)");
 var DUR=mobileMq.matches?3000:6000,idx=0,timer=null,startedAt=0,remaining=DUR;
 var hoverPause=false,focusPause=false,hiddenPause=document.hidden,offscreenPause=false,manualPause=reduce;
 function isPaused(){return manualPause||hoverPause||focusPause||hiddenPause||offscreenPause}
 function playVideo(i){
  medias.forEach(function(m,j){
   var v=m.querySelector("video");if(!v)return;
   if(j===i&&!reduce){
    v.muted=true;v.setAttribute("muted","");
    if(v.preload==="none"){v.preload="auto";v.load()}
    try{v.currentTime=0}catch(e){}
    var p=v.play();if(p&&p.catch)p.catch(function(){});
   }else v.pause();
  });
 }
 medias.forEach(function(m){
  var v=m.querySelector("video");if(!v)return;
  v.addEventListener("playing",function(){v.classList.add("playing")});
  v.addEventListener("pause",function(){v.classList.remove("playing")});
 });
 /* Mobile: size the copy stack / chip row to the active slide so the
    video card always sits the same distance below the CTAs — no dead
    space under shorter headlines. Desktop keeps the grid stack. */
 function syncHeights(){
  if(!mobileMq.matches){stack.style.height="";chipsetsWrap.style.height="";return}
  stack.style.height=slides[idx].offsetHeight+"px";
  chipsetsWrap.style.height=chipsets[idx].offsetHeight+"px";
 }
 function show(n){
  idx=(n+slides.length)%slides.length;
  slides.forEach(function(s,j){
   var on=j===idx;
   s.classList.toggle("active",on);
   if(on){s.removeAttribute("aria-hidden");s.removeAttribute("inert")}
   else{s.setAttribute("aria-hidden","true");s.setAttribute("inert","")}
  });
  medias.forEach(function(m,j){m.classList.toggle("active",j===idx)});
  chipsets.forEach(function(c,j){var on=j===idx;c.classList.toggle("active",on);c.setAttribute("aria-hidden",on?"false":"true");if(on)c.removeAttribute("inert");else c.setAttribute("inert","")});
  segs.forEach(function(sg,j){
   sg.classList.remove("current","done");
   if(j<idx)sg.classList.add("done");
   if(j===idx){void sg.offsetWidth;sg.classList.add("current");sg.setAttribute("aria-current","true")}
   else sg.removeAttribute("aria-current");
  });
  if(count)count.textContent="0"+(idx+1);
  syncHeights();
  playVideo(idx);
 }
 function clearTimer(){if(timer){clearTimeout(timer);timer=null}}
 function schedule(){
  clearTimer();
  root.classList.toggle("hs-paused",isPaused());
  if(isPaused()||reduce)return;
  startedAt=Date.now();
  timer=setTimeout(function(){remaining=DUR;show(idx+1);schedule()},remaining);
 }
 function pauseTimer(){
  if(timer){remaining=Math.max(0,remaining-(Date.now()-startedAt));clearTimer()}
  root.classList.add("hs-paused");
 }
 function refresh(){if(isPaused())pauseTimer();else schedule()}
 function go(n){remaining=DUR;show(n);schedule()}
 function onPrev(){go(idx-1)}
 function onNext(){go(idx+1)}
 function onSeg(e){go(parseInt(e.currentTarget.getAttribute("data-hs-go"),10)||0)}
 function onPauseBtn(){
  manualPause=!manualPause;
  pauseBtn.setAttribute("aria-pressed",manualPause?"true":"false");
  pauseBtn.setAttribute("aria-label",manualPause?"Play automatic slides":"Pause automatic slides");
  root.classList.toggle("hs-manual-pause",manualPause);
  if(manualPause)pauseTimer();else{remaining=DUR;show(idx);schedule()}
 }
 function onEnter(){hoverPause=true;refresh()}
 function onLeave(){hoverPause=false;refresh()}
 function onFocusIn(){focusPause=true;refresh()}
 function onFocusOut(e){if(!root.contains(e.relatedTarget)){focusPause=false;refresh()}}
 function onVis(){hiddenPause=document.hidden;refresh()}
 function onKey(e){
  if(e.key==="ArrowLeft"){e.preventDefault();onPrev()}
  else if(e.key==="ArrowRight"){e.preventDefault();onNext()}
  else if(e.key==="Home"){e.preventDefault();go(0)}
  else if(e.key==="End"){e.preventDefault();go(slides.length-1)}
 }
 var touchX=null,touchY=null,swiped=false;
 function onPointerDown(e){touchX=e.clientX;touchY=e.clientY;swiped=false}
 function onPointerUp(e){
  if(touchX===null)return;
  var dx=e.clientX-touchX,dy=e.clientY-touchY;touchX=null;
  if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.4){swiped=true;go(idx+(dx<0?1:-1))}
 }
 function onClickCapture(e){if(swiped){e.preventDefault();e.stopPropagation();swiped=false}}
 var prevBtn=root.querySelector("[data-hs-prev]"),nextBtn=root.querySelector("[data-hs-next]");
 prevBtn.addEventListener("click",onPrev);
 nextBtn.addEventListener("click",onNext);
 pauseBtn.addEventListener("click",onPauseBtn);
 segs.forEach(function(sg){sg.addEventListener("click",onSeg)});
 root.addEventListener("pointerenter",onEnter);
 root.addEventListener("pointerleave",onLeave);
 root.addEventListener("focusin",onFocusIn);
 root.addEventListener("focusout",onFocusOut);
 root.addEventListener("keydown",onKey);
 root.addEventListener("pointerdown",onPointerDown);
 root.addEventListener("pointerup",onPointerUp);
 root.addEventListener("click",onClickCapture,true);
 document.addEventListener("visibilitychange",onVis);
 function onMq(){DUR=mobileMq.matches?3000:6000;remaining=DUR;show(idx);schedule()}
 if(mobileMq.addEventListener)mobileMq.addEventListener("change",onMq);
 var resizeRaf=null;
 function onResize(){
  if(resizeRaf)return;
  resizeRaf=requestAnimationFrame(function(){
   resizeRaf=null;
   root.classList.add("hs-no-anim");
   syncHeights();
   void root.offsetHeight;
   root.classList.remove("hs-no-anim");
  });
 }
 window.addEventListener("resize",onResize);
 if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){syncHeights()});
 var io=null;
 if("IntersectionObserver" in window){
  io=new IntersectionObserver(function(en){
   en.forEach(function(x){offscreenPause=!x.isIntersecting;refresh()});
  },{threshold:.25});
  io.observe(root);
 }
 if(reduce){
  root.classList.add("hs-manual-pause","hs-paused");
  pauseBtn.setAttribute("aria-pressed","true");
  pauseBtn.setAttribute("aria-label","Play automatic slides");
 }
 show(0);schedule();
 hsCleanup=function(){
  clearTimer();
  if(resizeRaf)cancelAnimationFrame(resizeRaf);
  window.removeEventListener("resize",onResize);
  document.removeEventListener("visibilitychange",onVis);
  if(mobileMq.removeEventListener)mobileMq.removeEventListener("change",onMq);
  if(io)io.disconnect();
  medias.forEach(function(m){var v=m.querySelector("video");if(v)v.pause()});
 };
}

function go(page){location.href=ROUTES[page]||BASE+"/"}
function setCat(k){shopState.cat=k;syncLists();if(location.pathname.indexOf("/products")<0)location.href=ROUTES.products+"?cat="+encodeURIComponent(k)}
/* ================= enquiry / shortlist actions ================= */
function addToEnquiry(id,btn){
 var g=grade(id);if(!g)return;
 var found=null;ENQUIRY.forEach(function(e){if(e.id===id)found=e});
 if(found){toast(g.code+" is already in your enquiry cart");return}
 ENQUIRY.push({id:id,qty:"",unit:"kg",pack:(g.pack&&g.pack[0])||'Custom',location:"",notes:""});
 save("enquiry",ENQUIRY);renderChrome();
 if(btn){var origHtml=btn.innerHTML;btn.style.minWidth=btn.offsetWidth+"px";btn.classList.add("added");btn.innerHTML=icon("check")+"Added";
  setTimeout(function(){btn.classList.remove("added");btn.innerHTML=origHtml;btn.style.minWidth=""},1700)}
 var badge=document.getElementById("enq-badge");if(badge)badge.classList.add("pop");
 toast(g.code+" "+g.name+" added to enquiry cart","View Cart",function(){go("enquiry")});
}
function toggleShortlist(id,btn){
 var g=grade(id),i=SHORTLIST.indexOf(id);
 if(i>=0){SHORTLIST.splice(i,1);toast(g.code+" removed from shortlist")}
 else{SHORTLIST.push(id);toast(g.code+" saved to your enquiry shortlist","View",openShortlist);
  if(btn)btn.animate([{transform:"scale(1)"},{transform:"scale(1.35)"},{transform:"scale(1)"}],{duration:380,easing:"cubic-bezier(.2,1.6,.4,1)"})}
 save("shortlist",SHORTLIST);
 if(btn)btn.classList.toggle("on",SHORTLIST.indexOf(id)>=0);
 renderChrome();
}
function openGrade(id){location.href=BASE+"/products/grade/"+id+"/";return;/*orig*/
 RECENT=[id].concat(RECENT.filter(function(x){return x!==id})).slice(0,4);save("recent",RECENT);
 location.hash="#/product/"+id;
}
/* ================= pages ================= */

var shopRenderSeq=0;
function renderShopGrid(skeleton){
 var el=document.getElementById("shop-grid");if(!el)return;
 var seq=++shopRenderSeq;
 var count=document.getElementById("shop-count");
 var n=filteredGrades().length;
 if(count)count.innerHTML="Showing <b>"+n+"</b> of "+GRADES.length+" grades";
 if(skeleton){el.innerHTML='<div class="grid4">'+Array(8).fill('<div class="skel"></div>').join("")+"</div>";
  setTimeout(function(){if(seq!==shopRenderSeq||!document.body.contains(el))return;el.innerHTML=fixHtml(shopGridHtml());initReveal(false);initCardGlow()},420)}
 else{el.innerHTML=fixHtml(shopGridHtml());initReveal(false);initCardGlow()}
}
function setCatPill(btn,k){shopState.cat=k;syncLists();
 document.querySelectorAll(".cat-pill").forEach(function(b){var on=b===btn;b.classList.toggle("active",on);b.setAttribute("aria-pressed",on?"true":"false")});
 renderShopGrid(true)}
function shopSearch(v){shopState.q=String(v||"");syncLists();renderShopGrid(false)}
function shopApp(v){shopState.app=String(v||"all");syncLists();renderShopGrid(true)}
function shopSort(v){shopState.sort=String(v||"featured");syncLists();renderShopGrid(true)}
function clearShopFilters(){shopState.cat="all";shopState.q="";shopState.app="all";shopState.sort="featured";syncLists();
 document.querySelectorAll(".cat-pill").forEach(function(b,i){var on=i===0;b.classList.toggle("active",on);b.setAttribute("aria-pressed",on?"true":"false")});
 var si=document.querySelector('.toolbar input[type=search]');if(si)si.value="";
 var sels=document.querySelectorAll('.toolbar select');if(sels[0])sels[0].value="all";if(sels[1])sels[1].value="featured";
 renderShopGrid(false)}

function updateEnquiry(i,key,val){if(ENQUIRY[i]){ENQUIRY[i][key]=val;save("enquiry",ENQUIRY)}}
function removeEnquiry(i){
 var removed=ENQUIRY.splice(i,1)[0];save("enquiry",ENQUIRY);renderChrome();rerenderMain();
 var g=grade(removed.id);
 toast((g?g.code:"Item")+" removed from enquiry cart","Undo",function(){
  ENQUIRY.splice(Math.min(i,ENQUIRY.length),0,removed);save("enquiry",ENQUIRY);renderChrome();rerenderMain()});
}

function setFieldError(input,msg){
 var wrap=input.closest?input.closest(".field"):null;if(!wrap)return;
 wrap.classList.add("invalid");input.setAttribute("aria-invalid","true");
 var err=wrap.querySelector(".field-err");
 if(!err){err=document.createElement("small");err.className="field-err";err.id=(input.id||input.name)+"-err";wrap.appendChild(err)}
 err.textContent=msg;input.setAttribute("aria-describedby",err.id);
}
function clearFieldError(input){
 var wrap=input.closest?input.closest(".field"):null;if(!wrap)return;
 wrap.classList.remove("invalid");input.removeAttribute("aria-invalid");input.removeAttribute("aria-describedby");
}
function validEmail(v){return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v||"").trim())}
function validMobile(v){
 var d=String(v||"").replace(/[^\d]/g,"");
 if(d.length===12&&d.indexOf("91")===0)d=d.slice(2);
 if(d.length===11&&d.charAt(0)==="0")d=d.slice(1);
 return /^[6-9]\d{9}$/.test(d)||(d.length>=10&&d.length<=15);
}
function validateForm(form){
 var ok=true,first=null;
 function check(name,fn,msg){
  var input=form.querySelector('[name="'+name+'"]');if(!input)return;
  if(!fn(input.value)){setFieldError(input,msg);ok=false;if(!first)first=input}
  else clearFieldError(input);
 }
 check("name",function(v){return v.trim().length>=2},"Please enter your name.");
 var company=form.querySelector('[name="company"]');
 if(company&&company.hasAttribute("required"))
  check("company",function(v){return v.trim().length>=2},"Please enter your company name.");
 var mobile=form.querySelector('[name="mobile"]');
 if(mobile&&(mobile.hasAttribute("required")||mobile.value.trim()))
  check("mobile",validMobile,"Enter a valid mobile number, e.g. +91 98765 43210.");
 var email=form.querySelector('[name="email"]');
 if(email&&(email.hasAttribute("required")||email.value.trim()))
  check("email",validEmail,"Enter a valid email address, e.g. you@company.com.");
 var qty=form.querySelector('[name="qty"]');
 if(qty&&qty.value.trim())
  check("qty",function(v){return isFinite(Number(v))&&Number(v)>0},"Quantity must be more than zero.");
 if(first){first.focus();if(first.scrollIntoView)first.scrollIntoView({block:"center",behavior:"smooth"})}
 return ok;
}
if(typeof document!=="undefined")document.addEventListener("input",function(e){
 if(e.target&&e.target.closest&&e.target.closest(".field.invalid"))clearFieldError(e.target);
});

/* ================= email notifications (server API) ================= */
var HONEYPOT='<div aria-hidden="true" style="position:absolute;left:-9999px;top:-9999px;height:0;overflow:hidden"><label>Website<input name="website" type="text" tabindex="-1" autocomplete="off"></label></div>';
function cartPayload(include){
 if(!include)return [];
 return ENQUIRY.map(function(x){var g=grade(x.id);return g?{code:g.code,name:g.name,qty:String(x.qty||""),unit:x.unit||"",pack:x.pack||"",location:x.location||"",notes:x.notes||""}:null}).filter(Boolean);
}
function makeRef(){return "ALK-"+new Date().getFullYear()+"-"+Math.random().toString(36).slice(2,7).toUpperCase()}
/* POSTs to the Next.js API route, which emails info@alkorachemicals.com.
   Never throws: on any failure (static preview, offline, SMTP queued)
   the existing thank-you / WhatsApp flow continues unchanged. */
function postEnquiry(type,data,cart,reference){
 var payload={type:type,reference:reference,fields:data,cart:cart||[],
  honeypot:data&&data.website?data.website:"",page:location.href};
 var ctrl=(typeof AbortController!=="undefined")?new AbortController():null;
 var timer=ctrl?setTimeout(function(){ctrl.abort()},15000):null;
 return fetch(BASE+"/api/enquiry/",{method:"POST",
   headers:{"Content-Type":"application/json"},body:JSON.stringify(payload),
   signal:ctrl?ctrl.signal:undefined})
  .then(function(r){return r.json().catch(function(){return{}}).then(function(j){
    return {ok:r.ok&&j.ok!==false,httpStatus:r.status,status:j.status||(r.ok?"received":"error"),
      emailDelivered:!!j.emailDelivered,reference:j.reference||reference,
      error:j.error||"",errors:j.errors||[]}})})
  .catch(function(){return {ok:false,httpStatus:0,status:"offline",emailDelivered:false,reference:reference,error:"",errors:[]}})
  .then(function(res){if(timer)clearTimeout(timer);window.__lastEmailStatus=res.status;return res});
}

function cartLines(){
 return ENQUIRY.map(function(x){var g=grade(x.id);if(!g)return "";
  return "- "+g.code+" "+g.name+" | "+(x.qty||"?")+" "+x.unit+" | "+x.pack+" | "+(x.location||"delivery location TBC")+(x.notes?" | "+x.notes:"")})
  .filter(Boolean);
}
function cartSummaryHtml(id,compact){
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
function quoteProductOptions(selected){
 var html='<option value="">Not sure — recommend a grade</option>'+(Object.keys(CATS).length?'<optgroup label="Product Category">'+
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
function quotePackOptions(selectedGrade){
 var packs=["Recommend suitable packaging","200 kg drum","220 kg drum","IBC 1000 kg","IBC 1100 kg","25 kg bag","500 kg jumbo bag","Custom"];
 if(selectedGrade)packs=(selectedGrade.pack||[]).concat(packs).filter(function(v,i,a){return a.indexOf(v)===i});
 return packs.map(function(p){return '<option value="'+esc(p)+'">'+esc(p)+"</option>"}).join("");
}
function updateQuotePack(select){
 var pack=document.getElementById("qp-pack");if(!pack)return;
 var g=null;GRADES.forEach(function(x){if(select.value===x.code+" "+x.name)g=x});
 var current=pack.value;pack.innerHTML=quotePackOptions(g);
 if([].some.call(pack.options,function(o){return o.value===current}))pack.value=current;
}
function toggleQuoteMore(btn){
 var more=document.getElementById("qp-more");if(!more)return;
 var open=more.classList.toggle("open");
 btn.setAttribute("aria-expanded",open?"true":"false");
 btn.firstChild.textContent=open?"Fewer details ":"More details (delivery, message) ";
}
function openQuote(gradeId){
 var g=gradeId?grade(gradeId):null;
 var selected=g?g.code+" "+g.name:(quotePrefill||"");
 openModal(modalHead("Request a Quote","Tell Us Your Resin Requirements")+
  '<p class="quote-intro">Share your details and resin requirement — we reply with product suitability and commercial details, typically within one business day.</p>'+
  '<form id="quote-popup-form" novalidate onsubmit="submitQuotePopup(event)">'+HONEYPOT+
  cartSummaryHtml("qp-include-cart",true)+
  '<div class="form-grid">'+
  fieldHtml("Name","name","text",1,"Your full name","","qp")+
  fieldHtml("Company Name","company","text",1,"Company name","","qp")+
  fieldHtml("Designation","designation","text",0,"e.g. Purchase Manager","","qp")+
  fieldHtml("Mobile / WhatsApp","mobile","tel",1,"+91 …","","qp")+
  fieldHtml("Email","email","email",1,"you@company.com","","qp")+
  '<div class="field"><label for="qp-qty">Quantity Required</label><div class="qty-row">'+
  '<input id="qp-qty" name="qty" type="number" min="0" step="any" inputmode="decimal" placeholder="e.g. 500">'+
  '<select id="qp-unit" name="unit" aria-label="Quantity unit"><option>kg</option><option>tonnes</option><option>drums</option><option>bags</option></select></div></div>'+
  '<div class="field full"><label for="qp-grade">Selected Product / Category / Grade</label>'+
  '<select id="qp-grade" name="grade">'+quoteProductOptions(selected)+"</select></div>"+
  "</div>"+
  '<button type="button" class="quote-more-btn" aria-expanded="false" aria-controls="qp-more" onclick="toggleQuoteMore(this)">More details (delivery, message) '+icon("chev")+"</button>"+
  '<div class="quote-more" id="qp-more"><div class="form-grid">'+
  '<div class="field"><label for="qp-location">Delivery Location</label>'+
  '<input id="qp-location" name="location" type="text" autocomplete="address-level2" placeholder="City, State"></div>'+
  '<div class="field full"><label for="qp-message">Message (optional)</label>'+
  '<input id="qp-message" name="message" type="text" placeholder="Application, packaging, timeline — anything that helps"></div>'+
  "</div></div>"+
  '<button class="btn btn-orange quote-submit" id="qp-submit" type="submit">'+icon("doc")+"Request a Quotation</button>"+
  '<p class="quote-alt">Prefer WhatsApp? <a target="_blank" rel="noopener" href="'+waLink("Hello Alkora Chemicals, I would like a quotation for your resins.")+'">Chat with us</a>'+
  ' · <a href="#/quote" onclick="closeModal()">Full quote page</a></p></form>',true);
 if(modalLastFocus&&modalLastFocus.closest&&modalLastFocus.closest(".mobile-nav"))
  modalLastFocus=document.querySelector(".burger");
}
function goThanksFromPopup(){
 closeModal();
 persistLast();location.href=ROUTES.thanks;
}
function submitQuotePopup(e){
 e.preventDefault();
 var form=e.target;if(!validateForm(form))return;
 var btn=document.getElementById("qp-submit");
 if(btn.disabled)return;
 btn.disabled=true;btn.innerHTML='<span class="spinner" aria-hidden="true"></span>Sending your request…';
 var fd=new FormData(form),data={};fd.forEach(function(v,k){data[k]=String(v).trim()});
 var includeCart=!!form.querySelector('[name="includeCart"]:checked');
 var cartCount=includeCart?ENQUIRY.length:0;
 var cart=cartPayload(includeCart);
 lastRef=makeRef();
 postEnquiry("quote-popup",data,cart,lastRef).then(function(res){
  lastRef=res.reference||lastRef;
  lastSource="Request a Quote";
  var lines=["Alkora Chemicals quotation request "+lastRef,"Name: "+data.name,
   "Mobile: "+data.mobile,"Email: "+data.email];
  if(data.company)lines.push("Company Name: "+data.company);
  if(data.designation)lines.push("Designation: "+data.designation);
  if(data.grade)lines.push("Selected Product / Grade: "+data.grade);
  if(data.qty)lines.push("Quantity Required: "+data.qty+" "+data.unit);
  if(data.location)lines.push("Delivery Location: "+data.location);
  if(includeCart&&ENQUIRY.length){lines.push("Enquiry Cart grades:");lines=lines.concat(cartLines())}
  if(data.message)lines.push("Additional Requirements: "+data.message);
  lastEnquiryText=lines.join("\n");window.__lastEnquiryText=lastEnquiryText;
  lastSummary=[["Name",data.name],["Mobile / WhatsApp",data.mobile],["Email",data.email]];
  if(data.company)lastSummary.push(["Company Name",data.company]);
  if(data.designation)lastSummary.push(["Designation",data.designation]);
  lastSummary.push(["Product / Grade",data.grade||"Recommend a grade"]);
  if(data.qty)lastSummary.push(["Quantity Required",data.qty+" "+data.unit]);
  if(cartCount)lastSummary.push(["Enquiry Cart Grades",cartCount+(cartCount===1?" grade":" grades")]);
  if(data.location)lastSummary.push(["Delivery Location",data.location]);
  if(includeCart&&ENQUIRY.length){ENQUIRY=[];save("enquiry",ENQUIRY);renderChrome()}
  quotePrefill="";
  var emailed=res.emailDelivered;
  var box=document.getElementById("modal-box");
  box.innerHTML=fixHtml('<div class="quote-success"><button class="x-btn" onclick="closeModal()" aria-label="Close">✕</button><div class="thanks-badge">'+icon("check")+"</div>"+
   '<span class="eyebrow">Request a Quote</span><h3>Thank You — Request Received</h3>'+
   "<p>"+(emailed
     ?"Your request has been emailed to Alkora Chemicals. Our team will review your requirements and respond with product suitability and commercial details, typically within one business day."
     :"Our team will review your requirements and respond with product suitability and commercial details, typically within one business day. You can also send it instantly on WhatsApp.")+"</p>"+
   '<div class="ref-box">Reference: '+esc(lastRef)+"</div>"+
   '<div class="hero-cta"><a class="btn btn-wa" target="_blank" rel="noopener" href="'+waLink(lastEnquiryText)+'">'+icon("wa")+(emailed?"Also Send on WhatsApp":"Send on WhatsApp")+"</a>"+
   '<button class="btn btn-orange" onclick="goThanksFromPopup()">View Thank-You Page '+icon("arrow")+"</button></div>"+
   '<p class="quote-alt">Or call <a href="tel:+918975090043">'+PHONE+"</a> · "+EMAIL+"</p></div>");
  var done=box.querySelector(".btn-orange");if(done)done.focus();
 });
}
/* ================= forms (email API + WhatsApp secondary) ================= */
function submitEnquiry(e,source){
 e.preventDefault();
 var form=e.target;source=source||"enquiry";
 if(source==="enquiry"){
  var badQty=null;
  ENQUIRY.forEach(function(x,i){
   var input=document.querySelector('[data-enq-qty="'+i+'"]');
   if(!x.qty||!isFinite(Number(x.qty))||Number(x.qty)<=0){
    if(input){setFieldError(input,"Enter the quantity required for this grade.");if(!badQty)badQty=input}
   }else if(input)clearFieldError(input);
  });
  if(badQty){badQty.focus();badQty.scrollIntoView({block:"center",behavior:"smooth"});
   toast("Please add the quantity required for each grade");return}
 }
 if(!validateForm(form))return;
 var btn=form.querySelector('[type="submit"]');
 if(btn&&btn.disabled)return;
 var original=btn?btn.innerHTML:"";
 if(btn){btn.disabled=true;btn.innerHTML='<span class="spinner" aria-hidden="true"></span>Sending…'}
 var fd=new FormData(form),data={};fd.forEach(function(v,k){data[k]=String(v).trim()});
 var includeCart=source==="enquiry"||(source==="quote"&&!!form.querySelector('[name="includeCart"]:checked'));
 var cartCount=includeCart?ENQUIRY.length:0;
 var cart=cartPayload(includeCart);
 var type={enquiry:"enquiry-cart",quote:"quote",contact:"contact"}[source]||"contact";
 lastRef=makeRef();
 postEnquiry(type,data,cart,lastRef).then(function(res){
  lastRef=res.reference||lastRef;
  lastSource={enquiry:"Enquiry Cart",quote:"Request a Quote",contact:"Contact Enquiry"}[source]||"Enquiry";
  var lines=["Alkora Chemicals enquiry "+lastRef,"Name: "+data.name,"Company Name: "+(data.company||"-")];
  if(data.designation)lines.push("Designation: "+data.designation);
  lines.push("Mobile: "+data.mobile,"Email: "+data.email);
  if(data.grade)lines.push("Selected Product / Grade: "+data.grade);
  if(data.requirement)lines.push("Product Requirement: "+data.requirement);
  if(data.quantity)lines.push("Quantity: "+data.quantity);
  if(includeCart&&ENQUIRY.length){lines.push("Enquiry Cart grades:");lines=lines.concat(cartLines())}
  if(data.message)lines.push("Message: "+data.message);
  lastEnquiryText=lines.join("\n");window.__lastEnquiryText=lastEnquiryText;
  lastSummary=[["Name",data.name],["Mobile / WhatsApp",data.mobile],["Email",data.email]];
  if(data.company)lastSummary.push(["Company Name",data.company]);
  if(data.designation)lastSummary.push(["Designation",data.designation]);
  if(data.grade)lastSummary.push(["Product / Grade",data.grade]);
  if(data.requirement)lastSummary.push(["Product Requirement",data.requirement]);
  if(data.quantity)lastSummary.push(["Quantity",data.quantity]);
  if(cartCount)lastSummary.push(["Enquiry Cart Grades",cartCount+(cartCount===1?" grade":" grades")]);
  if(includeCart&&ENQUIRY.length){ENQUIRY=[];save("enquiry",ENQUIRY)}
  quotePrefill="";renderChrome();
  persistLast();location.href=ROUTES.thanks;
  if(btn&&document.body.contains(btn)){btn.disabled=false;btn.innerHTML=original}
 });
}
/* ================= modals & search ================= */
var modalLastFocus=null;
function focusFirstIn(container){
 var fine=window.matchMedia("(pointer:fine)").matches;
 var target=fine?container.querySelector("input:not([type=checkbox]),select,textarea,button:not(.x-btn)"):null;
 (target||container.querySelector(".x-btn")||container).focus();
}
function openModal(html,isQuote){
 var overlay=document.getElementById("modal-overlay"),box=document.getElementById("modal-box");
 if(!overlay.classList.contains("open"))modalLastFocus=document.activeElement;
 box.className="modal-box"+(isQuote?" quote-box":"");
 overlay.classList.toggle("quote-open",!!isQuote);
 overlay.setAttribute("aria-label",isQuote?"Request a Quote form":"Alkora Chemicals dialog");
 box.innerHTML=fixHtml(html);box.scrollTop=0;
 overlay.classList.add("open");syncScrollLock();
 setTimeout(function(){focusFirstIn(box)},60);
}
function closeModal(){
 var overlay=document.getElementById("modal-overlay");
 if(!overlay.classList.contains("open"))return;
 overlay.classList.remove("open","quote-open");
 document.getElementById("modal-box").className="modal-box";
 syncScrollLock();
 if(modalLastFocus&&document.contains(modalLastFocus))modalLastFocus.focus();
 else{var fallback=document.querySelector(".hd .btn-quote")||document.querySelector(".sb-quote");
  if(fallback&&fallback.offsetParent!==null)fallback.focus()}
 modalLastFocus=null;
}
function modalHead(eyebrow,title,sub){
 return '<div class="modal-head"><div><span class="eyebrow">'+esc(eyebrow)+"</span><h3>"+esc(title)+"</h3>"+
 (sub?"<p>"+esc(sub)+"</p>":"")+'</div><button class="x-btn" onclick="closeModal()" aria-label="Close">✕</button></div>';
}
function openCert(i){
 var c=CERTS[i];
 openModal('<div style="text-align:center">'+isoSeal(c[0])+"</div>"+
 modalHead("Certification",c[0]+" — "+c[1],c[2])+
 '<p style="color:var(--muted);font-size:13.5px">Certificate copies for vendor approval and audits are available on request through our quality team.</p>'+
 '<div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn-olive" onclick="openDocRequest(\''+c[0]+' certificate\')">Request Certificate</button>'+
 '<button class="btn btn-outline" onclick="closeModal()">Close</button></div>');
}
function openDocRequest(what){
 openModal(modalHead("Technical Resources","Request TDS / SDS / Catalogue",
  "Documents are sent on request. Tell us where to send "+(what?what:"the documents")+".")+
 '<form novalidate onsubmit="submitDocRequest(event)">'+HONEYPOT+'<div class="form-grid">'+
 fieldHtml("Name","name","text",1,"Your full name","","doc")+
 fieldHtml("Company","company","text",0,"Company name","","doc")+
 fieldHtml("Email","email","email",1,"you@company.com","","doc")+
 fieldHtml("Mobile / WhatsApp","mobile","tel",0,"+91 …","","doc")+
 '<div class="field full"><label for="doc-doc">Document / Grade</label><input id="doc-doc" name="doc" value="'+esc(what||"")+'" placeholder="e.g. EP-450 TDS + SDS"></div></div>'+
 '<button class="btn btn-orange" style="width:100%;margin-top:16px;min-height:50px;border-radius:12px" type="submit">'+icon("download")+"Send My Request</button></form>");
}
function submitDocRequest(e){
 e.preventDefault();if(!validateForm(e.target))return;
 var btn=e.target.querySelector('[type="submit"]');
 if(btn&&btn.disabled)return;
 if(btn){btn.disabled=true;btn.innerHTML='<span class="spinner" aria-hidden="true"></span>Sending your request…'}
 var fd=new FormData(e.target),data={};fd.forEach(function(v,k){data[k]=String(v).trim()});
 data.source="TDS / SDS form";
 if(data.doc&&!data.grade)data.grade=data.doc;
 var ref=makeRef();
 postEnquiry("document-request",data,[],ref).then(function(res){
  ref=res.reference||ref;
  var wa=function(){
   window.open(waLink("Hello Alkora Chemicals, please send me: "+(data.doc||"TDS/SDS documents")+". Name: "+data.name+", Email: "+data.email+" (Ref "+ref+")"),"_blank")};
  if(res.emailDelivered){
   closeModal();
   toast("Document request emailed to Alkora (Ref "+ref+") — we will send "+(data.doc||"the documents")+" shortly","WhatsApp",wa);
  }else if(res.ok&&res.status==="queued"){
   closeModal();
   toast("Document request received (Ref "+ref+") — email is queued, we will send "+(data.doc||"the documents")+" shortly","WhatsApp",wa);
  }else{
   if(btn&&document.body.contains(btn)){btn.disabled=false;btn.innerHTML=icon("download")+"Send My Request"}
   toast(res.httpStatus===429
     ?"Too many submissions just now — please wait a few minutes, or send this request on WhatsApp"
     :"Sorry, your document request could not be sent — please try again or send it on WhatsApp","WhatsApp",wa);
  }
 });
}
var callbackSlot="";
function openCallback(topic){
 callbackSlot="";
 openModal(modalHead("Expert Callback","Talk to an Alkora Technical Expert",
  topic?"About: "+topic:"Grade selection, trials, specifications or quotations — pick a slot and we will call you.")+
 '<form novalidate onsubmit="submitCallback(event)">'+HONEYPOT+'<div class="form-grid">'+
 fieldHtml("Name","name","text",1,"Your full name","","cb")+
 fieldHtml("Mobile","mobile","tel",1,"+91 …","","cb")+
 '<div class="field full"><label>Preferred Time</label><div class="slot-row" id="slot-row">'+
 ["Today, 2–4 PM","Today, 4–6 PM","Tomorrow, 10 AM–12 PM","Tomorrow, 2–4 PM","Tomorrow, 4–6 PM"].map(function(s){
  return '<button type="button" class="slot" aria-pressed="false" onclick="pickSlot(this,\''+s+'\')">'+s+"</button>"}).join("")+"</div></div>"+
 '<div class="field full"><label for="cb-topic">Topic</label><input id="cb-topic" name="topic" value="'+esc(topic||"")+'" placeholder="Grade, application or quotation question"></div></div>'+
 '<button class="btn btn-olive" style="width:100%;margin-top:16px;min-height:50px;border-radius:12px" type="submit">'+icon("headset")+"Request Callback</button></form>");
}
function pickSlot(btn,slot){
 callbackSlot=slot;
 document.querySelectorAll("#slot-row .slot").forEach(function(b){b.classList.remove("on");b.setAttribute("aria-pressed","false")});
 btn.classList.add("on");btn.setAttribute("aria-pressed","true");
}
function submitCallback(e){
 e.preventDefault();if(!validateForm(e.target))return;
 var fd=new FormData(e.target),data={};fd.forEach(function(v,k){data[k]=String(v).trim()});
 if(callbackSlot)data.slot=callbackSlot;
 var ref=makeRef();
 postEnquiry("callback",data,[],ref).then(function(res){
  ref=res.reference||ref;
  var wa=function(){
   window.open(waLink("Hello Alkora Chemicals, please call me back "+(callbackSlot||"at your earliest convenience")+". Name: "+data.name+", Mobile: "+data.mobile+", Topic: "+(data.topic||"resin enquiry")+" (Ref "+ref+")"),"_blank")};
  if(res.emailDelivered||(res.ok&&res.status==="queued")){
   closeModal();
   toast((res.emailDelivered?"Callback request emailed to Alkora":"Callback request received — email queued")
    +(callbackSlot?" for "+callbackSlot:"")+" — we will call "+data.mobile,"WhatsApp",wa);
  }else{
   toast(res.httpStatus===429
     ?"Too many submissions just now — please wait a few minutes, or request the callback on WhatsApp"
     :"Sorry, your callback request could not be sent — please try again or send it on WhatsApp","WhatsApp",wa);
  }
 });
}
function openShortlist(){
 var rows=SHORTLIST.map(function(id){var g=grade(id);if(!g)return "";
  return '<div class="summary-line" style="align-items:center"><span style="display:flex;gap:12px;align-items:center;color:var(--ink)"><img src="'+esc(gimg(g))+'" alt="" style="width:54px;height:42px;object-fit:cover;border-radius:8px"><b>'+g.code+" "+esc(g.name)+"</b></span>"+
  '<span style="display:flex;gap:8px"><button class="btn btn-orange btn-sm" onclick="addToEnquiry(\''+g.id+'\');this.disabled=true;this.textContent=\'Added ✓\'">Add to Enquiry</button>'+
  '<button class="btn btn-outline btn-sm" onclick="toggleShortlist(\''+g.id+'\');openShortlist()">Remove</button></span></div>'}).join("");
 openModal(modalHead("Enquiry Shortlist","Your Saved Grades",
  SHORTLIST.length?"Add shortlisted grades to your enquiry cart when you are ready for a quotation.":"Tap the heart on any grade to save it here.")+
 (rows||'<p style="color:var(--muted)">No grades shortlisted yet.</p>')+
 (SHORTLIST.length?'<button class="btn btn-olive" style="width:100%;margin-top:16px;min-height:50px;border-radius:12px" onclick="SHORTLIST.forEach(function(id){if(!ENQUIRY.some(function(e){return e.id===id})){var g=grade(id);ENQUIRY.push({id:id,qty:\'\',unit:\'kg\',pack:(g.pack&&g.pack[0])||\'Custom\',location:\'\',notes:\'\'})}});save(\'enquiry\',ENQUIRY);renderChrome();closeModal();go(\'enquiry\')">Add All to Enquiry Cart</button>':""));
}
var searchLastFocus=null;
function openSearch(){
 var ov=document.getElementById("search-overlay");
 if(!ov.classList.contains("open"))searchLastFocus=document.activeElement;
 ov.classList.add("open");
 syncScrollLock();
 renderSearch(document.getElementById("search-input").value||"");
 setTimeout(function(){document.getElementById("search-input").focus()},60);
}
function closeSearch(){
 var ov=document.getElementById("search-overlay");
 if(!ov.classList.contains("open"))return;
 ov.classList.remove("open");syncScrollLock();
 if(searchLastFocus&&document.contains(searchLastFocus))searchLastFocus.focus();
 searchLastFocus=null;
}
function renderSearch(q){
 q=(q||"").toLowerCase().trim();
 var hits=GRADES.filter(function(g){
  return !q||(g.code+" "+g.name+" "+catOf(g).name+" "+(g.apps||[]).join(" ")).toLowerCase().indexOf(q)>=0}).slice(0,7);
 var pages=NAV.concat([["Request a Quote Page","quote"],["Enquiry Cart","enquiry"]]).filter(function(p){
  return q&&p[0].toLowerCase().indexOf(q)>=0});
 document.getElementById("search-results").innerHTML=fixHtml(
  hits.map(function(g){return '<button onclick="closeSearch();'+jsAttr("openGrade",g.id)+'"><img src="'+esc(gimg(g))+'" alt=""><span><b>'+esc(g.code)+" "+esc(g.name)+"</b><small>"+esc(catOf(g).name)+((g.apps&&g.apps.length)?" · "+esc(g.apps.join(" · ")):"")+"</small></span></button>"}).join("")+
  pages.map(function(p){return '<button onclick="closeSearch();go(\''+p[1]+'\')"><span><b>'+esc(p[0])+'</b><small>Page</small></span></button>'}).join("")+
  (!hits.length&&!pages.length?'<p style="color:var(--muted);padding:14px 4px">No matches — try a grade code, resin family or application.</p>':""));
}
/* ================= SEO per route ================= */

var revealObs=null;
function initReveal(){
 var els=document.querySelectorAll(".rv:not(.in)");
 if(!("IntersectionObserver" in window)){els.forEach(function(e){e.classList.add("in")});return}
 if(revealObs)revealObs.disconnect();
 revealObs=new IntersectionObserver(function(entries){
  entries.forEach(function(en){if(en.isIntersecting){en.target.classList.add("in");revealObs.unobserve(en.target)}})
 },{threshold:.08,rootMargin:"0px 0px -30px 0px"});
 els.forEach(function(e){revealObs.observe(e)});
 setTimeout(function(){document.querySelectorAll(".rv:not(.in)").forEach(function(e){
  var r=e.getBoundingClientRect();if(r.top<window.innerHeight)e.classList.add("in")})},900);
}
function initVideos(){
 document.querySelectorAll("video[data-ambient]").forEach(function(v){
  v.muted=true;v.setAttribute("muted","");
  var tryPlay=function(){var p=v.play();if(p&&p.catch)p.catch(function(){})};
  v.addEventListener("playing",function(){v.classList.add("playing")});
  if("IntersectionObserver" in window){
   new IntersectionObserver(function(en){
    en.forEach(function(x){if(x.isIntersecting)tryPlay();else v.pause()})
   },{threshold:.15}).observe(v);
  }else tryPlay();
 });
}
/* Real unique-visitor ticker in the footer bottom bar. The server
   counts a browser once (alkora_vid cookie, bots filtered); the
   localStorage flag makes repeat loads peek-only and also keeps the
   GitHub preview/hosted copies — which call the production API
   cross-origin — from recounting if third-party cookies are blocked. */
var visitorTotal=null,visitorAnimated=false;
function fmtVisitors(n){try{return Number(n).toLocaleString("en-IN")}catch(e){return String(n)}}
function paintVisitors(){
 var el=document.getElementById("visitor-count");
 if(!el||visitorTotal==null)return;
 if(visitorAnimated){el.textContent=fmtVisitors(visitorTotal);return}
 var reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 function run(){
  if(visitorAnimated)return;visitorAnimated=true;
  if(reduce||visitorTotal<2){el.textContent=fmtVisitors(visitorTotal);return}
  var start=null,target=visitorTotal;
  function tick(ts){if(!start)start=ts;var p=Math.min(1,(ts-start)/900);
   el.textContent=fmtVisitors(Math.round(target*(1-Math.pow(1-p,3))));
   if(p<1)requestAnimationFrame(tick)}
  requestAnimationFrame(tick);
 }
 run();
}
function initVisitorTicker(){
 if(window.__visitorTicker){paintVisitors();return}
 window.__visitorTicker=true;
 /* footer re-renders on cart changes — repaint the known total */
 var footer=document.getElementById("site-footer");
 if(footer&&"MutationObserver" in window){
  new MutationObserver(function(){paintVisitors()}).observe(footer,{childList:true});
 }
 var counted=false;
 try{counted=localStorage.getItem("alkora-visitor-counted")==="1"}catch(e){}
 var host=location.hostname;
 var sameSite=/(^|\.)alkorachemicals\.com$/.test(host)||host==="localhost"||host==="127.0.0.1";
 var url=sameSite?BASE+"/api/visitors/":"https://alkorachemicals.com/api/visitors/";
 fetch(url,{method:"POST",credentials:"include",headers:{"Content-Type":"application/json"},body:JSON.stringify({peek:counted})})
  .then(function(r){return r.json()})
  .then(function(j){
   if(!j||typeof j.count!=="number")throw new Error("bad count");
   visitorTotal=j.count;
   if(!j.bot){try{localStorage.setItem("alkora-visitor-counted","1")}catch(e){}}
   paintVisitors();
  })
  .catch(function(){
   /* one retry (transient network), then hide pill rather than show — */
   setTimeout(function(){
    fetch(url,{method:"POST",credentials:"include",headers:{"Content-Type":"application/json"},body:JSON.stringify({peek:true})})
     .then(function(r){return r.json()}).then(function(j){
       if(!j||typeof j.count!=="number")throw new Error("bad count");
       visitorTotal=j.count;paintVisitors();
     }).catch(function(){
       var el=document.getElementById("visitor-count");
       var pill=el&&el.closest?el.closest(".ft-visitors"):null;
       if(pill)pill.style.display="none";
     });
   },1500);
  });
}
function initCounters(){
 document.querySelectorAll("[data-count]").forEach(function(el){
  var raw=el.getAttribute("data-count"),num=parseInt(raw,10);
  if(isNaN(num))return;
  var suffix=raw.replace(/[0-9]/g,""),done=false;
  function run(){if(done)return;done=true;var start=null;
   function tick(ts){if(!start)start=ts;var p=Math.min(1,(ts-start)/1300);
    el.textContent=Math.round(num*(1-Math.pow(1-p,3)))+suffix;
    if(p<1)requestAnimationFrame(tick)}
   requestAnimationFrame(tick)}
  if("IntersectionObserver" in window){
   new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting)run()})},{threshold:.4}).observe(el);
  }else run();
 });
}
function initViz(){
 setTimeout(function(){
  document.querySelectorAll(".viz-dot").forEach(function(d){d.style.left=d.getAttribute("data-left")});
 },250);
}
function initCardGlow(){
 document.querySelectorAll(".pcard .pimgwrap").forEach(function(w){
  w.addEventListener("pointermove",function(e){
   var r=w.getBoundingClientRect();
   w.style.setProperty("--mx",((e.clientX-r.left)/r.width*100)+"%");
   w.style.setProperty("--my",((e.clientY-r.top)/r.height*100)+"%");
  });
 });
}

function persistLast(){try{sessionStorage.setItem("alkora-last",JSON.stringify({lastRef,lastEnquiryText,lastSummary,lastSource}))}catch(e){}}
function rerenderMain(){
 syncLists();
 var main=document.getElementById("app"); if(!main)return;
 var p=location.pathname; if(BASE&&p.indexOf(BASE)===0)p=p.slice(BASE.length)||"/";
 if(p.indexOf("/enquiry-cart")===0) main.innerHTML=fixHtml(pageEnquiry());
 else if(p.indexOf("/thank-you")===0) main.innerHTML=fixHtml(pageThanks());
 else if(p.indexOf("/products")===0 && document.getElementById("shop-grid")) renderShopGrid(false);
 renderChrome(); initReveal(); initVideos(); initCounters(); initViz(); initCardGlow();
}
export function initRuntime(){
 Object.assign(window,{setGallery,galNav,galKey,galTouch,toggleNav,toast,hideToast,openQuote,openCallback,closeModal,openSearch,closeSearch,renderSearch,addToEnquiry,toggleShortlist,openShortlist,openGrade,setCat,setCatPill,clearShopFilters,renderShopGrid,shopSearch,shopApp,shopSort,go,goApplication,goIndustry,toggleFaq,openCert,openDocRequest,submitDocRequest,submitCallback,pickSlot,submitQuotePopup,submitEnquiry,toggleQuoteMore,updateQuotePack,goThanksFromPopup,copyRef,scrollToMap,scrollPolicySection,removeEnquiry,updateEnquiry,scrollTopSmooth,nfSearch,nfSuggest,initReveal,initCardGlow,__alkoraRuntime:true});
 ENQUIRY=load("enquiry",[]); SHORTLIST=load("shortlist",[]); RECENT=load("recent",[]);
 if(!Array.isArray(ENQUIRY))ENQUIRY=[];if(!Array.isArray(SHORTLIST))SHORTLIST=[];if(!Array.isArray(RECENT))RECENT=[];
 ENQUIRY=ENQUIRY.filter(function(e,i){return e&&grade(e.id)&&ENQUIRY.findIndex(function(x){return x&&x.id===e.id})===i})
  .map(function(e){var g=grade(e.id);return{id:e.id,qty:e.qty==null?"":String(e.qty),
   unit:["kg","tonnes","drums","bags"].indexOf(e.unit)>=0?e.unit:"kg",
   pack:e.pack||(g.pack&&g.pack[0])||"Custom",location:e.location||"",notes:e.notes||""}});
 SHORTLIST=SHORTLIST.filter(function(id,i){return grade(id)&&SHORTLIST.indexOf(id)===i});
 RECENT=RECENT.filter(function(id,i){return grade(id)&&RECENT.indexOf(id)===i}).slice(0,4);
 try{var last=JSON.parse(sessionStorage.getItem("alkora-last")||"null"); if(last){lastRef=last.lastRef;lastEnquiryText=last.lastEnquiryText;lastSummary=last.lastSummary;lastSource=last.lastSource}}catch(e){}
 // shop state from query (category/application/industry chips)
 try{var q=new URLSearchParams(location.search);
  if(q.get("cat"))shopState.cat=q.get("cat");
  if(q.get("app"))shopState.app=q.get("app");
  if(q.get("q"))shopState.q=q.get("q");
  if(shopState.cat!=="all"&&!CATS[shopState.cat])shopState.cat="all";
 }catch(e){}
 var p=location.pathname; if(BASE&&p.indexOf(BASE)===0)p=p.slice(BASE.length)||"/";
 var page=p==="/"?"home":p.indexOf("/about")===0?"about":p.indexOf("/products/grade")===0?"product":p.indexOf("/products")===0?"products":p.indexOf("/industries")===0?"industries":p.indexOf("/applications")===0?"applications":p.indexOf("/quality")===0?"quality":p.indexOf("/technical")===0?"technical":p.indexOf("/contact")===0?"contact":p.indexOf("/enquiry")===0?"enquiry":p.indexOf("/request")===0?"quote":p.indexOf("/thank")===0?"thanks":p.indexOf("/terms")===0?"terms":p.indexOf("/privacy")===0?"privacy":p.indexOf("/refund")===0?"refund":p.indexOf("/disclaimer")===0?"disclaimer":p.indexOf("/sitemap")===0?"sitemap":"404";
 setCurrentPage(page);
 if(page==="product"){var id=p.split("/").filter(Boolean).pop(); if(grade(id)){RECENT=[id].concat(RECENT.filter(function(x){return x!==id})).slice(0,4); save("recent",RECENT)}}
 syncLists(); renderChrome(); initVisitorTicker();
 // hydrate dynamic mains
 if(page==="enquiry"||page==="thanks") rerenderMain();
 if(document.getElementById("shop-grid")) renderShopGrid(false);
 initReveal(); initVideos(); initHeroSlider(); if(page==="contact")initContactMap(); initCounters(); initViz(); initCardGlow();
 // chrome static handlers
 var bd=document.getElementById("nav-backdrop"); if(bd)bd.addEventListener("click",function(){toggleNav(false)});
 var bt=document.getElementById("back-top"); if(bt)bt.addEventListener("click",scrollTopSmooth);
 var sc=document.getElementById("search-close"); if(sc)sc.addEventListener("click",closeSearch);
 var si=document.getElementById("search-input"); if(si)si.addEventListener("input",function(){renderSearch(si.value)});
 var so=document.getElementById("search-overlay"); if(so)so.addEventListener("click",function(e){if(e.target===so)closeSearch()});
 var mo=document.getElementById("modal-overlay"); if(mo)mo.addEventListener("click",function(e){if(e.target===mo)closeModal()});
 // header progress
 var header=document.getElementById("site-header"),backTop=document.getElementById("back-top"),progress=document.getElementById("scroll-progress"),queued=false;
 function update(){queued=false;var y=window.scrollY||0; if(header)header.classList.toggle("scrolled",y>10); if(backTop)backTop.classList.toggle("show",y>600); var h=document.documentElement.scrollHeight-window.innerHeight; if(progress)progress.style.transform="scaleX("+(h>0?Math.min(1,y/h):0)+")"}
 window.addEventListener("scroll",function(){if(!queued){queued=true;requestAnimationFrame(update)}},{passive:true}); update();
 document.addEventListener("keydown",function(e){
  if(e.key==="Escape"){
   if(document.getElementById("modal-overlay").classList.contains("open"))closeModal();
   else if(document.getElementById("search-overlay").classList.contains("open"))closeSearch();
   else if(document.getElementById("mobile-nav").classList.contains("open"))toggleNav(false,true);
   return}
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k"){e.preventDefault();openSearch();return}
  if(e.key==="Tab"){
   var layer=document.getElementById("modal-overlay").classList.contains("open")?document.getElementById("modal-box")
    :document.getElementById("search-overlay").classList.contains("open")?document.querySelector(".search-box")
    :document.getElementById("mobile-nav").classList.contains("open")?document.getElementById("mobile-nav"):null;
   if(layer){var f=[].filter.call(layer.querySelectorAll('a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])'),function(el){return el.offsetParent!==null||el===document.activeElement});
    if(f.length){var first=f[0],last=f[f.length-1];
     if(e.shiftKey&&(document.activeElement===first||!layer.contains(document.activeElement))){e.preventDefault();last.focus()}
     else if(!e.shiftKey&&(document.activeElement===last||!layer.contains(document.activeElement))){e.preventDefault();first.focus()}}}
   return}
  if((e.key==="Enter"||e.key===" ")&&e.target&&e.target.getAttribute){var role=e.target.getAttribute("role");
   if((role==="link"||role==="button")&&e.target.tagName!=="BUTTON"&&e.target.tagName!=="A"){e.preventDefault();e.target.click()}}
 });
 initMotion();
 // expose globals for inline handlers (exact approved markup)
 Object.assign(window,{setGallery,galNav,galKey,galTouch,toggleNav,toast,hideToast,openQuote,openCallback,closeModal,openSearch,closeSearch,renderSearch,addToEnquiry,toggleShortlist,openShortlist,openGrade,setCat,setCatPill,clearShopFilters,renderShopGrid,shopSearch,shopApp,shopSort,go,goApplication,goIndustry,toggleFaq,openCert,openDocRequest,submitDocRequest,submitCallback,pickSlot,submitQuotePopup,submitEnquiry,toggleQuoteMore,updateQuotePack,goThanksFromPopup,copyRef,scrollToMap,scrollPolicySection,removeEnquiry,updateEnquiry,scrollTopSmooth,nfSearch,nfSuggest,shopState,ENQUIRY,SHORTLIST,RECENT,save,grade,renderChrome});
 window.__alkoraSync=function(){ENQUIRY=window.ENQUIRY;SHORTLIST=window.SHORTLIST;syncLists()};
}

export function initMotion(){
 try{
  var gsap=window.__gsap, ScrollTrigger=window.__ScrollTrigger, Lenis=window.__Lenis;
  if(gsap&&ScrollTrigger)gsap.registerPlugin(ScrollTrigger);
  if(Lenis&&!window.__lenis&&window.matchMedia("(pointer:fine)").matches&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches){
   var lenis=new Lenis({lerp:.14,smoothWheel:true,syncTouch:false,wheelMultiplier:1,touchMultiplier:1});
   window.__lenis=lenis; syncScrollLock();
   if(gsap){lenis.on("scroll",function(){if(ScrollTrigger)ScrollTrigger.update()});gsap.ticker.add(function(t){lenis.raf(t*1000)});gsap.ticker.lagSmoothing(0)}
   else{(function raf(t){lenis.raf(t);requestAnimationFrame(raf)})(performance.now())}
  }
 }catch(e){}
}

function setGallery(btn){
 var gal=btn.closest(".prod-gallery");if(!gal)return;
 var thumbs=gal.querySelectorAll(".gal-thumb"),idx=0;
 thumbs.forEach(function(t,i){var on=t===btn;if(on)idx=i;t.classList.toggle("active",on);t.setAttribute("aria-pressed",on?"true":"false")});
 var im=gal.querySelector(".gal-main-img"),src=btn.getAttribute("data-src");
 gal.querySelector(".gal-cap").textContent=btn.getAttribute("data-cap");
 gal.querySelector(".gal-count").textContent=(idx+1)+" / "+thumbs.length;
 if(im.getAttribute("src")===src)return;
 im.classList.add("gal-fade");
 var pre=new Image();
 pre.onload=function(){im.src=src;im.alt=btn.getAttribute("data-alt");im.classList.remove("gal-fade")};
 pre.onerror=function(){im.classList.remove("gal-fade")};
 pre.src=src;
}
function galNav(btn,dir){
 var gal=btn.closest(".prod-gallery");if(!gal)return;
 var thumbs=gal.querySelectorAll(".gal-thumb"),cur=0;
 thumbs.forEach(function(t,i){if(t.classList.contains("active"))cur=i});
 setGallery(thumbs[(cur+dir+thumbs.length)%thumbs.length]);
}
function galKey(e){
 if(e.key!=="ArrowLeft"&&e.key!=="ArrowRight"&&e.key!=="Home"&&e.key!=="End")return;
 e.preventDefault();
 var thumbs=e.currentTarget.querySelectorAll(".gal-thumb"),cur=0;
 thumbs.forEach(function(t,i){if(t.classList.contains("active"))cur=i});
 var next=e.key==="Home"?0:e.key==="End"?thumbs.length-1:(cur+(e.key==="ArrowRight"?1:-1)+thumbs.length)%thumbs.length;
 setGallery(thumbs[next]);thumbs[next].focus();
}
function galTouch(e,end){
 var gal=e.currentTarget,t=e.changedTouches[0];
 if(!end){gal.dataset.touchX=t.clientX;return}
 var dx=t.clientX-parseFloat(gal.dataset.touchX||t.clientX);
 if(Math.abs(dx)>42)galNav(gal.querySelector(".gal-next"),dx<0?1:-1);
}
