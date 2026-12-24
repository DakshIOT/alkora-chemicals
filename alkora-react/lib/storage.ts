import fs from 'fs'; import path from 'path'; import crypto from 'crypto';
// Persistent uploads outside deploy tree, same proven pattern as visitor counter.
export function uploadsDir(){
 if(process.env.UPLOADS_DIR)return process.env.UPLOADS_DIR;
 const cwd=process.cwd();
 const m=cwd.match(/^(.*\/domains\/[^/]+)\//);
 if(m)return path.join(m[1],'uploads');
 if(process.env.HOME)return path.join(process.env.HOME,'alkora-uploads');
 return path.join(cwd,'.data','uploads');
}
export function backupsDir(){
 if(process.env.BACKUPS_DIR)return process.env.BACKUPS_DIR;
 const m=process.cwd().match(/^(.*\/domains\/[^/]+)\//);
 if(m)return path.join(m[1],'backups');
 if(process.env.HOME)return path.join(process.env.HOME,'alkora-backups');
 return path.join(process.cwd(),'.data','backups');
}
export function snapshotPath(){
 const m=process.cwd().match(/^(.*\/domains\/[^/]+)\//);
 return process.env.CATALOG_SNAPSHOT_FILE||(m?path.join(m[1],'.alkora-catalog-snapshot.json'):path.join(process.cwd(),'.data','catalog-snapshot.json'));
}
export async function saveUpload(file:File,kind:string){
 if(!['image','gallery','category','tds','sds'].includes(kind))throw new Error('Invalid upload type');
 if(file.size>20*1024*1024)throw new Error('File must be under 20 MB');
 const buf=Buffer.from(await file.arrayBuffer());
 const isPdf=kind==='tds'||kind==='sds'||file.type==='application/pdf';
 if(isPdf){ if(buf.subarray(0,4).toString()!=='%PDF')throw new Error('Only PDF files are allowed for documents'); if(buf.length>20*1024*1024)throw new Error('PDF must be under 20 MB'); }
 else if(buf.length>8*1024*1024)throw new Error('Image must be under 8 MB');
 const dir=uploadsDir(); await fs.promises.mkdir(dir,{recursive:true});
 const id=crypto.randomUUID().replace(/-/g,'').slice(0,16);
 if(isPdf){const name=`${kind}-${id}.pdf`;await fs.promises.writeFile(path.join(dir,name),buf);return `/uploads/${name}`;}
 try{
  const sharp=(await import('sharp')).default;
  const name=`img-${id}.webp`;
  await sharp(buf).rotate().resize({width:1600,height:1200,fit:'inside',withoutEnlargement:true}).webp({quality:84}).toFile(path.join(dir,name));
  return `/uploads/${name}`;
 }catch(e:any){throw new Error('Image could not be processed. Please upload a JPG, PNG or WebP image.')}
}
export function uploadFilePath(name:string){
 const clean=path.basename(name); return path.join(uploadsDir(),clean);
}
