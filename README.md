# Grace & Cravings

Home bakery storefront and preorder platform built with **Next.js (App Router)**, **TypeScript**, and **Tailwind CSS**.

See [BLUEPRINT.md](./BLUEPRINT.md) for the complete website specification and 6-phase development roadmap.

## Brand Palette

- **Deep Cocoa:** `#76332D`
- **Dusty Rose:** `#EBABA2`
- **Warm Cream:** `#FDE6D1`

## Getting Started

1. Ensure **Node.js 20+** and **npm** are installed.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Current Progress

- **Phase 1: Branding & Storefront** (Implemented)
  - Responsive navigation bar with mobile menu & live cart counter
  - Hero section with Grace & Cravings branding and preorder CTA
  - Dynamic preorder status banner (supports Upcoming, Open, and Closed states)
  - Featured cookies & full `/menu` page with category filters, badges, and Single / Box of 4 variant pricing
  - Slide-over cart drawer persisted to `localStorage`
  - "A Little About Us" and "Your Cookies Are Waiting!" Sunday pickup info sections
  - Footer with links and contact details
