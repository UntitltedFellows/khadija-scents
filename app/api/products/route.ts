import { NextRequest, NextResponse } from "next/server";
import { desc } from "drizzle-orm";
import { getDb } from "../../../db";
import { products } from "../../../db/schema";
import { getChatGPTUser } from "../../chatgpt-auth";
import { brand } from "../../../brand";
export const dynamic = "force-dynamic";
const allowed = (email: string) => brand.adminEmails.includes(email.toLowerCase());
export async function GET() {
  const rows = await getDb().select().from(products).orderBy(desc(products.createdAt));
  return NextResponse.json(rows);
}
export async function POST(req: NextRequest) {
  const user = await getChatGPTUser();
  if (!user || !allowed(user.email)) return NextResponse.json({error:"Forbidden"},{status:403});
  const form = await req.formData();
  const name = String(form.get("name") || "").trim().slice(0,90);
  const category = String(form.get("category") || "").trim().slice(0,50);
  const description = String(form.get("description") || "").trim().slice(0,600);
  const rawPrice = String(form.get("price") || "").trim();
  const price = rawPrice === "" ? null : Number(rawPrice);
  if (!name || !category || (price !== null && (!Number.isSafeInteger(price) || price < 0))) return NextResponse.json({error:"Check the name, category and price."},{status:400});
  const file = form.get("image");
  let imageKey: string | null = null;
  let imageBytes = 0;
  if (file instanceof File && file.size > 0) {
    if (file.size > 5_000_000 || !["image/jpeg","image/png","image/webp"].includes(file.type)) return NextResponse.json({error:"Use a JPG, PNG or WebP under 5 MB."},{status:400});
    imageKey = crypto.randomUUID();
    imageBytes = file.size;
    const {env} = await import("cloudflare:workers");
    if (!env.BUCKET) return NextResponse.json({error:"Photo storage unavailable"},{status:503});
    await env.BUCKET.put(imageKey, await file.arrayBuffer(), {httpMetadata:{contentType:file.type}});
  }
  const row = {id:crypto.randomUUID(),name,category,description,price,imageKey,imageBytes,available:1,createdAt:new Date().toISOString()};
  await getDb().insert(products).values(row);
  return NextResponse.json(row,{status:201});
}
