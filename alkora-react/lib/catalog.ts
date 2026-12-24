import fs from 'fs'; import path from 'path'; import crypto from 'crypto';
import {drizzle} from 'drizzle-orm/mysql2'; import mysql from 'mysql2/promise';
import {eq,asc,desc} from 'drizzle-orm';
import * as schema from './db/schema';
import {CATS as STATIC_CATS,GRADES as STATIC_GRADES,INDUSTRIES,APPLICATIONS} from './data';
import {snapshotPath,backupsDir} from './storage';
export const FEATURED_DEFAULT=['ak-240','ep-450','pe-230','ah-60'];
export function staticCatalog():any{
 const grades=(STATIC_GRADES as any[]).map((g,i)=>({...g,img:g.img||`/assets/alkora/${g.id}.jpg`,gallery:g.gallery&&g.gallery.length?g.gallery:[`/assets/alkora/${g.id}.jpg`,`/assets/alkora/${g.id}-2.jpg`,`/assets/alkora/${g.id}-3.jpg`],featured:FEATURED_DEFAULT.includes(g.id),featuredSort:FEATURED_DEFAULT.indexOf(g.id),sort:i,status:'published',longDesc:'',seoTitle:'',seoDescription:'',tdsUrl:'',sdsUrl:'',suggested:false}));
 return {cats:JSON.parse(JSON.stringify(STATIC_CATS)),grades,industries:INDUSTRIES,applications:APPLICATIONS,settings:{featuredCount:4,featuredTitle:'Grades Our Customers Enquire About Most'},source:'static'};
}
let pool:any=null,db:any=null,ready:Promise<boolean>|null=null,cache:{at:number,data:any}|null=null;
export function dbConfigured(){return !!(process.env.DATABASE_URL||process.env.DB_HOST)}
export function getDb(){
 if(db)return db; if(!dbConfigured())return null;
 const url=process.env.DATABASE_URL||`mysql://${encodeURIComponent(process.env.DB_USER||'')}:${encodeURIComponent(process.env.DB_PASSWORD||'')}@${process.env.DB_HOST}:${process.env.DB_PORT||3306}/${process.env.DB_NAME}`;
 pool=mysql.createPool({uri:url,connectionLimit:5,connectTimeout:4000});
 db=drizzle(pool,{schema,mode:'default'}); return db;
}
export function getPool(){getDb();return pool}
export function hashPassword(pw:string){const salt=crypto.randomBytes(16);return `scrypt:${salt.toString('hex')}:${crypto.scryptSync(pw,salt,64).toString('hex')}`}
export function verifyPassword(pw:string,stored:string){try{const[,salt,hash]=stored.split(':');const calc=crypto.scryptSync(pw,Buffer.from(salt,'hex'),64);return crypto.timingSafeEqual(calc,Buffer.from(hash,'hex'))}catch{return false}}
const TEMP_ADMIN_HASH=''; // set ADMIN_TEMP_PASSWORD env on first seed; never commit a real hash
async function ensure(){
 const d=getDb(); if(!d)return false;
 const stmts=[
 `CREATE TABLE IF NOT EXISTS admin_users (id varchar(64) PRIMARY KEY,name varchar(120) NOT NULL,email varchar(190) NOT NULL UNIQUE,password_hash text NOT NULL,role varchar(20) NOT NULL DEFAULT 'editor',is_active boolean NOT NULL DEFAULT true,must_change_password boolean NOT NULL DEFAULT false,last_login_at datetime NULL,created_at timestamp DEFAULT CURRENT_TIMESTAMP)`,
 `CREATE TABLE IF NOT EXISTS admin_sessions (id varchar(128) PRIMARY KEY,user_id varchar(64) NOT NULL,expires_at datetime NOT NULL,ip varchar(64),user_agent text,created_at timestamp DEFAULT CURRENT_TIMESTAMP)`,
 `CREATE TABLE IF NOT EXISTS categories (id varchar(80) PRIMARY KEY,data json NOT NULL,sort_order int NOT NULL DEFAULT 0,is_published boolean NOT NULL DEFAULT true,updated_at timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)`,
 `CREATE TABLE IF NOT EXISTS products (id varchar(120) PRIMARY KEY,code varchar(40) NOT NULL,category_id varchar(80) NOT NULL,status varchar(20) NOT NULL DEFAULT 'draft',is_featured boolean NOT NULL DEFAULT false,featured_sort int NOT NULL DEFAULT 0,sort_order int NOT NULL DEFAULT 0,data json NOT NULL,created_at timestamp DEFAULT CURRENT_TIMESTAMP,updated_at timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)`,
 "CREATE TABLE IF NOT EXISTS site_settings (`key` varchar(80) PRIMARY KEY,value json NOT NULL)",
 `CREATE TABLE IF NOT EXISTS audit_log (id varchar(64) PRIMARY KEY,user_id varchar(64),action varchar(80) NOT NULL,entity varchar(80) NOT NULL,entity_id varchar(120),detail json,ip varchar(64),created_at timestamp DEFAULT CURRENT_TIMESTAMP)`,
 `CREATE TABLE IF NOT EXISTS login_attempts (id varchar(64) PRIMARY KEY,email varchar(190) NOT NULL,ip varchar(64),success boolean NOT NULL DEFAULT false,created_at timestamp DEFAULT CURRENT_TIMESTAMP)`];
 for(const s of stmts)await pool.query(s);
 const seeded=await d.select().from(schema.siteSettings).where(eq(schema.siteSettings.key,'seeded')).limit(1);
 const existing=await d.select().from(schema.products).limit(1);
 if(!seeded.length&&existing.length)await d.insert(schema.siteSettings).values({key:'seeded',value:true});
 if(!seeded.length&&!existing.length){
  const c=staticCatalog();
  for(const [i,k] of Object.keys(c.cats).entries())await d.insert(schema.categories).values({id:k,data:c.cats[k],sortOrder:i,isPublished:true});
  for(const g of c.grades)await d.insert(schema.products).values({id:g.id,code:g.code,categoryId:g.cat,status:'published',isFeatured:!!g.featured,featuredSort:g.featuredSort||0,sortOrder:g.sort,data:g});
  await d.insert(schema.siteSettings).values({key:'homepage',value:c.settings});
  await d.insert(schema.siteSettings).values({key:'industries',value:INDUSTRIES});
  await d.insert(schema.siteSettings).values({key:'applications',value:APPLICATIONS});
  await d.insert(schema.siteSettings).values({key:'seeded',value:true});
 }
 // Clear false 'suggested' flags on seeded grades (SEO-only autofill)
 try{const seedIds=new Set((STATIC_GRADES as any[]).map((g:any)=>g.id));const rows=await d.select().from(schema.products);
 for(const r of rows){const dd:any=r.data||{};const fields=Array.isArray(dd.suggestedFields)?dd.suggestedFields:[];
  if(seedIds.has(r.id)&&dd.suggested&&fields.every((f:string)=>f==='seoTitle'||f==='seoDescription')){
   await d.update(schema.products).set({data:{...dd,suggested:false,suggestedFields:[]}}).where(eq(schema.products.id,r.id));}}}catch(e:any){console.error('suggested cleanup',e?.message)}
 // Indexes for admin/catalog queries (idempotent; ignore if exist)
 const idx=[`CREATE INDEX idx_products_status_cat ON products(status,category_id)`,`CREATE INDEX idx_products_featured ON products(is_featured,featured_sort)`,`CREATE INDEX idx_products_code ON products(code)`,`CREATE INDEX idx_audit_created ON audit_log(created_at)`,`CREATE INDEX idx_sessions_user ON admin_sessions(user_id)`,`CREATE INDEX idx_sessions_expires ON admin_sessions(expires_at)`,`CREATE INDEX idx_login_email_created ON login_attempts(email,created_at)`,`CREATE INDEX idx_categories_sort ON categories(sort_order)`];
 for(const q of idx){try{await pool.query(q)}catch{}}
 await cleanupOldActivity().catch(()=>{});
 maybeNightlyBackup().catch(()=>{});
 const admins=await d.select().from(schema.users).limit(1);
 const seededNow=await d.select().from(schema.siteSettings).where(eq(schema.siteSettings.key,'seeded')).limit(1);
 if(!admins.length&&!seeded.length)await d.insert(schema.users).values({id:crypto.randomUUID(),name:'Alkora Admin',email:'info@alkorachemicals.com',passwordHash:process.env.ADMIN_TEMP_PASSWORD?hashPassword(process.env.ADMIN_TEMP_PASSWORD):TEMP_ADMIN_HASH,role:'admin',isActive:true,mustChangePassword:true});
 return true;
}


export async function ensureDb(){if(!dbConfigured())return false;if(!ready)ready=ensure().catch(e=>{console.error('DB ensure failed',e?.message);ready=null;return false});return ready}
export function invalidateCatalog(){cache=null}
async function readDbCatalog(includeAll=false){
 const d=getDb();
 const catsRows=await d.select().from(schema.categories).orderBy(asc(schema.categories.sortOrder));
 const prodRows=await d.select().from(schema.products).orderBy(asc(schema.products.sortOrder));
 const setRows=await d.select().from(schema.siteSettings);
 const settings:any={};for(const r of setRows)settings[r.key]=r.value;
 const cats:any={};for(const r of catsRows)if(includeAll||r.isPublished)cats[r.id]={...r.data,id:r.id,sort:r.sortOrder,isPublished:!!r.isPublished};
 const grades=prodRows.filter((r:any)=>includeAll||r.status==='published').map((r:any)=>({...r.data,id:r.id,code:r.code,cat:r.categoryId,status:r.status,featured:!!r.isFeatured,featuredSort:r.featuredSort,sort:r.sortOrder}));
 return {cats,grades,industries:settings.industries||INDUSTRIES,applications:settings.applications||APPLICATIONS,settings:{featuredCount:4,featuredTitle:'Grades Our Customers Enquire About Most',siteName:'Alkora Chemicals',phone:'+91 89750 90043',phone2:'+91 84217 22567',whatsapp:'918975090043',email:'info@alkorachemicals.com',address:'Shop 2B, Ground Floor, 94 Dinath Building, Cadell Road, Mahim, Mumbai 400016, Maharashtra, India',hours:'Mon–Sat, 9:00 AM – 7:00 PM IST',...(settings.homepage||{})},source:'db'};
}
export async function getCatalog(includeAll=false){
 if(process.env.CATALOG_SOURCE==='static'&&!includeAll)return staticCatalog();
 if(!includeAll&&cache&&Date.now()-cache.at<15000)return cache.data;
 try{
  if(await ensureDb()){
   const data=await readDbCatalog(includeAll);
   if(true){if(!includeAll){cache={at:Date.now(),data};try{await fs.promises.mkdir(path.dirname(snapshotPath()),{recursive:true});await fs.promises.writeFile(snapshotPath(),JSON.stringify(data))}catch{}}return data}
  }
 }catch(e:any){console.error('Catalog DB read failed',e?.message)}
 try{const snap=JSON.parse(await fs.promises.readFile(snapshotPath(),'utf8'));snap.source='snapshot';return snap}catch{}
 return staticCatalog();
}

export const ACTIVITY_RETENTION_DAYS=60;
let lastCleanup=0;
export async function cleanupOldActivity(){
 const now=Date.now(); if(now-lastCleanup<3600*1000)return 0; lastCleanup=now;
 const d=getDb(); if(!d)return 0;
 const [r]:any=await pool.query(`DELETE FROM audit_log WHERE created_at < (NOW() - INTERVAL ${ACTIVITY_RETENTION_DAYS} DAY)`);
 await pool.query(`DELETE FROM login_attempts WHERE created_at < (NOW() - INTERVAL 30 DAY)`).catch(()=>{});
 await pool.query(`DELETE FROM admin_sessions WHERE expires_at < NOW()`).catch(()=>{});
 return r?.affectedRows||0;
}
export async function createDbBackup(reason='manual'){
 const d=getDb(); if(!d)throw new Error('Database not configured');
 const tables=['admin_users','categories','products','site_settings','audit_log'];
 const dump:any={createdAt:new Date().toISOString(),reason,tables:{}};
 for(const t of tables){const [rows]:any=await pool.query(`SELECT * FROM \`${t}\``);
  dump.tables[t]=t==='admin_users'?rows.map((r:any)=>({...r,password_hash:'[redacted]'})):rows;}
 const dir=backupsDir(); await fs.promises.mkdir(dir,{recursive:true});
 const name=`alkora-db-backup-${new Date().toISOString().slice(0,10)}-${reason}.json`;
 const file=path.join(dir,name);
 await fs.promises.writeFile(file,JSON.stringify(dump,null,1));
 // rotation: keep newest 14 db backups
 const files=(await fs.promises.readdir(dir)).filter(f=>f.startsWith('alkora-db-backup-')).sort();
 for(const f of files.slice(0,Math.max(0,files.length-14)))await fs.promises.unlink(path.join(dir,f)).catch(()=>{});
 const st=await fs.promises.stat(file);
 return {file:name,path:file,bytes:st.size,counts:Object.fromEntries(Object.entries(dump.tables).map(([k,v]:any)=>[k,v.length]))};
}
let lastBackupCheck=0;
export async function maybeNightlyBackup(){
 const now=Date.now(); if(now-lastBackupCheck<3600*1000)return; lastBackupCheck=now;
 const dir=backupsDir(); const today=new Date().toISOString().slice(0,10);
 try{const files=await fs.promises.readdir(dir); if(files.some(f=>f.includes(today)&&f.startsWith('alkora-db-backup-')))return;}catch{}
 await createDbBackup('nightly');
}
export async function dbHealth(){
 const d=getDb(); if(!d)return {configured:false};
 const t0=Date.now(); await pool.query('SELECT 1'); const pingMs=Date.now()-t0;
 const tables=['admin_users','admin_sessions','categories','products','site_settings','audit_log','login_attempts'];
 const counts:any={}; const indexes:any={};
 for(const t of tables){const [[c]]:any=await pool.query(`SELECT COUNT(*) n FROM \`${t}\``);counts[t]=Number(c.n);
  const [ix]:any=await pool.query(`SHOW INDEX FROM \`${t}\``);indexes[t]=[...new Set(ix.map((r:any)=>r.Key_name))];}
 const [[orphans]]:any=await pool.query(`SELECT COUNT(*) n FROM products p LEFT JOIN categories c ON c.id=p.category_id WHERE c.id IS NULL`);
 const [[dupes]]:any=await pool.query(`SELECT COUNT(*) n FROM (SELECT LOWER(code) c FROM products GROUP BY LOWER(code) HAVING COUNT(*)>1) x`);
 const [[featured]]:any=await pool.query(`SELECT COUNT(*) n FROM products WHERE is_featured=1 AND status='published'`);
 const t1=Date.now(); await pool.query(`SELECT id,code,status FROM products ORDER BY sort_order LIMIT 50`); const catalogQueryMs=Date.now()-t1;
 // CRUD rollback test in transaction (nothing persists)
 let rollbackTest='failed';
 const conn=await pool.getConnection();
 try{await conn.beginTransaction();
  await conn.query(`INSERT INTO products (id,code,category_id,status,data) VALUES ('__qa_rollback__','QA-ROLLBACK',(SELECT id FROM categories LIMIT 1),'draft','{}')`);
  const [[chk]]:any=await conn.query(`SELECT COUNT(*) n FROM products WHERE id='__qa_rollback__'`);
  await conn.rollback();
  const [[after]]:any=await pool.query(`SELECT COUNT(*) n FROM products WHERE id='__qa_rollback__'`);
  rollbackTest=Number(chk.n)===1&&Number(after.n)===0?'passed':'failed';
 }catch(e:any){try{await conn.rollback()}catch{} rollbackTest='error: '+e.message}finally{conn.release()}
 // backup/restore test into temp table
 let restoreTest='failed';
 try{await pool.query(`CREATE TEMPORARY TABLE _qa_restore LIKE products`);
  await pool.query(`INSERT INTO _qa_restore SELECT * FROM products`);
  const [[c]]:any=await pool.query(`SELECT COUNT(*) n FROM _qa_restore`);
  restoreTest=Number(c.n)===counts.products?'passed':'failed';
  await pool.query(`DROP TEMPORARY TABLE _qa_restore`);
 }catch(e:any){restoreTest='error: '+e.message}
 let backupFiles:string[]=[]; try{backupFiles=(await fs.promises.readdir(backupsDir())).sort()}catch{}
 return {configured:true,pingMs,catalogQueryMs,counts,indexes,orphanProducts:Number(orphans.n),duplicateCodes:Number(dupes.n),featuredPublished:Number(featured.n),rollbackTest,restoreTest,backupsDir:backupsDir(),backupFiles};
}

export async function audit(userId:string|null,action:string,entity:string,entityId:string,detail:any,ip:string){
 try{const d=getDb();if(d){cleanupOldActivity().catch(()=>{});await d.insert(schema.auditLog).values({id:crypto.randomUUID(),userId,action,entity,entityId,detail,ip})}}catch{}
}
export {schema,eq,asc,desc};
