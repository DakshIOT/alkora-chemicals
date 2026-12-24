// Resin-family knowledge templates. Values are typical industry ranges,
// auto-applied per Daksh decision when client leaves fields empty, always
// flagged `suggested` in admin/audit and disclaimed on frontend.
export const FAMILY_TEMPLATES:any={
 alkyd:{apps:['Decorative Paints & Enamels','Industrial Metal Coatings'],pack:['200 kg drum','IBC 1000 kg','Custom'],viz:[50,6,6],
  specs:[['Oil length','48–62%'],['Non-volatile content','60 ± 2%'],['Viscosity (25°C)','8–16 poise'],['Acid value','≤ 12 mg KOH/g'],['Colour (Gardner)','≤ 7'],['Solvent','Mineral turpentine / xylene']],
  desc:(n:string)=>`${n} alkyd resin for decorative and industrial coating formulations, offering gloss, levelling and pigment wetting. Confirm grade suitability and specification with our technical team.`},
 epoxy:{apps:['Epoxy Flooring','Industrial Metal Coatings'],pack:['220 kg drum','IBC 1100 kg','Custom'],viz:[80,2,24],
  specs:[['Epoxy equivalent weight','182–192 g/eq'],['Viscosity (25°C)','11,000–15,000 mPa·s'],['Colour (Gardner)','≤ 2'],['Density (25°C)','1.16 g/ml'],['Form','Liquid'],['Cure','Amine hardener']],
  desc:(n:string)=>`${n} epoxy resin system for protective coatings, flooring and adhesive formulations with chemical resistance and adhesion. Confirm grade suitability and specification with our technical team.`},
 polyester:{apps:['FRP & Composite Manufacturing','Tank & Pipeline Lining'],pack:['220 kg drum','IBC 1100 kg','Custom'],viz:[48,4,6],
  specs:[['Viscosity (25°C)','400–700 mPa·s'],['Gel time (25°C)','12–25 min'],['Styrene content','38–44%'],['Acid value','≤ 28 mg KOH/g'],['Form','Liquid'],['Application','FRP / composites']],
  desc:(n:string)=>`${n} polyester resin for FRP, composite and moulding applications with dependable cure and mechanical performance. Confirm grade suitability and specification with our technical team.`},
 amine:{apps:['Epoxy Flooring','Marine Protective Coatings'],pack:['200 kg drum','IBC 1000 kg','Custom'],viz:[55,6,24],
  specs:[['Amine value','250–320 mg KOH/g'],['Viscosity (25°C)','300–3,500 mPa·s'],['Recommended ratio','Confirm with epoxy grade'],['Pot life (25°C)','30–90 min'],['Colour (Gardner)','≤ 8'],['Form','Liquid']],
  desc:(n:string)=>`${n} amine hardener for epoxy coating, flooring and lining systems, tuning pot life, cure speed and chemical resistance. Confirm mix ratio and specification with our technical team.`},
};
export function autofillProduct(p:any){
 const t=FAMILY_TEMPLATES[p.cat]||FAMILY_TEMPLATES.alkyd; let suggested=!!p.suggested; const filled:string[]=[];
 const fill=(k:string,v:any)=>{if(p[k]==null||p[k]===''||(Array.isArray(p[k])&&!p[k].length)){p[k]=v;suggested=true;filled.push(k)}};
 fill('desc',t.desc(p.name||p.code||'Resin')); fill('apps',[...t.apps]); fill('pack',[...t.pack]);
 fill('specs',t.specs.map((s:any)=>[...s])); if(!p.viz){p.viz=[...t.viz];suggested=true;filled.push('viz')}
 if(!p.seoTitle)p.seoTitle=`${p.code||''} ${p.name||''} | Alkora Chemicals`.trim();
 if(!p.seoDescription)p.seoDescription=String(p.desc||'').slice(0,155);
 p.suggested=suggested; p.suggestedFields=Array.from(new Set([...(p.suggestedFields||[]),...filled]));
 return p;
}
