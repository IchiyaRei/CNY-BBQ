# CNY BBQ Gathering

A small React (Vite + MUI) website for the CNY BBQ: menu, a page per skewer, guest ordering,
email questions, and a password-protected host page with a prep list.

## Pages

| Page | What it does |
|---|---|
| `/` | Event header and the menu (filter by category, add sticks straight from a card) |
| `/menu/:id` | One skewer, big photo, description, what's on the stick, seasoning, quantity |
| `/order` | Guest order form. The cart is remembered on the guest's device until they send it |
| `/contact` | Email query form (plus a mailto link) |
| `/admin` | Host only: all orders, search, prep list (sticks and pieces per item), CSV download |

## How orders are stored without a database

```
Guest's browser --POST /api/order--> Vercel function --(secret)--> Google Apps Script --> Google Sheet
                                            \--> Resend email to you (every order, as a backup)
Host /admin --GET /api/orders (password)--> Vercel function --(secret)--> Google Apps Script --> rows
```

- The Google Sheet is the "database". It stays private in your Google account, and you can open
  it any time to read, edit or delete orders by hand.
- The Apps Script URL only answers requests that carry `SHEETS_SECRET`, and only the Vercel functions
  know it. Nothing secret is ever sent to the browser.
- Every order is also emailed to `HOST_EMAIL`. If the sheet is ever unreachable, the order is still
  accepted and the email is marked "NOT saved to the Google Sheet".
- An order only fails if both the sheet and the email fail. The guest then sees an error and can retry.

## 1. Set up the Google Sheet (about 5 minutes)

1. Create a new Google Sheet (any name).
2. Open Extensions > Apps Script. Delete what's there and paste in `google-apps-script/Code.gs`.
3. Change `SECRET` at the top to a long random string. You'll use the same value in Vercel.
4. Click Deploy > New deployment. Choose type "Web app", set Execute as: **Me** and
   Who has access: **Anyone**. Click Deploy and allow the permissions it asks for.
5. Copy the Web app URL (it ends in `/exec`). That is your `SHEETS_WEBHOOK_URL`.

If you edit `Code.gs` later, use Deploy > Manage deployments > Edit > Version: New version,
so the URL stays the same.

## 2. Environment variables

Add these in Vercel (Project > Settings > Environment Variables). For local testing, also put
them in a `.env` file. `.env.example` has the full list with notes.

| Variable | Value |
|---|---|
| `RESEND_API_KEY` | Your Resend key (same as the portfolio) |
| `HOST_EMAIL` | Where orders and questions go, e.g. `johanyongg@gmail.com` |
| `SHEETS_WEBHOOK_URL` | The Apps Script web app URL from step 1 |
| `SHEETS_SECRET` | The same string as `SECRET` in `Code.gs` |
| `ADMIN_PASSWORD` | Password for `/admin` |
| `RESEND_FROM` | Optional, see below |

About `RESEND_FROM`: with Resend's test sender (`onboarding@resend.dev`) you can only email your
own address, so only you get order emails. If you verify your own domain in Resend and set
`RESEND_FROM` (e.g. `CNY BBQ <bbq@yourdomain.com>`), guests who leave an email also get a confirmation.

## 3. Run it

```bash
npm install
npm run dev        # website only, at http://localhost:5173 (ordering/contact won't work)
npm run dev:full   # website + /api functions (needs the Vercel CLI: npm i -g vercel)
```

## 4. Deploy

Push to GitHub and import the repo in Vercel, or run `vercel` in this folder.
Vercel detects Vite automatically. Files in `/api` become serverless functions, and `vercel.json`
sends every other path to the React app so links like `/menu/prawn` work when refreshed.

## Editing the content

- Menu items, descriptions, limits: `src/data/menu.js` (shared by the website and the server checks)
- Date, time, venue, intro text: `src/data/event.js`
- Photos: `public/images/<item-id>.jpg`
- Colours: `src/theme.js`

`maxPerGuest` caps sticks per order. `limitedTotal` (quail eggs: 25) is shown to guests, and the
admin prep list flags it in red if total orders go over it.
