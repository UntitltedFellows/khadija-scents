import { NextRequest,NextResponse } from "next/server";
import { desc,inArray } from "drizzle-orm";
import { getDb } from "../../../db";
import { orders,products } from "../../../db/schema";
import { getChatGPTUser } from "../../chatgpt-auth";
import { brand } from "../../../brand";
export const dynamic="force-dynamic";
export async function GET(){const u=await getChatGPTUser();if(!u||!brand.adminEmails.includes(u.email.toLowerCase()))return NextResponse.json({error:"Forbidden"},{status:403});return NextResponse.json(await getDb().select().from(orders).orderBy(desc(orders.createdAt)));}
export async function POST(req:NextRequest){
  if(!brand.store)return NextResponse.json({error:"Unavailable"},{status:404});
  const body=await req.json().catch(()=>null) as {customer?:string;phone?:string;items?:{id:string;qty:number}[]}|null;
  const customer=String(body?.customer||"").trim().slice(0,90);
  const phone=String(body?.phone||"").trim().slice(0,30);
  const selection=Array.isArray(body?.items)?body.items:[];
  if(!customer||!/^[+\d\s()-]{7,30}$/.test(phone)||selection.length<1||selection.length>30)return NextResponse.json({error:"Add your name, phone and at least one item."},{status:400});
  const ids=selection.map((v:unknown)=>String((v as {id?:string})?.id||""));
  const found=await getDb().select().from(products).where(inArray(products.id,ids));
  const byId=new Map(found.map(p=>[p.id,p]));
  let total=0;const clean=[];
  for(const item of selection){const p=byId.get(String(item?.id));const qty=Number(item?.qty);if(!p||!p.available||p.price===null||!Number.isSafeInteger(qty)||qty<1||qty>20)return NextResponse.json({error:"A selected item is unavailable."},{status:400});total+=p.price*qty;clean.push({id:p.id,name:p.name,qty,price:p.price});}
  if(!Number.isSafeInteger(total))return NextResponse.json({error:"Order too large"},{status:400});
  const id=crypto.randomUUID();await getDb().insert(orders).values({id,customer,phone,items:JSON.stringify(clean),total,status:"new",createdAt:new Date().toISOString()});return NextResponse.json({id,total,items:clean},{status:201});
}
