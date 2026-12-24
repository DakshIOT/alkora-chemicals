import crypto from 'crypto'; import {cookies} from 'next/headers';
import {getDb,ensureDb,schema,eq,verifyPassword} from './catalog';
export const COOKIE='alkora_admin_session';
const hashToken=(t:string)=>crypto.createHash('sha256').update(t).digest('hex');
export async function currentUser(){
 if(!(await ensureDb()))return null;
 const token=(await cookies()).get(COOKIE)?.value; if(!token)return null;
 const d=getDb(); const rows=await d.select().from(schema.sessions).where(eq(schema.sessions.id,hashToken(token))).limit(1);
 if(!rows.length||new Date(rows[0].expiresAt)<new Date())return null;
 const users=await d.select().from(schema.users).where(eq(schema.users.id,rows[0].userId)).limit(1);
 if(!users.length||!users[0].isActive)return null;
 const u=users[0]; return {id:u.id,name:u.name,email:u.email,role:u.role,mustChangePassword:!!u.mustChangePassword};
}
export async function login(email:string,password:string,ip:string,ua:string){
 if(!(await ensureDb()))throw new Error('Database is not configured yet');
 const d=getDb();
 const recent=await d.select().from(schema.loginAttempts).where(eq(schema.loginAttempts.email,email.toLowerCase()));
 const recentFails=recent.filter((r:any)=>!r.success&&Date.now()-new Date(r.createdAt).getTime()<15*60*1000);
 const ipFails=recentFails.filter((r:any)=>r.ip===ip).length;
 if(ipFails>=8||recentFails.length>=10)throw new Error('Too many failed attempts. Try again in 15 minutes.');
 const users=await d.select().from(schema.users).where(eq(schema.users.email,email.toLowerCase())).limit(1);
 const ok=users.length&&users[0].isActive&&verifyPassword(password,users[0].passwordHash); if(!users.length)verifyPassword(password,'scrypt:00:00');
 await d.insert(schema.loginAttempts).values({id:crypto.randomUUID(),email:email.toLowerCase(),ip,success:!!ok});
 if(!ok)throw new Error('Email or password is incorrect');
 const token=crypto.randomBytes(32).toString('hex');
 await d.insert(schema.sessions).values({id:hashToken(token),userId:users[0].id,expiresAt:new Date(Date.now()+7*24*3600*1000),ip,userAgent:ua});
 await d.update(schema.users).set({lastLoginAt:new Date()}).where(eq(schema.users.id,users[0].id));
 (await cookies()).set(COOKIE,token,{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',path:'/',maxAge:7*24*3600});
 return {id:users[0].id,name:users[0].name,email:users[0].email,role:users[0].role,mustChangePassword:!!users[0].mustChangePassword};
}
export async function logout(){
 const token=(await cookies()).get(COOKIE)?.value;
 if(token&&await ensureDb()){try{await getDb().delete(schema.sessions).where(eq(schema.sessions.id,hashToken(token)))}catch{}}
 (await cookies()).delete(COOKIE);
}
