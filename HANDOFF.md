# VapologyX shop – handoff notes

Read this first in any new Claude session ("Read HANDOFF.md first, then continue"). What is left to do, in phases: `PLAN.md`.
Last updated: 2026-12-01.

## 1. Who / what
- Freelancer (git user `cywasay`) builds a custom web shop + admin for **VapologyX**, a vape shop in Pakistan (flagship store). Brand names (Oxva, Vaporesso, Uwell…) are authorized. Site is in testing.
- The user prefers **very short, simple replies**, plain words, no jargon. Explain things with shop examples.
- Theme: near-black ink, soft lime `#e8f78b`, gray-white. Fonts Bricolage Grotesque + Instrument Sans. Red only for errors/destructive.

## 2. Hard rules from the user
- **Never add anything you are not 100% sure of. If unsure, ask.** Build from the client's Excel file only; nothing invented. Write rules in plain words and get a yes before building big things.
- Excel typed numbers are only examples; **formulas are the logic**.
- Import, cost, profit and closing are **admin-only**, never reachable from the shop.
- Goal: **100% automation**, no manual counting at day end.
- Daily closing and monthly closing are separate things.
- Animations must not make phones laggy or break anything. The user has Windows animations off; the global reduced-motion kill rule exempts `.motion`, `.loader`, `.skeleton`, `.keep-motion`.
- Do not commit until the user asks. **Do not push** (see section 3).

## 3. SECURITY – GitHub repo was compromised (2026-11-07)
**Resolved 2026-11-07:** the user secured GitHub and approved a force-push; origin/main is now the clean commit a91a1da and GitHub has no other branches or tags. Normal pushes are fine again. Keep the history below in mind if anything odd reappears.
- **It happened again (found 2026-11-17):** origin/main was a fake copy `1e09926` of a680b74 adding `init` and changing package.json, eslint.config.mjs, .gitignore. The user approved a force-push the same day, so clean `799894b` is on GitHub again. GitHub was **not yet re-secured** at that point, so the attacker may still have access: always `git fetch` and compare before pushing, and never pull an unexpected commit.
- `origin/main` was force-replaced by commit `166805d` (fake copy of `7cfa595`) that adds obfuscated malware: an `init` file, `package.json` scripts `node init && …`, a payload appended to `eslint.config.mjs`, `.env*` removed from `.gitignore`, a `config.bat`.
- **Never `git pull`, merge, reset to or run anything from origin/main.**
- The local `main` is clean. Pushing needs a **force-push**, only after the user has secured their GitHub account (password, 2FA, tokens, deploy keys) and says yes explicitly. Tell them to rotate secrets (Supabase keys) if anything built from the bad commit.

## 4. Stack / how things work
- Next.js 16.4.6 (upgraded 2026-11-17 for security advisory GHSA-mfr8-8qww-v76h; App Router, `cacheComponents`, Turbopack), React 19. Read `node_modules/next/dist/docs/` before using Next APIs (AGENTS.md).
- Supabase project `gurpmbtkyquwcqimwxfr`. Admin = `app_metadata.role === "admin"`. There is **one role only** (no owner/staff split).
- DB logic lives in security-definer functions that call `public.require_admin()`; migrations in `supabase/migrations/`.
- Shop day = Asia/Karachi (`shop_day()`, `day_start()`).
- Every stock change writes `stock_moves` (trigger `log_stock_move`, reason via `set_config('app.stock_reason')`, unit cost snapshot).
- Shop pages use `"use cache"` + `cacheTag("products")`; admin saves call `refreshShop()`. A DB change made by SQL only shows in the shop after an admin saves a product or the dev server restarts.
- **Migrations:** files in `supabase/migrations/` hold every database function as it is live (checked 2026-12-01: all 69 functions are in a file, and the newest file version of each matches the live one, comments aside). They are applied through the Supabase connector (`apply_migration`), which records its own version numbers and names, so the live migration list does **not** match the file names (e.g. the live list has `loyalty_club_closing` and `loyalty_club_sell_fix`, both folded into `20261126100000_loyalty_club.sql`). So **never run `supabase db push`** against this project: it would try to re-run every file. Add new changes as a new file and apply that one file.
- Claude cannot log into admin. Testing trick: temporary ungated pages under `src/app/admin/zz-*` with mocked fetch, and SQL tests inside `DO` blocks that end with `raise exception 'ROLLBACK-REPORT'` after `set_config('request.jwt.claims', '{"app_metadata":{"role":"admin"}}', true)`. Delete temp pages afterwards.
- Dev server runs in the user's own terminal (`npm run dev`); if pages look stale, ask them to restart it.

## 5. The client's Excel (`C:\Users\gz275\Downloads\Proto Type Excel For Wasay.xlsx`)
Sheet "Daily CLosing " (one month):
- Three sale lists: Hardware (devices + disposables), Bottles, Coils. Columns Date, Sale, Purchase Cost, Selling Cost, Profit = Selling − Purchase.
- Hardware row "For Cash Adjustment": selling = refill receipts (L20:L54 + N20:N54); cost = Shipping + CMC Tax + Elite Tax (Q9:Q11). So **those three taxes are purchase cost, not Shop Expense**.
- Total Sales M2, Total Profit N2. Rent 15000, Electric 10000, Pay 5000 fixed (P2:R2). Charity S2 = 1.5% × Total Profit.
- Net Profit O3 = N2 − Rent − Electric − Pay − Shop Expense (L10) − Charity. (The sheet points at the empty S3 – the user confirmed charity **is** deducted. Charity above 1.5% is on hold, wait for instructions.)
- Direct expenses (Food, Tea, ptcl, Tissue, Freshner, Key, Exp, Ship) → Shop Expense L10.
- Old Amount L6 = last month's Amount For Restock (carried forward automatically).
- Amount For Restock M7 = Sales − Profit + Old Amount − Paid for Restock (L14) − Personal Investment Return back (L15).
- Money check Diff M10 = Sales − (Paid for Restock + Investment Return + Cash + Bank − Old Amount + Rent **paid** + Electric **paid** + Shop Expense) + Personal Investment − Withdrawal. Pay and Charity are not in it.
- Withdrawal: from inventory money → recorded as "Personal Investment – Return back" (L15); from profit → added to Shop Expense.
- Cash Out / Crto Shop / From Faheem = notes only, in no total.
Sheet "Inventory": Brand - Model, Qty, Rate (cost), Total, Price. Match check: Stock at cost + Fixed assets (340,000 in the client's separate Asset List file) + Amount in Hand (= Amount For Restock) vs a typed Match Amount.

## 6. Decisions the user made (2026-11-07)
- Counter pay methods: Cash, Bank, Wallet. Each flavor + mg + size is its own product. Refill bottle cost hits the month it is opened. Expenses are entered at the counter.
- **Counter price changes:** staff never change a product's price (admin product form only). At the till staff type **"Received"** = what the shop kept (after change, any pay method). Below the bill = **Discount**, above = **Extra charged**. Both recorded separately and reported per month. Online orders never get either. Below-cost sale = warning only. Receipt shows "You saved Rs X" for a discount, only the final price for extra.
- **Sale tag:** admin can put a product on sale with a percent off; shop shows the tag and crossed-out price, counter uses the sale price.
- **Fixed assets** (furniture, panaflex…) keep their entered value, no depreciation.
- **Closing** a day or month keeps it editable (fixes flow into later months). A separate **Lock** makes it read-only forever (no unlock).
- Anyone with admin login can close/lock.
- Dropped Claude's own suggestions (separate "sale markdowns" line, editable rent amounts, etc.).
- The counter's opening cash / drawer count is not in the Excel; **user said keep it as it is** (2026-11-17: count still needed to close the day).

### Decisions 2026-11-17
- **Paid for restock** = the restock amount, automatic from Restock records (as built). Confirmed.
- **Online orders count** in the month's sales and profit, but shown **separately** from the shop counter. An order counts in the month it is **delivered** (`orders.delivered_at`).
- **Delivery fee:** under Rs 10,000 the customer pays it and it counts as online sales/profit (not a separate line outside profit). Over Rs 10,000 the shop pays the courier and that cost should come off profit. User (2026-11-17): the shop pays it **from profit, not from restock/stock money**. So staff enter it at the counter as a **"Ship"** expense (goes into Shop Expense → Net Profit only). Do NOT use "Shipping": that one is purchase cost in For Cash Adjustment and changes Amount For Restock. No code change needed.
- **Charity %** is adjustable per month on the closing page (starts at last month's %, first month 1.5%).
- Missing coil fits don't matter: the inventory is mock; real stock will be uploaded later.

## 7. Built so far
See section 8 for the newest work. Commits: 805b507 (Excel import, product_costs, stock_moves), 9a72a84 (counter DB), 09ed65d (restock/write-off/history/expenses), 7cfa595 (phone tweaks), 824c4c0 (local only: shop dropdown animation, button bloom, coil finder, coil fit rules). Everything up to a680b74 is committed (section 8 notes saying "uncommitted" predate that). Older note: a large set of later work was **uncommitted** (admin pagination, cart bump, delivery bar, skeletons, order celebration, privacy/shipping/faq/404 pages, sitemap/robots/OG image, dashboard stats + chart, undo delete, counter dark mode/fullscreen/compact tiles/print receipt).

## 8. Newest work and where to test it (2026-11-07, uncommitted)
Migration `supabase/migrations/20261107220000_discounts_locks_month_closing.sql` (applied to the live DB). Tested with a rolled-back SQL run as admin: discount, extra, below-cost check, close + re-close, lock (day and month refuse changes after), assets, match. Type-check, lint and `next build` pass. **Not yet clicked through in a real admin login.**

| What | Where to test | Files |
|---|---|---|
| Received box: discount / extra charged recorded automatically | `/admin/counter` → Sell → add items → "Received" box under the payment buttons | `counter/_sections/Received.tsx`, `useCounter.ts`, `counterApi.ts` (old `CashGiven.tsx` removed) |
| Below-cost warning (warn only; press Complete again to sell) | same, type a very low Received | DB `counter_below_cost` |
| Receipt "Discount" + "You saved" (extra is not shown; lines scaled to what was paid) | receipt after a discounted sale; also Print | `counter/_sections/ReceiptDialog.tsx`, `counter.css` |
| Day: close again after fixes, "Lock today" (forever) | `/admin/counter` → Closing tab | `ClosingPanel.tsx`, `ExpensesCard.tsx`, DB `open_day`, `counter_lock_day` |
| Sale tag: "On sale" + percent off (main price only, option prices unchanged) | `/admin/dashboard/products` → edit a product; shop card + product page show "20% off" and the crossed-out price; counter uses the sale price | `product-form/ProductForm.tsx`, `saveProduct.ts`, `lib/products.ts` (`compare_price`, `saleTag`), `ProductCard.tsx`, `ProductGallery.tsx`, `DetailInfo.tsx`, `globals.css` |
| Monthly closing (sheet layout, net profit, Old Amount carry-forward, money check Diff, Match check, discounts/extra report, close/close again/lock) | `/admin/dashboard/closing` (new "Closing" menu item) | `dashboard/closing/ClosingView.tsx`, `closingApi.ts`, DB `month_figures`/`month_report`/`month_save`/`month_close` |
| Fixed assets list | same page, "Fixed assets" card | `dashboard/closing/AssetsCard.tsx`, table `fixed_assets` |

How the month figures are worked out (from the sheet, plus the user's answers):
- Counter sale lines split into Hardware (device + disposable), Bottles, Coils. A discounted/extra sale's lines are scaled to what was actually received.
- "For Cash Adjustment" (part of Hardware): refills in; Shipping + CMC Tax + Elite Tax expenses and the cost of refill bottles opened that month out.
- Shop Expense = other counter expenses + stock written off (at cost) + "taken out of profit".
- Charity = the month's charity % (default 1.5%) of total profit, deducted. Rent 15000 / Electric 10000 / Pay 5000 fixed in the DB function.
- "Paid for restock" is taken automatically from Restock records (quantity × cost). Confirmed by the user 2026-11-17.
- Old Amount: typed only for the first month; later months use last month's Amount For Restock.
- Stock in the match check is the stock value right now (a locked month keeps its saved value).
- Online orders (delivered that month): goods + customer delivery fee as sales, goods cost (`orders.cost`, saved at order time) as cost. Added into Total Sales / Total Profit, shown as their own block under the shop counter.

### 8d. Online in monthly closing + charity % (2026-11-17, uncommitted)
- Migration `20261117100000_online_closing_charity.sql` – **applied to the live DB 2026-11-17** and tested with a rolled-back run as admin (order cost saved, delivered date set, online block + shop add up, charity % saved and carried to next month, 150% refused, order JSON never shows cost). Adds `orders.cost` (trigger on insert; old orders back-filled at today's cost), `orders.delivered_at` (trigger on status change; old delivered orders use updated_at), `month_closings.charity_percent`, and new `month_figures` / `month_save` / `first_month`.
- Closing page: "Shop counter" and "Online orders" blocks in the sales table, charity % box in "Typed in for this month". Months locked earlier keep their old saved layout (no online block).
- Checked with a temporary fake-data page (deleted). Type-check and lint pass. Not yet clicked through in a real admin login.

### 8a. Phone layout + Contact → Messages (2026-11-07, uncommitted)
- Counter phone layout was broken by my own later CSS overriding the phone rules (sale panel overlapped the items); fixed at the end of `counter/counter.css`, plus a sticky "Current sale · N items · Rs X" bar on phones (`.ct-jump`). Closing cards no longer overflow.
- Admin tables (`ProductsTable`, `OrdersTable`, import preview, closing discount list) become cards on phones via `.admin-table.is-cards` + `data-label`/`data-wide` on cells (end of `admin/admin.css`). Overview no longer scrolls sideways.
- Checked at 375px with a temporary fake-data page (deleted). Not checked on a real phone or with real admin data.
- **Contact form now saves messages.** Migration `20261107240000_contact_messages.sql` (applied): table `contact_messages` (admins only), public function `send_contact_message` (checks input, max 40 per hour, ignores an identical repeat within 10 minutes; the form also has a hidden spam box). Admin → Messages (`dashboard/messages/MessagesView.tsx`) lists them newest first, 10 per page, unread marked, opening marks read, Reply by email, Delete. No email/WhatsApp notification and no unread count in the menu yet.

### 8c. Messages inbox, bell and follow-ups (2026-11-07, uncommitted)
- Migration applied (`message_threads` in Supabase; add it as a file in `supabase/migrations/20261107260000_message_threads.sql` if missing): emails stored lowercase; one conversation = one email; functions `message_threads`, `message_thread_read`, `message_thread_delete`; table added to the realtime publication.
- Contact page (`contact/_sections/ContactForm.tsx`): after sending shows "Message sent… we'll respond soon" with "Send a follow-up" (same name/email, kept in sessionStorage for the visit; "Not you? Start again"). Follow-ups land in the same conversation because the email matches.
- Admin → Messages (`dashboard/messages/MessagesView.tsx`): inbox with conversation list (All/Unread, 10 per page) and a full conversation view (long messages shown in full, bubbles by date, "Follow-up" label, Reply by email, Mark unread, Delete conversation). `?c=email` in the address opens a conversation; phone shows list then conversation with a back button.
- Bell + toast: `dashboard/_data/Notifications.tsx` (Supabase realtime on new messages), `_shell/NotificationBell.tsx` (unread count, latest 6, "Turn on desktop alerts"), `_shell/MessageToast.tsx` (toast with Open). Toast is skipped when that conversation is already open. Desktop alerts only work while an admin tab is open (even in the background). **Nothing reaches the owner when no admin tab is open** – next step would be an email or WhatsApp alert (needs an email service account and a server function; ask the user).
- Phones drop the live connection when the screen locks, so `Notifications.tsx` also checks for unread messages every 20 s, when the tab becomes visible again and when the network returns; each message is announced once (`seen` set). The inbox retries failed reloads (`withRetry` in `MessagesView.tsx`) and keeps what is on screen.
- Tested: contact send + follow-up in the real database and browser; inbox/bell layout with fake data at desktop and 375px. **Not tested with a real admin login or a real live toast** (realtime needs a signed-in admin).

## 8b. Questions to ask the user next
1. Owner text for the placeholder pages (About, shelf headers, Contact, FAQ returns, Shipping, Privacy, opening hours).
2. Unconfirmed Excel details: refill name columns, refill bottle spanning months, Shop Expense L10 vs Direct Exp I15, O5/N6/N7, Old Amount carry-forward, Match Amount invariant.

### 8e. Email alert for new contact messages (2026-11-18)
- User chose **email**. Migration `20261118100000_message_email_alert.sql` (applied): enables `pg_net`; trigger `contact_message_alert` on `contact_messages` posts to Resend's API. Plain-text email, reply-to = customer, link to `/admin/dashboard/messages?c=email` when `site_url` is set. A follow-up from the same email within 10 minutes sends no second email. Any failure only logs a warning; the message is always saved.
- **Does nothing until the user adds Vault secrets** (Supabase → Project Settings → Vault): `resend_api_key` and `alert_email_to` (required), `alert_email_from` and `site_url` (optional). Without a verified domain in Resend, mail can only go to the Resend account's own email, from onboarding@resend.dev. Claude must never enter the API key itself.
- Tested in a rolled-back transaction with a fake key (queued request body checked; no key = nothing queued; follow-up = no second email). Not yet tested with a real Resend key.
- Leaked password protection needs Supabase Pro (project is on Free).
- npm audit 2026-11-18: shop's production deps clean; safe lint-tool fixes applied (eac702c); 14 dev-only warnings remain from picomatch (no fixed release yet; `--force` would downgrade eslint-config-next to 14, don't).

### 8f. Delivery settings + per-person contact limit (2026-11-18)
- Migration `20261118120000_store_settings_and_contact_limits.sql` (applied, tested in a rolled-back run). Table `store_settings` (one row: `delivery_fee` 250, `free_delivery_from` 10000; everyone can read, admins save via `store_settings_save`). `place_order` now reads it.
- Admin → Settings → **Delivery** card (`settings/DeliveryCard.tsx`); saving calls `refreshSettings` (`lib/settings-actions.ts`, clears cache tag "settings"). Shop reads it through `getDeliveryRules` (`lib/store-settings.ts`, "use cache") in the store layout → `DeliveryProvider`/`useDelivery` (`components/store/delivery-context.tsx`), used by the cart, free-delivery bar, checkout and Shipping page. Falls back to 250 / 10000 if the row can't be read.
- Contact form: max 5 messages an hour per email, 10 per connection (IP kept only as an md5 hash in `contact_messages.sender_hash`), 300 an hour for the whole shop as a flood guard.
- Delivery card not yet seen with a real admin login.

### 8g. Owner's content and answers (2026-11-21)
- All "Placeholder text" on the shop replaced with the owner's wording: home intro and visit text, About, shelf headings, Contact, Shipping (Bykea/inDrive in Isb/Rwp ~1 day; TCS/Leopards elsewhere 2-3 working days), FAQ, Terms, Privacy (couriers named, records kept 1 year). Store details live in `src/lib/store-info.ts` (address, hours, phone 0310 1550635, WhatsApp, Google Maps link) and `StoreDetails` shows them everywhere.
- Returns: none; damaged/faulty case by case; refunds as store credit. Orders confirmed by WhatsApp/phone before dispatch. ID checked in store.
- Payment: owner listed **bank transfer** only, so "mobile wallet" was removed from the site. Cash on delivery was not asked about and is still offered: **confirm with the owner**.
- Demo notice (top bar, footer, site description) **kept**: owner said remove it only once products, prices and policies are final.
- Excel answers: see memory/excel-closing-inventory. Built from them: Match Amount carries forward (migration `20261121100000_match_amount_carry_forward.sql`, applied + tested). Not built: N6/N7 daily-profit tracking.
- **November 2026 is locked in month_closings** (user locked it on 18 Nov while testing mock data). Locks can't be undone in the app; before launch the test data (sales, orders, month closings) should be cleared with the user's OK.

### 8h. VapologyX Loyalty Club (2026-11-26)
- Owner's rules: 1 point per Rs 100 on **full-price** items only (no discounted bills, sale items, refills or delivery); 1 point = Rs 1; usable from 1,000 points, max 20% of a bill; shop and online balances separate, never mixed; online points only when delivered, used by staff while confirming on WhatsApp; each batch expires 12 months after earning; only admin corrects balances, reason required; no bonuses; no existing customer list.
- Migration `20261126100000_loyalty_club.sql` (applied, tested in rolled-back runs): `loyalty_customers` (by mobile, `shop_since`/`online_since`), `loyalty_entries` (history; positive rows are batches with `remaining` and `expires_at`, used oldest first). Counter sells through `counter_sell_points` (wraps `counter_sell`). `sale_lines.on_sale` set by trigger; `orders.points_base` set at insert (goods not on sale). Triggers: void gives points back/takes earned; order delivered earns, un-delivered takes back, cancelled returns used points. Admin RPCs: `loyalty_lookup`, `order_apply_points`, `loyalty_list`, `loyalty_customer`, `loyalty_adjust`, `loyalty_rename`. `find_order` returns the online balance. `month_figures`: points used come off sales (not counted as discounts) and a `points` summary.
- Screens: counter Loyalty box (`counter/_sections/LoyaltyBox.tsx`) + receipt lines; Orders dialog points section (`orders/OrderPoints.tsx`); Admin → Customers (Shop/Online tabs, history, correction) replaces the old placeholder; closing "Loyalty Club" card; checkout "Earn X points"; Track order shows points used/earned/balance; Terms, FAQ, Privacy text. Rules in `src/lib/loyalty.ts` mirror the SQL.
- **Member search (2026-11-30):** the counter box takes a mobile, a name or 3+ digits (e.g. the last 4). Letters search names, digits search mobiles (numbers ending in them first), max 6 shown with shop balance; picking one runs the normal lookup. Migration `20261130100000_loyalty_member_search.sql` (`loyalty_search`, admin only; applied + tested rolled back). A new member still needs the full mobile.
- Interpretation to confirm with owner: "minimum 1,000 points" = customer needs 1,000+ balance to use any. Orders placed before launch earn nothing (no `points_base`). Checked with fake data only, not a real admin login.

## 9. Still open
See `PLAN.md` for everything left, split into phases (Claude alone / needs the user / needs the owner / real data / go-live / handover).
- Commit the work when the user asks. Before any push, fetch and compare origin/main (section 3).

### 8i. New-order alert (2026-11-30)
- Migration `20261130120000_orders_realtime.sql` (applied): `orders` added to the live feed (realtime). Row security still applies, so only signed-in admins receive orders.
- `dashboard/_data/Notifications.tsx` now also watches orders: orders still "New" (status `placed`) are counted in the bell with unread messages, listed under "New orders", and a new one shows a toast (20 s) with a two-note chime (`_shared/chime.ts`, made in the browser, no sound file) plus a desktop alert when allowed. Same 20 s / tab-visible / network-back re-check as messages, each order announced once.
- Bell (`_shell/NotificationBell.tsx`): "New orders" and "All messages" buttons, "Sound for new orders: on/off" (remembered per device, key `vx-order-sound`).
- `/admin/dashboard/orders?open=ORDER-NUMBER` opens that order; closing it removes `open` from the address. The list and counts reload when an order arrives.
- The counter (`counter/page.tsx`) has the same alerts: toast + chime; Open goes to a new tab so a sale being rung up isn't lost. On phones the toast sits at the top (above the sticky sale bar).
- Browsers only play sound after the first tap or key press on the page, so after opening admin or the counter, tap anywhere once.
- Checked with fake data (toast, bell, counts, open-by-link, phone, counter version). **Not yet seen with a real admin login or a real live order**, and the chime wasn't checked by ear.

### 8j. WhatsApp buttons (2026-11-30)
- Free click-to-chat links (`https://wa.me/92…?text=…`), no WhatsApp Business API: WhatsApp (Web or app) opens with the customer's chat and a ready message; **staff check it and press send themselves**. Helpers in `src/lib/whatsapp.ts` (`waNumber`, `waLink`, `openWhatsApp`).
- Counter receipt → "Send on WhatsApp": a Loyalty Club sale goes straight to the member's number; otherwise staff type the customer's mobile (bad numbers refused). Text = the slip (items, discount, points used, total, pay method, points earned and balance). Wording: `counter/receiptText.ts`.
- Order window → "WhatsApp" section: Confirm order (items, delivery, total, payment, address; bank transfer says "we'll send you our bank details here"), On its way / ready (delivery: Track order link; pickup: shop address and hours), Thank you (+ points earned), Open chat. Wording: `dashboard/orders/orderMessages.ts`. **Owner can ask for wording changes; bank details are not in any message yet (Phase 3.3).**
- Checked with fake data (links and texts captured, phone layout). Not yet tried on a real phone/WhatsApp.

### 8k. Admin password reset (2026-11-30)
- `/admin/forgot-password` now sends a Supabase reset email (`resetPasswordForEmail`, return link `/auth/callback?next=/admin/reset-password`). The reply is the same whether or not the email has an account. Rate-limit errors get their own message.
- `/auth/callback` only forwards to pages in its `NEXT_PAGES` list (now just `/admin/reset-password`); anything else goes home, so the link can't redirect to another site.
- `/admin/reset-password` (`ResetPasswordForm.tsx`): new password + confirm (8+ characters), then logs out other devices and goes to the dashboard (or home for a non-admin). Without a valid link it shows "This link has expired" with "Send a new link". The login gate (`utils/supabase/middleware.ts`) lets this page through for a logged-in admin.
- **Needs from the user:** (1) Supabase → Authentication → URL Configuration → Redirect URLs must include `http://localhost:3000/auth/callback` (and the real domain at go-live), otherwise the link lands on the home page and does nothing. (2) Supabase's built-in email only sends a few emails an hour and only to the project team's own addresses; setting Resend as the SMTP sender (Authentication → SMTP Settings) makes it reach any admin.
- Tested: request reaches Supabase (200, right return link), success text, expired view, redirect guard. **Not tested end-to-end with a real email**.

### 8l. Customer accounts (2026-12-01)
- `/account` (My account): Orders (details, Buy again), Wishlist, Loyalty points, My details (name, mobile, saved addresses). Header and phone menu show **My account** when logged in (**Admin** for the owner).
- Database `supabase/migrations/20261201100000_customer_accounts.sql`: `orders.user_id` (set by `place_order` from the login; null for guests), tables `customer_profiles`, `customer_addresses` (max 10, one default), `wishlist` (max 200), each limited to the customer's own rows by RLS. RPCs `my_orders()`, `my_points()`.
- `placeOrder` now uses the browser login client (`src/lib/orders.ts`), so orders placed while logged in land in the account.
- Points: shown only after this account has placed an order with the profile's mobile (the mobile isn't verified). Staff notes on adjustments are hidden.
- Checkout fills empty fields from the profile and default address, offers saved addresses, and after the first order saves the mobile and address.
- Proxy now also covers `/account` (logged out → `/login?next=/account`); `/login` with a customer logged in → `next` or `/account` (`src/lib/safe-next.ts`, never admin or another site).
- Tested 1 Dec: rolled-back SQL with two fake customers (each sees only their own rows; guests' orders stay unlinked; logged-out blocked) and a temporary sample-data page (deleted). Not tested with a real customer login yet.
- Not built: customer password reset (not picked), card payments (owner needs a gateway).

### 8m. Suppliers (2026-12-01)
- Admin → **Suppliers** (`src/app/admin/dashboard/suppliers/`): add, edit, remove (name up to 80, phone optional, notes up to 500); shows deliveries, units and last delivery per supplier, with call and WhatsApp links.
- Counter → Restock → Add stock has an optional **Supplier** picker (kept after saving, for several items from one delivery). Stock history shows "From <supplier>".
- Database `supabase/migrations/20261201120000_suppliers.sql` (live as `suppliers` + `suppliers_list_definer`): table `suppliers` (admin-only RLS, unique name ignoring case), `stock_moves.supplier_id` + `supplier_name` (name copied, so history keeps it after a supplier is removed), `counter_restock(p_product, p_quantity, p_note, p_supplier)` (old 3-argument version dropped), `admin_suppliers()`.
- Tested 1 Dec: rolled-back SQL (admin add/duplicate/bad phone/restock with and without supplier/remove; customer and logged-out blocked) and a temporary sample-data page (deleted). Not tested with a real admin login.

### 8n. Website accounts in admin (2026-12-01)
- Admin → Customers has a third tab, **Website accounts** (`AccountsList.tsx`, `AccountDialog.tsx`, `accountsApi.ts` in `src/app/admin/dashboard/customers/`): everyone who registered (admins left out), search by email, name or mobile; opening one shows email, mobile, joined, last log in, wishlist count, saved addresses and orders (each links to `/admin/dashboard/orders?open=NUMBER`). Read only.
- Why it was needed: the Shop and Online tabs list Loyalty Club members (by mobile), so a newly registered account with no delivered order isn't there.
- Database `supabase/migrations/20261201140000_admin_accounts.sql` (live as `admin_accounts`): `admin_accounts(p_search, p_offset, p_limit)`, `admin_account(p_user)`, both security definer with `require_admin`.
- Tested 1 Dec: rolled-back SQL (admin sees the 1 real test account; customer and logged-out blocked) and a temporary sample-data page (deleted). Not built: deleting an account from admin (needs the service key; can be done in the Supabase dashboard → Authentication).

### 8o. Site text editable from admin (2026-12-01)
- Admin → **Site text** (`src/app/admin/dashboard/content/`): tabs Store details, Home, About, FAQ, Shipping, Terms, Privacy, Contact. Lists (FAQ, story, values, policy sections) can be added to, reordered and removed. Each part saves on its own; "Use the original text" deletes the saved row. Unsaved parts show a dot, and leaving the page warns.
- Defaults (the launch text) and the merge live in `src/lib/site-content.ts`. A saved row only replaces a field when it's valid (filled in, within limits; map link must be https; lists must be complete), otherwise the original text shows, so a bad row never blanks a page. Tokens: `{phone}`, `{age}`, `{products}` (About story); `[words](/page)` becomes an internal link (`src/components/RichText.tsx`, only links starting with a single `/`).
- Shop reads it through `getSiteContent()` (`src/lib/site-content-server.ts`, `"use cache"`, tag `content`); saving calls `refreshContent()` (`src/lib/content-actions.ts`, admin only). Store details reach browser components through `StoreTextProvider` in the shop layout (`useShopDetails()`); admin WhatsApp order messages use `useStoreText()` (`src/app/admin/_shared/useStoreText.ts`). `src/lib/store-info.ts` now only holds `MAP_EMBED` (the map's coordinates). `terms/_sections/TermsList.tsx` was removed (Terms uses `PolicyList`).
- Privacy gained a "Your account" section describing what customer accounts store.
- Not editable on purpose: the demo notice in the footer (stays until products and prices are final), product data, delivery prices (Settings), page titles in the dark banners, the footer link lists.
- Database `supabase/migrations/20261201160000_site_content.sql` (live as `site_content` + `site_content_no_author`): table `site_content(key, value, updated_at)`, keys limited to the 8 parts, value an object up to 40 KB; everyone reads, only admins write.
- Tested 1 Dec: rolled-back SQL (admin add/change/remove; bad key, non-object and oversized blocked; customers and logged-out can read but not change), every shop page shows the same text as before, a temporary editor page with sample data (deleted), and `next build` passes. Not tested with a real admin login.
