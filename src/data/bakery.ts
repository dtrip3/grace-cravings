import { PickupSlot, PreorderWindowConfig, Product } from "@/types/store";

export const BAKERY_INFO = {
  name: "Grace & Cravings",
  tagline: "A little sweetness, made with love.",
  heroDescription:
    "Freshly baked cookies, homemade with love and made to satisfy your cravings.",
  instagramHandle: "@graceandcravings",
  instagramUrl: "https://instagram.com",
  email: "hello@graceandcravings.com",
  pickupLocation: "Local Home Bakery Pickup (Exact address sent upon order confirmation)",
  pickupHours: "Sundays, 11:00 AM – 1:30 PM",
};

export const PREORDER_CONFIG: PreorderWindowConfig = {
  state: "open",
  opensAtLabel: "Thursday at 9:00 AM",
  closesAtLabel: "Saturday at 8:00 PM",
  nextOpeningLabel: "Next Thursday at 9:00 AM",
  pickupDayLabel: "This Sunday",
};

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: "brown-butter-choc-chip",
    slug: "brown-butter-chocolate-chip",
    name: "Brown Butter Chocolate Chip",
    subtitle: "OG Flavor",
    description:
      "Our signature nutty browned butter cookie dough folded with pools of rich dark chocolate chunks and finished with flaky sea salt.",
    price: 3.0,
    image: "/images/brown-butter-choc-chip.jpg",
    category: "Classic",
    badges: ["OG FLAVOR", "BESTSELLER"],
    featured: true,
    sortOrder: 1,
    variants: [
      { id: "single", label: "Single Cookie", quantity: 1, price: 3.0 },
      { id: "box-4", label: "Box of 4", quantity: 4, price: 11.5 },
    ],
  },
  {
    id: "smore-than-grace",
    slug: "smore-than-grace",
    name: "S'More Than Grace",
    subtitle: "Hottest Flavor",
    description:
      "Campfire-inspired graham cracker cookie stuffed with melted milk chocolate and crowned with golden toasted marshmallow.",
    price: 5.5,
    image: "/images/smore-than-grace.jpg",
    category: "Specialty",
    badges: ["HOTTEST FLAVOR", "FAN FAVORITE"],
    featured: true,
    sortOrder: 2,
    variants: [
      { id: "single", label: "Single Cookie", quantity: 1, price: 5.5 },
      { id: "box-4", label: "Box of 4", quantity: 4, price: 21.0 },
    ],
  },
  {
    id: "banana-bread-grace",
    slug: "banana-bread-and-grace",
    name: "Banana Bread & Grace",
    subtitle: "Seasonal Flavor",
    description:
      "Soft-baked spiced banana bread dough packed with caramelized banana, toasted walnuts, cinnamon sugar, and dark chocolate chips.",
    price: 5.0,
    image: "/images/banana-bread-grace.jpg",
    category: "Seasonal",
    badges: ["NEW!", "SEASONAL"],
    featured: true,
    sortOrder: 3,
    variants: [
      { id: "single", label: "Single Cookie", quantity: 1, price: 5.0 },
      { id: "box-4", label: "Box of 4", quantity: 4, price: 19.0 },
    ],
  },
  {
    id: "sweet-salty-grace",
    slug: "sweet-salty-and-grace",
    name: "Sweet, Salty, & Grace",
    subtitle: "Hot New Flavor",
    description:
      "Thick golden cookie loaded with crunchy pretzel pieces, salted caramel drizzle, dark chocolate chunks, and flaky sea salt.",
    price: 4.5,
    image: "/images/sweet-salty-grace.jpg",
    category: "Specialty",
    badges: ["HOT NEW FLAVOR", "LIMITED EDITION"],
    featured: true,
    sortOrder: 4,
    variants: [
      { id: "single", label: "Single Cookie", quantity: 1, price: 4.5 },
      { id: "box-4", label: "Box of 4", quantity: 4, price: 17.0 },
    ],
  },
];

export const TAX_RATE = 0.0; // Set to e.g. 0.07 if taxes are added at checkout rather than included

export function getUpcomingSundays(count = 3): { value: string; label: string }[] {
  const sundays: { value: string; label: string }[] = [];
  const cursor = new Date();
  cursor.setHours(12, 0, 0, 0);

  // Move to next Sunday (if today is Sunday, start with next week's Sunday for preorders)
  const day = cursor.getDay();
  const daysUntilSunday = day === 0 ? 7 : 7 - day;
  cursor.setDate(cursor.getDate() + daysUntilSunday);

  for (let i = 0; i < count; i++) {
    const value = cursor.toISOString().split("T")[0];
    const label = cursor.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
    });
    sundays.push({ value, label });
    cursor.setDate(cursor.getDate() + 7);
  }
  return sundays;
}

export const SUNDAY_PICKUP_SLOTS: PickupSlot[] = [
  { id: "1100", time: "11:00 AM", maxOrders: 5, currentOrders: 1, available: true, remaining: 4 },
  { id: "1130", time: "11:30 AM", maxOrders: 5, currentOrders: 3, available: true, remaining: 2 },
  { id: "1200", time: "12:00 PM", maxOrders: 5, currentOrders: 5, available: false, remaining: 0 },
  { id: "1230", time: "12:30 PM", maxOrders: 6, currentOrders: 1, available: true, remaining: 5 },
  { id: "1300", time: "1:00 PM", maxOrders: 5, currentOrders: 2, available: true, remaining: 3 },
];
