import fs from 'fs'; import {NextRequest,NextResponse} from 'next/server'; import {uploadFilePath} from '../../../lib/storage';
export const dynamic='force-dynamic'; export const runtime='nodejs';
const types:any={webp:'image/webp',jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',pdf:'application/pdf'};
export async function GET(_req:NextRequest,{params}:{params:Promise<{path:string[]}>}){
 const {path}=await params; const name=path[path.length-1]; const file=uploadFilePath(name);
 try{const buf=await fs.promises.readFile(file);const ext=name.split('.').pop()?.toLowerCase()||'';
 return new NextResponse(buf as any,{headers:{'Content-Type':types[ext]||'application/octet-stream','Cache-Control':'public, max-age=31536000, immutable','X-Content-Type-Options':'nosniff'}});}
 catch{return new NextResponse('Not found',{status:404})}
}
