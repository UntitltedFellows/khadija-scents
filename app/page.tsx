import { getDb } from "../db";
import { products } from "../db/schema";
import { desc } from "drizzle-orm";
import { brand } from "../brand";
import Storefront from "./storefront";
export const dynamic="force-dynamic";
export default async function Home(){const items=await getDb().select().from(products).orderBy(desc(products.createdAt));return <Storefront brand={brand} initial={items}/>;}
