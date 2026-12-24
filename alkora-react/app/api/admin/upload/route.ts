import {NextRequest,NextResponse} from 'next/server';
import {currentUser} from '../../../../lib/auth'; import {saveUpload} from '../../../../lib/storage'; import {audit} from '../../../../lib/catalog';
export const dynamic='force-dynamic'; export const runtime='nodejs';
export async function POST(req:NextRequest){
 const origin=req.headers.get('origin'); if(origin){try{if(new URL(origin).host!==req.headers.get('host'))return NextResponse.json({error:'Request blocked (origin check)'},{status:403})}catch{return NextResponse.json({error:'Request blocked'},{status:403})}}
 const user=await currentUser(); if(!user)return NextResponse.json({error:'unauthorized'},{status:401});
 if(user.mustChangePassword)return NextResponse.json({error:'Please change your temporary password first'},{status:403});
 try{const form=await req.formData();const file=form.get('file') as File;const kind=String(form.get('kind')||'image');
 if(!file)throw new Error('No file selected');
 const url=await saveUpload(file,kind);
 await audit(user.id,'upload','media',url,{kind,name:file.name,size:file.size},req.headers.get('x-forwarded-for')||'local');
 return NextResponse.json({ok:true,url});}catch(e:any){return NextResponse.json({error:e.message},{status:400})}
}
