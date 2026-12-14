import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { env } from "cloudflare:workers";
import { getDb } from "../../../../db";
import { products } from "../../../../db/schema";
export const dynamic="force-dynamic";
export async function GET(_req:Request,{params}:{params:Promise<{key:string}>}) {
  const {key}=await params;
  const row=await getDb().select({id:products.id}).from(products).where(eq(products.imageKey,key)).get();
  if(!row) return new Response(null,{status:404});
  const object=await env.BUCKET?.get(key);
  if(!object) return new Response(null,{status:404});
  return new Response(object.body,{headers:{"Content-Type":object.httpMetadata?.contentType||"image/jpeg","Cache-Control":"public, max-age=3600","X-Content-Type-Options":"nosniff"}});
}
