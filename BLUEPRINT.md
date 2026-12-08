# GRACE & CRAVINGS

*Complete Website Development Blueprint*

## 1. Brand identity

**Business name:** Grace & Cravings

**Business type:** Home bakery specializing in freshly baked cookies and preorder-based sales.

**Brand personality:**

- Cute and cozy.
- Warm and welcoming.
- Homemade and personal.
- Playful but professional.
- Pinterest-inspired.

**Color palette:**

| Color | Hex | Usage |
| --- | --- | --- |
| Deep Cocoa | `#76332D` | Headlines, buttons, text, logo |
| Dusty Rose | `#EBABA2` | Accent backgrounds, badges, buttons |
| Warm Cream | `#FDE6D1` | Main website background |

**Typography direction:**

- Large, bold sans-serif headlines.
- Rounded or playful typography for product labels.
- Script font accents for branding.
- Clean, readable body text.

**Photography direction:**

- Large, high-quality cookie images.
- Close-up photography showing cookie textures.
- Warm natural lighting.
- Minimal backgrounds.
- Consistent image sizing.

## 2. Website architecture

The website consists of two connected interfaces.

| Interface | Purpose | Access |
| --- | --- | --- |
| Customer storefront | Browse cookies, preorder, pay, schedule pickup | Public |
| Admin dashboard | Manage products, orders, payments, schedules and analytics | Private |

Both interfaces connect to the same database.

## 3. Customer-facing website

### Page 1: Homepage

**Purpose:** Introduce Grace & Cravings and direct customers toward placing an order.

#### Section 1: Navigation bar

Elements:

- Grace & Cravings logo.
- Home.
- Menu.
- About.
- Pickup Information.
- Cart icon.

The navigation should be simple and work on mobile devices.

#### Section 2: Hero section

Large branding area with a cookie photograph or bakery-themed background.

Copy:

- **Grace & Cravings**
- A little sweetness, made with love.
- Freshly baked cookies, homemade with love and made to satisfy your cravings.
- `[PLACE YOUR PREORDER]`

#### Section 3: Preorder status

This section changes automatically depending on the preorder schedule.

- **State A: Preorders not yet open**
  - Headline: "Something Sweet Is Coming!"
  - Description: "Our next preorder window hasn't opened just yet. Stay tuned for something delicious!"
  - Display: Next preorder opening date, opening time, countdown (optional).
- **State B: Preorders open**
  - Headline: "Preorders Are Open!"
  - Description: "Your favorite cookies are waiting! Place your order before our preorder window closes."
  - Display: Closing date, closing time, order button.
- **State C: Preorders closed**
  - Headline: "We've Closed Our Preorders!"
  - Description: "Thank you for all the love! Our preorder window has closed. Keep an eye out for our next opening!"
  - Display: Next opening date (if scheduled), return-to-home button.

#### Section 4: Featured cookies

Display selected products from the menu.

Each product card includes:

- Product photograph.
- Cookie name.
- Short description.
- Individual price.
- Product tags (`NEW!`, `BESTSELLER`, `SEASONAL`, `FAN FAVORITE`, `LIMITED EDITION`).
- Add-to-cart button.

#### Section 5: About Grace & Cravings

Copy:

- **A Little About Us**
- Welcome to Grace & Cravings, a little home bakery built on a love for baking and all things sweet.
- Every cookie is made with care, using delicious ingredients and a whole lot of love. Whether you're treating yourself or sharing something sweet with someone special, we're here to make every craving worth it.
- Thank you for supporting our little bakery. We can't wait to bake for you!

#### Section 6: Pickup information

- **Headline:** "Your Cookies Are Waiting!"
- All orders are prepared fresh and available for pickup on Sundays.
- When placing your preorder, you'll be able to select an available pickup time that works best for you.
- Please make sure to arrive during your selected pickup window!
- Include: Sunday pickup information, pickup location or instructions, available pickup times, contact information.

#### Section 7: Footer

Include: Logo, short bakery description, Menu link, About link, Pickup information, Instagram link, contact information, copyright notice.

## 4. Menu and ordering system

### Initial product catalog

- **Brown Butter Chocolate Chip** — OG Flavor — **$3.00**
- **S'More Than Grace** — Hottest Flavor — **$5.50** (Box of 4: **$21.00**)
- **Banana Bread & Grace** — New! / Seasonal Flavor — **$5.00**
- **Sweet, Salty, & Grace** — Hot New Flavor — **$4.50**

## 5. Checkout and payment

- Required customer fields: First name, Last name, Email, Phone number, Pickup date (Sundays), Pickup time, Special instructions (optional).
- Payment provider: Stripe Checkout + Stripe Webhooks.

## 6. Private admin dashboard

Routes: `/admin/login`, `/admin/dashboard`, `/admin/orders`, `/admin/products`, `/admin/schedule`, `/admin/analytics`, `/admin/settings`.

## 7. Database structure

Supabase with PostgreSQL: `profiles`, `products`, `product_images`, `product_variants`, `preorder_schedules`, `schedule_overrides`, `pickup_slots`, `orders`, `order_items`, `payments`, `customers`.

## 8. Recommended technology stack

Next.js, TypeScript, Tailwind CSS, Supabase, Supabase Storage, Stripe Checkout, Stripe Webhooks, Resend, Vercel.

## 9. Development roadmap

1. **Phase 1: Branding and storefront** — Homepage, navigation, menu, product cards, About section, pickup information and responsive design.
2. **Phase 2: Ordering system** — Product selection, cart, pricing, bundles and checkout.
3. **Phase 3: Backend and database** — Supabase configuration, administrator login, product management and order management.
4. **Phase 4: Scheduling** — Recurring preorder windows, manual overrides and Sunday pickup slots.
5. **Phase 5: Payments** — Stripe integration, payment verification, refunds and customer confirmations.
6. **Phase 6: Analytics and launch** — Sales reporting, testing, security checks and deployment.
