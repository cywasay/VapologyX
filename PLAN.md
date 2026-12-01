# VapologyX – plan to finish by 13 December 2026

Written 29 Nov 2026 after a full check of the code and the live database.
Claude access may end around 14–16 Dec, so everything is planned to be **done by Sat 13 Dec**, with a day of spare time.

---

## 1. Where things stand

**Built and working (tested with fake data and rolled-back database tests):**

| Area | What it does |
|---|---|
| Shop | Home, Devices / Coils / Bottles / Disposables shelves, product pages, search, cart, checkout, order page, Track order, About, Contact (with map), FAQ, Shipping, Terms, Privacy, 404, age gate |
| Counter | Sell (Cash / Bank / Wallet), Received box (discount / extra charged), receipt + print, void, refill bottles, restock, remove stock, stock history, expenses, cash out, day close + lock, Loyalty Club box |
| Admin | Overview (sales chart, low stock), Orders, Products (photos, sale tag, cost, barcode), Excel import, Monthly closing (owner's Excel logic), fixed assets, Customers (loyalty), Messages inbox + bell, Settings (profile, password, delivery fee) |
| Database | All money logic lives in the database, admin-only, every stock change logged |

Type-check and lint pass with no errors (29 Nov).

**Big caveat:** almost everything in admin has only been checked with fake data, because Claude can't log in. **A real click-through with the admin login is still needed** (Phase 2.2).

---

## 2. Not working or unfinished right now

| # | Problem | Where | Who decides |
|---|---|---|---|
| 1 | ~~"Send on WhatsApp" on the receipt does nothing~~ ✅ Fixed 30 Nov (1.3) | Counter → receipt | Done |
| 2 | ~~Admin "Forgot password" does nothing~~ ✅ Fixed 30 Nov (1.4); needs step 2.5 to work end to end | `/admin/forgot-password` | Done |
| 3 | ~~Customer "Log in" leads nowhere useful~~ ✅ Built 1 Dec (1.6): My account with orders, wishlist, points and saved details. Password reset for customers not built (you didn't pick it). | Shop header → My account | Done |
| 4 | ~~No alert for new online orders~~ ✅ Fixed 30 Nov (1.2) | Admin + counter | Done |
| 5 | **Email alerts are off**: no Resend key in Supabase Vault yet | Messages (and orders later) | **You**: add the key |
| 6 | **81 of 83 products have no photo** (they show the drawn picture) | Shop | **Owner**: send photos |
| 7 | **Inventory is still mock** (83 test products, mock prices) | Everywhere | **Owner**: send the real Excel |
| 8 | ~~Terms page heading said "Sample layout only…"~~ Fixed 1 Dec. The terms text itself is the owner's; whether a lawyer checks it is his call. | `/terms` | **Owner**: confirm terms are final |
| 9 | **Demo notice** in the top bar, footer and site description, and search engines are told to stay away | Whole shop | At launch (owner said: once products and prices are final) |
| 10 | **Test data in the live database**: 4 orders, 2 sales, 8 messages, and **November locked** in monthly closing | Database | **You**: OK to wipe before launch |
| 11 | **The site isn't online anywhere yet** (no Vercel project, no domain) | – | **You / owner**: plans and domain |
| 12 | **GitHub is still being tampered with** (4 times; fake commits appear minutes after each push) | GitHub | **You**: must be fixed **before** Vercel is connected, or Vercel would build the attacker's code |
| 13 | ~~Loyalty: staff must ask for the full mobile every visit~~ ✅ Fixed 30 Nov (1.1) | Counter | Done |

---

## 3. Not built yet

| Module | Effort | Status |
|---|---|---|
| **Find a loyalty member by name or last 4 digits** at the counter | 0.5 day | ✅ Done 30 Nov |
| **New-order alert**: bell + toast + sound in admin, like messages | 1 day | ✅ Done 30 Nov |
| **WhatsApp buttons (free, no API)**: receipt to customer; order dialog "Message customer" with a ready text | 1 day | ✅ Done 30 Nov (wording: owner may change) |
| **Admin password reset by email** | 0.5 day | ✅ Done 30 Nov (needs step 2.5; better with Resend) |
| **Email alert for new orders** (same as messages) | 0.5 day | After the Resend key |
| **Owner vs staff login**: staff use the counter only, can't see cost, profit or closing | 1.5 days | **Owner decides** |
| **Courier + tracking number** on an order, shown on Track order | 1 day | **Owner decides** |
| **Daily profit** (Excel N6/N7: profit from one closing to the next) shown at day close | 1 day | **Owner confirms** exact meaning |
| **Download / print monthly closing** (Excel or PDF) | 1 day | **Owner decides** |
| **Bank account details** shown after a bank-transfer order | 0.5 day | **Owner sends** details |
| **Customer accounts** (orders, wishlist, Loyalty points, saved details and addresses) | 1 day | ✅ Done 1 Dec (1.6) |
| **Suppliers list** in admin, picked when adding stock | 0.5–1 day | ✅ Done 1 Dec (1.7) |
| **Edit all site text from admin** (store details, home headlines, About, FAQ, Shipping, Terms, Privacy) | 2 days | ✅ Done 1 Dec (1.8) |
| **Card payments online** | ? | **Owner**: needs a merchant account with a gateway (Safepay, PayFast, JazzCash…) |
| **Coil-fit rules page** (today rules are added by SQL) | 1 day | Optional, after real inventory |
| **Go-live setup**: Vercel Pro, Supabase Pro, domain, site address, email domain, remove noindex and demo notice, wipe test data | 1 day | Needs you + owner (money, domain) |

---

## 4. Phases

Each phase starts only on what it waits for. **Phase 1 waits on nobody**, so it runs first. Phases 2 and 3 run alongside it as soon as you and the owner can answer.

### Phase 1 – Claude builds alone (30 Nov – 4 Dec) · waits on nobody · all done (1.1–1.8)
| # | Task | Effort | Status |
|---|---|---|---|
| 1.1 | Loyalty: find a member by **name or last 4 digits** at the counter | 0.5 day | ✅ Done 30 Nov |
| 1.2 | **New-order alert** in admin: bell + toast + sound, like messages | 1 day | ✅ Done 30 Nov |
| 1.3 | **WhatsApp buttons (free, no API)**: receipt to customer, "Message customer" on an order. Simple default text the owner can change later. | 1 day | ✅ Done 30 Nov |
| 1.4 | **Admin password reset** by email (Supabase's built-in email; better once Resend is set up) | 0.5 day | ✅ Done 30 Nov |
| 1.5 | Tidy-up: Terms heading wording made neutral, the loyalty migration files matched to the live database, `HANDOFF.md` updated | 0.5 day | ✅ Done 1 Dec |
| 1.6 | **Customer accounts** (you asked 1 Dec): My account with orders (details, Buy again), wishlist hearts, Loyalty points, saved details and addresses that fill checkout | 1 day | ✅ Done 1 Dec |
| 1.6b | **Website accounts** in admin Customers (you asked 1 Dec): list of registered customers with orders and saved addresses, read only | 0.5 day | ✅ Done 1 Dec |
| 1.7 | **Suppliers** (you asked 1 Dec): Admin → Suppliers (add, edit, remove; deliveries, units, last delivery), picked in Counter → Restock → Add stock, shown in Stock history | 0.5–1 day | ✅ Done 1 Dec |
| 1.8 | **Edit all site text from admin** (you asked 1 Dec): Admin → Site text (store details, home, About, FAQ, Shipping, Terms, Privacy, Contact), each part saved on its own with "Use the original text" | 2 days | ✅ Done 1 Dec |

### Phase 2 – Needs you (start any time, in parallel)
| # | Task | Unblocks |
|---|---|---|
| 2.1 | **Secure GitHub** (tokens, SSH and deploy keys, GitHub Apps, Actions, collaborators, branch protection) | Phase 5 (go-live) |
| 2.2 | **Admin click-through** with the real login: counter, orders, closing, loyalty. Send me what breaks. | Bug fixes |
| 2.3 | Resend account + key in Supabase Vault (`resend_api_key`, `alert_email_to`); also set Resend as Supabase's email sender (Authentication → SMTP) so reset emails reach anyone | Email alerts for messages + orders (Claude: 0.5 day), reliable reset emails |
| 2.4 | Send the owner the questions in section 5 | Phase 3 |
| 2.5 | Supabase → Authentication → URL Configuration: add `http://localhost:3000/auth/callback` to Redirect URLs, then try "Forgot password" with your admin email | Password reset works |

### Phase 3 – Needs the owner's answers (about 4–6 Dec)
| # | Task | Effort |
|---|---|---|
| 3.1 | Staff vs owner login (staff can't see cost, profit, closing) | 1.5 days |
| 3.2 | Courier + tracking number on orders, shown on Track order | 1 day |
| 3.3 | Bank details after a bank-transfer order; keep or drop cash on delivery | 0.5 day |
| 3.4 | ~~Customer Log in~~ built as My account (1.6). Owner only confirms he wants it. | – |
| 3.5 | Daily profit (Excel N6/N7) at day close | 1 day |
| 3.6 | Download / print the monthly closing | 1 day |
| 3.7 | Confirm the loyalty "1,000 minimum" rule and final Terms text | text only |

### Phase 4 – Real data (about 7–10 Dec) · needs the owner's Excel + photos
| # | Task | Effort |
|---|---|---|
| 4.1 | Import the real inventory with the existing import page | 0.5 day |
| 4.2 | Photos onto products (you upload, or send them to me) | depends on count |
| 4.3 | Coil fits for the real devices (optional coil-fit rules page) | 0.5–1 day |
| 4.4 | Fix everything found in your click-through (2.2) and a real-phone check | 1–2 days |

### Phase 5 – Go live (about 11–12 Dec) · needs 2.1 done + plans paid + domain
| # | Task |
|---|---|
| 5.1 | Supabase Pro + Vercel Pro, connect the (secured) GitHub repo, set the domain and site address |
| 5.2 | Supabase sign-in settings for the real domain; Resend sending domain |
| 5.3 | Wipe test data (orders, sales, messages, November lock) with your OK |
| 5.4 | Remove the demo notice and the "stay away" note to search engines |
| 5.5 | First real sale and first real order, watch for errors |

### Phase 6 – Handover (13 Dec)
| # | Task |
|---|---|
| 6.1 | Final `HANDOFF.md`: how everything works, how to change prices, settings and rules |
| 6.2 | Your copy of the project and notes kept safe outside GitHub too |

**Go-live never happens before GitHub is secure.** If the owner is slow, Phase 3 moves later and Phase 4 testing comes first.

## 5. Questions for the owner (copy and send)

1. Will staff use the counter? If yes, should they be **blocked from seeing cost, profit and closing** (only you see them)?
2. When you send an order by TCS / Leopards, do you want to **add the tracking number** so the customer sees it on the Track order page?
3. **Daily profit:** should the day close show "profit today" (from the last closing to now)? Anything else from N6/N7?
4. Do you want to **download or print** the monthly closing (Excel or PDF)?
5. **Bank transfer:** which bank details should customers see (bank, account title, account number / IBAN)?
6. Keep **cash on delivery**? Yes / No
7. Customers can now make an **account** (orders, wishlist, points, saved addresses). Keep it? And do you want customers to **pay by card** online? That needs a merchant account with a gateway (e.g. Safepay, PayFast, JazzCash). Do you have one?
8. Loyalty: to use points, the customer needs **at least 1,000 points** first. Correct?
9. Is the **Terms** text final, or will a lawyer check it?
10. When can you send the **real inventory Excel** and **product photos**?

---

## 6. After launch (not in this plan)
- Daily backups come with Supabase Pro; check them once a week.
- Remove the demo notice only when products and prices are final.
- Any new rule or change: write it in `HANDOFF.md` so the next person can follow it.
