# Khadija Scents

A perfume storefront with a protected catalogue dashboard for Khadija Scents in Lagos.

**Live site:** https://khadija-scents.opaldeck64.chatgpt.site  
**Owner dashboard:** https://khadija-scents.opaldeck64.chatgpt.site/admin

Visitors can browse oil and spray perfumes, add priced items to a bag, and submit an order before continuing to WhatsApp. The dashboard lets an authorized owner add, update, hide and delete items and photos, review orders, and see photo storage usage. No payment is taken on the site.

## Development

This is a Vinext/React app built for ChatGPT Sites with Cloudflare D1 for catalogue and order records and R2 for uploaded photos.

```bash
npm ci
npm run db:generate
npm run dev
```

The tracked `.openai/hosting.json` identifies the Site and bindings. Do not commit local environment files or credentials. The published Site is managed through its Sites source repository; this public GitHub repository is a source mirror and does not auto-deploy.

## Content

Product names, prices, descriptions and photos are managed through `/admin`. The catalogue begins empty until the owner adds confirmed inventory.
