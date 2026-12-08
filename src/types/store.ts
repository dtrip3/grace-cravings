export type ProductBadge =
  | "NEW!"
  | "BESTSELLER"
  | "SEASONAL"
  | "FAN FAVORITE"
  | "LIMITED EDITION"
  | "OG FLAVOR"
  | "HOTTEST FLAVOR"
  | "HOT NEW FLAVOR";

export interface ProductVariant {
  id: string;
  label: string;
  quantity: number;
  price: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  subtitle?: string;
  description: string;
  price: number;
  image: string;
  category: "Classic" | "Seasonal" | "Specialty";
  badges: ProductBadge[];
  featured: boolean;
  soldOut?: boolean;
  sortOrder: number;
  variants?: ProductVariant[];
}

export type PreorderState = "upcoming" | "open" | "closed";

export interface PreorderWindowConfig {
  state: PreorderState;
  opensAtLabel: string;
  closesAtLabel: string;
  nextOpeningLabel: string;
  pickupDayLabel: string;
}

export interface PickupSlot {
  id: string;
  time: string;
  available: boolean;
  remaining: number;
}

export interface CartItem {
  productId: string;
  variantId: string;
  name: string;
  variantLabel: string;
  unitPrice: number;
  quantity: number;
  image: string;
}
