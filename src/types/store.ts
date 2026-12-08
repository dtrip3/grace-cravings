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
  maxOrders: number;
  currentOrders: number;
  available: boolean;
  remaining: number;
}

export interface RecurringScheduleSettings {
  timezone: string;
  openDayOfWeek: number; // 0 = Sun ... 6 = Sat
  openTime: string; // "09:00"
  closeDayOfWeek: number;
  closeTime: string; // "20:00"
  pickupHours: string;
  pickupLocation: string;
}

export interface ScheduleOverrideSettings {
  mode: "auto" | "force_open" | "force_closed" | "force_upcoming" | "skip_week";
  customOpensAtLabel?: string;
  customClosesAtLabel?: string;
  reason?: string;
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

export interface CheckoutCustomerInfo {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  pickupDate: string;
  pickupTimeId: string;
  specialInstructions?: string;
}

export type OrderStatus =
  | "Pending Payment"
  | "Paid"
  | "Preparing"
  | "Ready for Pickup"
  | "Picked Up"
  | "Cancelled"
  | "Refunded";

export interface OrderItemRecord {
  productId: string;
  variantId: string;
  productName: string;
  variantLabel: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  customerFirstName: string;
  customerLastName: string;
  customerEmail: string;
  customerPhone: string;
  pickupDate: string;
  pickupDateLabel: string;
  pickupTime: string;
  status: OrderStatus;
  paymentStatus: "pending" | "paid" | "refunded";
  stripeSessionId?: string;
  stripePaymentIntentId?: string;
  pickupTimeId?: string;
  subtotal: number;
  tax: number;
  total: number;
  specialInstructions?: string;
  items: OrderItemRecord[];
  createdAt: string;
}

export interface BakerySettings {
  aboutHeadline: string;
  aboutParagraphs: string[];
  contactEmail: string;
  instagramHandle: string;
  taxRate: number;
}

export interface AnalyticsSummary {
  totalSales: number;
  paidOrderCount: number;
  averageOrderValue: number;
  repeatCustomers: number;
  uniqueCustomers: number;
  mostPopularCookie: { name: string; quantity: number; revenue: number } | null;
  leastPopularCookie: { name: string; quantity: number; revenue: number } | null;
  productBreakdown: { name: string; quantity: number; revenue: number }[];
  weeklySales: { label: string; orders: number; revenue: number }[];
  monthlySales: { label: string; orders: number; revenue: number }[];
}

export interface OrderConfirmationData {
  orderNumber: string;
  customerName: string;
  email: string;
  pickupDateLabel: string;
  pickupTime: string;
  subtotal: number;
  tax: number;
  total: number;
  items: {
    name: string;
    variantLabel: string;
    quantity: number;
    lineTotal: number;
  }[];
}
