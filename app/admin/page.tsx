import { requireChatGPTUser } from "../chatgpt-auth";
import { brand } from "../../brand";
import Admin from "./ui";
export const dynamic="force-dynamic";
export default async function AdminPage(){const u=await requireChatGPTUser("/admin");if(!brand.adminEmails.includes(u.email.toLowerCase()))return <main className="admin-denied"><h1>Access restricted</h1><p>This dashboard belongs to {brand.name}.</p><a href="/">Go to site</a></main>;return <Admin name={brand.name} email={u.email} store={brand.store} categories={brand.categories}/>;}
