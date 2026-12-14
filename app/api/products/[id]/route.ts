import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "../../../../db";
import { products } from "../../../../db/schema";
import { getChatGPTUser } from "../../../chatgpt-auth";
import { brand } from "../../../../brand";
export const dynamic = "force-dynamic";
async function authorized() { const u=await getChatGPTUser(); return !!u && brand.adminEmails.includes(u.email.toLowerCase()); }
export async function PATCH(req: NextRequest, {params}:{params:Promise<{id:string}>}) {
  if (!await authorized()) return NextResponse.json({error:"Forbidden"},{status:403});
  const {id}=await params;
  const old=await getDb().select().from(products).where(eq(products.id,id)).get();
  if (!old) return NextResponse.json({error:"Not found"},{status:404});
  const form=await req.formData();
  const name=String(form.get("name")??old.name).trim().slice(0,90);
  const category=String(form.get("category")??old.category).trim().slice(0,50);
  const description=String(form.get("description")??old.description).trim().slice(0,600);
  const raw=String(form.get("price")??old.price??"").trim();
  const price=raw===""?null:Number(raw);
  const available=form.has("available")?Number(form.get("available")):old.available;
  if (!name||!category||(price!==null&&(!Number.isSafeInteger(price)||price<0))||![0,1].includes(available)) return NextResponse.json({error:"Invalid item"},{status:400});
  let imageKey=old.imageKey;
  let imageBytes=old.imageBytes;
  const file=form.get("image");
  if (file instanceof File&&file.size>0) {
    if(file.size>5_000_000||!["image/jpeg","image/png","image/webp"].includes(file.type)) return NextResponse.json({error:"Use a JPG, PNG or WebP under 5 MB."},{status:400});
    const {env}=await import("cloudflare:workers");
    if(!env.BUCKET) return NextResponse.json({error:"Photo storage unavailable"},{status:503});
    imageKey=crypto.randomUUID();
    imageBytes=file.size;
    await env.BUCKET.put(imageKey,await file.arrayBuffer(),{httpMetadata:{contentType:file.type}});
    if(old.imageKey) await env.BUCKET.delete(old.imageKey);
  }
  await getDb().update(products).set({name,category,description,price,available,imageKey,imageBytes}).where(eq(products.id,id));
  return NextResponse.json({ok:true});
}
export async function DELETE(_req:NextRequest,{params}:{params:Promise<{id:string}>}) {
  if(!await authorized()) return NextResponse.json({error:"Forbidden"},{status:403});
  const {id}=await params;
  const old=await getDb().select().from(products).where(eq(products.id,id)).get();
  if(!old) return NextResponse.json({error:"Not found"},{status:404});
  await getDb().delete(products).where(eq(products.id,id));
  if(old.imageKey){const {env}=await import("cloudflare:workers");await env.BUCKET?.delete(old.imageKey);}
  return NextResponse.json({ok:true});
}
