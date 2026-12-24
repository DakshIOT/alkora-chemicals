import {NextRequest,NextResponse} from 'next/server'; import crypto from 'crypto';
import {revalidatePath} from 'next/cache';
import {getCatalog,getDb,ensureDb,schema,eq,asc,desc,audit,invalidateCatalog,hashPassword,verifyPassword,createDbBackup,dbHealth,cleanupOldActivity,ACTIVITY_RETENTION_DAYS} from '../../../lib/catalog';
import {currentUser,login,logout} from '../../../lib/auth';
import {autofillProduct} from '../../../lib/autofill';
export const dynamic='force-dynamic'; export const runtime='nodejs';
const ip=(r:NextRequest)=>r.headers.get('x-forwarded-for')?.split(',')[0]||'local';
function csrfOk(req:NextRequest){const origin=req.headers.get('origin');if(!origin)return true;try{return new URL(origin).host===req.headers.get('host')}catch{return false}}
function passwordOk(pw:string){return pw.length>=10&&/[A-Za-z]/.test(pw)&&/[0-9]/.test(pw)}
const slugify=(s:string)=>s.toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
function refresh(){invalidateCatalog();try{revalidatePath('/','layout')}catch{}}
export async function GET(req:NextRequest){
 const user=await currentUser(); if(!user)return NextResponse.json({error:'unauthorized'},{status:401});
 const catalog=await getCatalog(true); const d=getDb();
 const users=(await d.select().from(schema.users)).map((u:any)=>({id:u.id,name:u.name,email:u.email,role:u.role,isActive:!!u.isActive,mustChangePassword:!!u.mustChangePassword,lastLoginAt:u.lastLoginAt}));
 await cleanupOldActivity().catch(()=>{});
 const sp=req.nextUrl.searchParams;
 const auditPage=Math.max(1,parseInt(sp.get('auditPage')||'1')||1);
 const auditPageSize=[10,20,50].includes(parseInt(sp.get('auditPageSize')||'20'))?parseInt(sp.get('auditPageSize')||'20'):20;
 const auditQ=(sp.get('auditQ')||'').trim().toLowerCase().slice(0,80);
 const {getPool}=await import('../../../lib/catalog'); const pool=getPool();
 let auditTotal=0,auditRaw:any[]=[];
 if(auditQ){const like='%'+auditQ.replace(/[%_]/g,'')+'%';
  const [[c]]:any=await pool.query(`SELECT COUNT(*) n FROM audit_log WHERE LOWER(action) LIKE ? OR LOWER(entity) LIKE ? OR LOWER(entity_id) LIKE ?`,[like,like,like]);auditTotal=Number(c.n);
  const [rows]:any=await pool.query(`SELECT id,user_id AS userId,action,entity,entity_id AS entityId,detail,ip,created_at AS createdAt FROM audit_log WHERE LOWER(action) LIKE ? OR LOWER(entity) LIKE ? OR LOWER(entity_id) LIKE ? ORDER BY created_at DESC LIMIT ? OFFSET ?`,[like,like,like,auditPageSize,(auditPage-1)*auditPageSize]);auditRaw=rows;
 }else{const [[c]]:any=await pool.query(`SELECT COUNT(*) n FROM audit_log`);auditTotal=Number(c.n);
  auditRaw=await d.select().from(schema.auditLog).orderBy(desc(schema.auditLog.createdAt)).limit(auditPageSize).offset((auditPage-1)*auditPageSize);}
 const userName=new Map(users.map((u:any)=>[u.id,u.name||u.email]));
 const prodName=new Map(catalog.grades.map((g:any)=>[g.id,`${g.code} ${g.name}`.trim()]));
 const catName=new Map(Object.values(catalog.cats).map((c:any)=>[c.id,c.name]));
 const auditRows=auditRaw.map((a:any)=>({...a,actorName:userName.get(a.userId)||'',entityName:
   a.entity==='product'?(prodName.get(a.entityId)||a.entityId):
   a.entity==='category'?(catName.get(a.entityId)||a.entityId):
   a.entity==='user'?(userName.get(a.entityId)||'a user'):
   a.entity==='settings'?'Homepage settings':a.entityId}));
 const stats={total:catalog.grades.length,published:catalog.grades.filter((g:any)=>g.status==='published').length,draft:catalog.grades.filter((g:any)=>g.status==='draft').length,archived:catalog.grades.filter((g:any)=>g.status==='archived').length,featured:catalog.grades.filter((g:any)=>g.featured&&g.status==='published').length,categories:Object.keys(catalog.cats).length,source:catalog.source};
 return NextResponse.json({user,catalog,users,audit:auditRows,auditMeta:{page:auditPage,pageSize:auditPageSize,total:auditTotal,pages:Math.max(1,Math.ceil(auditTotal/auditPageSize)),retentionDays:ACTIVITY_RETENTION_DAYS},stats});
}
export async function POST(req:NextRequest){
 const body=await req.json().catch(()=>({})); const action=body.action;
 if(!csrfOk(req))return NextResponse.json({error:'Request blocked (origin check)'},{status:403});
 try{
  if(action==='login'){const user=await login(String(body.email||''),String(body.password||''),ip(req),req.headers.get('user-agent')||'');await audit(user.id,'login','user',user.id,{},ip(req));return NextResponse.json({ok:true,user})}
  if(action==='logout'){await logout();return NextResponse.json({ok:true})}
  const user=await currentUser(); if(!user)return NextResponse.json({error:'unauthorized'},{status:401}); if(user.mustChangePassword&&!['changePassword','logout'].includes(action))return NextResponse.json({error:'Please change your temporary password first'},{status:403});
  if(!(await ensureDb()))return NextResponse.json({error:'Database not configured'},{status:503});
  const d=getDb(); const adminOnly=()=>{if(user.role!=='admin')throw new Error('Only admin can do this')};
  if(action==='changePassword'){
   const rows=await d.select().from(schema.users).where(eq(schema.users.id,user.id)).limit(1);
   if(!verifyPassword(String(body.current||''),rows[0].passwordHash))throw new Error('Current password is incorrect');
   if(!passwordOk(String(body.next||'')))throw new Error('New password must be at least 10 characters with letters and numbers');
   await d.update(schema.users).set({passwordHash:hashPassword(String(body.next)),mustChangePassword:false}).where(eq(schema.users.id,user.id)); await d.delete(schema.sessions).where(eq(schema.sessions.userId,user.id));
   await audit(user.id,'change-password','user',user.id,{},ip(req)); return NextResponse.json({ok:true});
  }
  if(action==='saveProduct'){
   let p={...body.product}; if(!p.code||!p.name||!p.cat)throw new Error('Product code, name and category are required');
   p.id=slugify(String(p.id||p.code)); if(!p.id)throw new Error('Grade code must contain letters or numbers');
   p.code=String(p.code).trim().slice(0,40); p.name=String(p.name).trim().slice(0,80);
   if(!['draft','published','archived'].includes(p.status))p.status='draft';
   const catRows=await d.select().from(schema.categories).where(eq(schema.categories.id,p.cat)).limit(1);
   if(!catRows.length)throw new Error('Please choose a valid category');
   const safeUrl=(u:any)=>{u=String(u||'').trim().slice(0,500);return (/^\/(assets|uploads)\//.test(u)||/^https:\/\//i.test(u))?u:''};
   p.img=safeUrl(p.img); p.tdsUrl=safeUrl(p.tdsUrl); p.sdsUrl=safeUrl(p.sdsUrl);
   p.desc=String(p.desc||'').slice(0,240); p.longDesc=String(p.longDesc||'').slice(0,4000);
   p.seoTitle=String(p.seoTitle||'').slice(0,120); p.seoDescription=String(p.seoDescription||'').slice(0,300);
   p.apps=(Array.isArray(p.apps)?p.apps:[]).map((x:any)=>String(x).slice(0,80)).filter(Boolean).slice(0,4);
   p.pack=(Array.isArray(p.pack)?p.pack:[]).map((x:any)=>String(x).slice(0,80)).filter(Boolean).slice(0,5);
   p.specs=(Array.isArray(p.specs)?p.specs:[]).map((s:any)=>[String(s?.[0]||'').slice(0,80),String(s?.[1]||'').slice(0,160)]).filter((s:any)=>s[0]||s[1]).slice(0,12);
   p.gallery=(Array.isArray(p.gallery)?p.gallery:[]).map(safeUrl).filter(Boolean).slice(0,6);
   if(p.gallery.length&&!p.img)p.img=p.gallery[0]; if(p.img&&!p.gallery.includes(p.img))p.gallery=[p.img,...p.gallery].slice(0,6);
   p=autofillProduct(p);
   const vals={id:p.id,code:p.code,categoryId:p.cat,status:p.status||'draft',isFeatured:!!p.featured,featuredSort:Number(p.featuredSort||0),sortOrder:Number(p.sort||0),data:p};
   const existing=await d.select().from(schema.products).where(eq(schema.products.id,p.id)).limit(1);
   if(body.isNew&&existing.length)throw new Error(`Grade code ${p.code} is already used. Please use a different code.`);
   const allProds=await d.select().from(schema.products);
   if(allProds.some((r:any)=>r.id!==p.id&&String(r.code).trim().toLowerCase()===p.code.toLowerCase()))
     throw new Error(`Grade code ${p.code} is already used by another product. Please use a different code.`);
   if(existing.length)await d.update(schema.products).set(vals).where(eq(schema.products.id,p.id)); else await d.insert(schema.products).values(vals);
   await audit(user.id,existing.length?'update':'create','product',p.id,{status:p.status,suggested:!!p.suggested,suggestedFields:p.suggestedFields||[]},ip(req)); refresh();
   return NextResponse.json({ok:true,product:p});
  }
  if(action==='duplicateProduct'){
   const rows=await d.select().from(schema.products).where(eq(schema.products.id,body.id)).limit(1); if(!rows.length)throw new Error('Product not found');
   const p={...rows[0].data}; p.id=slugify(p.code+'-copy-'+Date.now().toString(36)); p.code=p.code+'-COPY'; p.name=p.name+' (Copy)'; p.status='draft'; p.featured=false;
   await d.insert(schema.products).values({id:p.id,code:p.code,categoryId:p.cat,status:'draft',isFeatured:false,featuredSort:0,sortOrder:999,data:p});
   await audit(user.id,'duplicate','product',p.id,{from:body.id},ip(req)); refresh(); return NextResponse.json({ok:true,product:p});
  }
  if(action==='archiveProduct'||action==='deleteProduct'){
   if(action==='deleteProduct'){adminOnly();await d.delete(schema.products).where(eq(schema.products.id,body.id));}
   else{const rows=await d.select().from(schema.products).where(eq(schema.products.id,body.id)).limit(1);if(rows.length){const p={...rows[0].data,status:'archived',featured:false};await d.update(schema.products).set({status:'archived',isFeatured:false,data:p}).where(eq(schema.products.id,body.id));}}
   await audit(user.id,action,'product',body.id,{},ip(req)); refresh(); return NextResponse.json({ok:true});
  }
  if(action==='saveCategory'){
   const c={...body.category}; const id=c.id||slugify(c.name); if(!c.name)throw new Error('Category name required');
   const vals={id,data:{...c,id},sortOrder:Number(c.sort||0),isPublished:c.isPublished!==false};
   const existing=await d.select().from(schema.categories).where(eq(schema.categories.id,id)).limit(1);
   if(existing.length)await d.update(schema.categories).set(vals).where(eq(schema.categories.id,id)); else await d.insert(schema.categories).values(vals);
   await audit(user.id,'save','category',id,{},ip(req)); refresh(); return NextResponse.json({ok:true,category:vals.data});
  }
  if(action==='deleteCategory'){
   adminOnly(); const prods=await d.select().from(schema.products).where(eq(schema.products.categoryId,body.id));
   if(prods.length)throw new Error('Move or archive products in this category first');
   await d.delete(schema.categories).where(eq(schema.categories.id,body.id));
   await audit(user.id,'delete','category',body.id,{},ip(req)); refresh(); return NextResponse.json({ok:true});
  }
  if(action==='saveSettings'){
   const s=body.settings||{}; const clean:any={}; for(const [k,v] of Object.entries(s)){if(['string','number','boolean'].includes(typeof v))clean[k]=typeof v==='string'?String(v).slice(0,300):v}
   const settings={...clean,featuredCount:[4,8,12].includes(Number(s.featuredCount))?Number(s.featuredCount):4,featuredTitle:String(s.featuredTitle||'Grades Our Customers Enquire About Most').slice(0,120)};
   await d.insert(schema.siteSettings).values({key:'homepage',value:settings}).onDuplicateKeyUpdate({set:{value:settings}});
   if(Array.isArray(body.featuredOrder)){
    const all=await d.select().from(schema.products);
    for(const r of all){const idx=body.featuredOrder.indexOf(r.id);const p={...r.data,featured:idx>=0,featuredSort:idx>=0?idx:0};await d.update(schema.products).set({isFeatured:idx>=0,featuredSort:idx>=0?idx:0,data:p}).where(eq(schema.products.id,r.id));}
   }
   await audit(user.id,'save','settings','homepage',settings,ip(req)); refresh(); return NextResponse.json({ok:true,settings});
  }
  if(action==='saveUser'){
   adminOnly(); const u={...body.user}; if(!u.email||!u.name)throw new Error('Name and email required');
   if(u.id){const set:any={name:u.name,email:u.email.toLowerCase(),role:u.role||'editor',isActive:u.isActive!==false};if(u.password){if(!passwordOk(String(u.password)))throw new Error('Password must be at least 10 characters with letters and numbers');set.passwordHash=hashPassword(u.password);set.mustChangePassword=true;}await d.update(schema.users).set(set).where(eq(schema.users.id,u.id));}
   else{if(!passwordOk(String(u.password||'')))throw new Error('Password must be at least 10 characters with letters and numbers');u.id=crypto.randomUUID();await d.insert(schema.users).values({id:u.id,name:u.name,email:u.email.toLowerCase(),passwordHash:hashPassword(u.password),role:u.role||'editor',isActive:true,mustChangePassword:true});}
   await audit(user.id,'save','user',u.id,{email:u.email,role:u.role},ip(req)); return NextResponse.json({ok:true});
  }
  if(action==='deleteUser'){adminOnly();if(body.id===user.id)throw new Error('You cannot delete yourself');await d.delete(schema.users).where(eq(schema.users.id,body.id));await audit(user.id,'delete','user',body.id,{},ip(req));return NextResponse.json({ok:true})}
  if(action==='createBackup'){adminOnly();const backup=await createDbBackup('manual');await audit(user.id,'backup','settings','database',{file:backup.file,bytes:backup.bytes},ip(req));return NextResponse.json({ok:true,backup:{file:backup.file,bytes:backup.bytes,counts:backup.counts}})}
  if(action==='dbHealth'){adminOnly();return NextResponse.json({ok:true,health:await dbHealth()})}
  if(action==='exportCatalog'){adminOnly();const catalog=await getCatalog(true);
   const esc=(v:any)=>'"'+String(v??'').replace(/"/g,'""')+'"';
   const rows=[['code','name','category','status','featured','description','applications','packaging'].join(',')];
   for(const g of catalog.grades)rows.push([g.code,g.name,g.cat,g.status,g.featured?'yes':'no',g.desc,(g.apps||[]).join('; '),(g.pack||[]).join('; ')].map(esc).join(','));
   await audit(user.id,'export','settings','catalogue',{rows:rows.length-1},ip(req));
   return NextResponse.json({ok:true,csv:rows.join('\n'),filename:'alkora-catalogue.csv'})}
  return NextResponse.json({error:'Unknown action'},{status:400});
 }catch(e:any){return NextResponse.json({error:e.message||'Failed'},{status:400})}
}
