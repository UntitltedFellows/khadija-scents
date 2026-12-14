import { NextRequest,NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "../../../../db";
import { orders } from "../../../../db/schema";
import { getChatGPTUser } from "../../../chatgpt-auth";
import { brand } from "../../../../brand";
export const dynamic="force-dynamic";
export async function PATCH(req:NextRequest,{params}:{params:Promise<{id:string}>}){const u=await getChatGPTUser();if(!u||!brand.adminEmails.includes(u.email.toLowerCase()))return NextResponse.json({error:"Forbidden"},{status:403});const {id}=await params;const {status}=await req.json() as {status:string};if(!["new","contacted","completed"].includes(status))return NextResponse.json({error:"Invalid status"},{status:400});await getDb().update(orders).set({status}).where(eq(orders.id,id));return NextResponse.json({ok:true});}
