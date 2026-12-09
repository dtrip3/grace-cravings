import fs from "fs/promises";
import path from "path";
import {
  BAKERY_INFO,
  getUpcomingSundays,
  INITIAL_PRODUCTS,
  SUNDAY_PICKUP_SLOTS,
} from "@/data/bakery";
import { evaluatePreorderWindow } from "@/lib/schedule";
import {
  BakerySettings,
  AnalyticsSummary,
  OrderRecord,
  OrderStatus,
  PickupSlot,
  Product,
  RecurringScheduleSettings,
  ScheduleOverrideSettings,
} from "@/types/store";

export interface LocalStoreData {
  products: (Product & { archived?: boolean })[];
  orders: OrderRecord[];
  recurringSchedule: RecurringScheduleSettings;
  scheduleOverride: ScheduleOverrideSettings;
  pickupSlots: PickupSlot[];
  bakerySettings: BakerySettings;
}

const DATA_DIR = process.env.VERCEL
  ? "/tmp/.data"
  : path.join(process.cwd(), ".data");
const DB_FILE = path.join(DATA_DIR, "grace-cravings-db.json");

const globalForStore = globalThis as typeof globalThis & {
  __graceCravingsStore?: LocalStoreData;
};

function buildSeedData(): LocalStoreData {
  const nextSunday = getUpcomingSundays(1)[0] ?? {
    value: "2026-12-13",
    label: "Sunday, December 13",
  };

  const sampleOrders: OrderRecord[] = [
    {
      id: "ord-1041",
      orderNumber: "GC-1041",
      customerFirstName: "Maya",
      customerLastName: "Johnson",
      customerEmail: "maya.j@example.com",
      customerPhone: "(555) 234-8891",
      pickupDate: nextSunday.value,
      pickupDateLabel: nextSunday.label,
      pickupTime: "11:00 AM",
      status: "Paid",
      paymentStatus: "paid",
      subtotal: 24.0,
      tax: 0,
      total: 24.0,
      specialInstructions: "Please include extra napkins!",
      items: [
        {
          productId: "smore-than-grace",
          variantId: "box-4",
          productName: "S'More Than Grace",
          variantLabel: "Box of 4",
          unitPrice: 21.0,
          quantity: 1,
          lineTotal: 21.0,
        },
        {
          productId: "brown-butter-choc-chip",
          variantId: "single",
          productName: "Brown Butter Chocolate Chip",
          variantLabel: "Single Cookie",
          unitPrice: 3.0,
          quantity: 1,
          lineTotal: 3.0,
        },
      ],
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    },
    {
      id: "ord-1042",
      orderNumber: "GC-1042",
      customerFirstName: "Liam",
      customerLastName: "Carter",
      customerEmail: "liam.c@example.com",
      customerPhone: "(555) 982-4410",
      pickupDate: nextSunday.value,
      pickupDateLabel: nextSunday.label,
      pickupTime: "12:30 PM",
      status: "Preparing",
      paymentStatus: "paid",
      subtotal: 19.0,
      tax: 0,
      total: 19.0,
      items: [
        {
          productId: "banana-bread-grace",
          variantId: "box-4",
          productName: "Banana Bread & Grace",
          variantLabel: "Box of 4",
          unitPrice: 19.0,
          quantity: 1,
          lineTotal: 19.0,
        },
      ],
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    },
  ];

  return {
    products: INITIAL_PRODUCTS.map((p) => ({ ...p, archived: false })),
    orders: sampleOrders,
    recurringSchedule: {
      timezone: "America/New_York",
      openDayOfWeek: 4, // Thursday
      openTime: "09:00",
      closeDayOfWeek: 6, // Saturday
      closeTime: "20:00",
      pickupHours: BAKERY_INFO.pickupHours,
      pickupLocation: BAKERY_INFO.pickupLocation,
    },
    scheduleOverride: {
      mode: "force_open",
      reason: "Initial storefront launch window",
    },
    pickupSlots: SUNDAY_PICKUP_SLOTS,
    bakerySettings: {
      aboutHeadline: "A Little About Us",
      aboutParagraphs: [
        "Welcome to Grace & Cravings, a little home bakery built on a love for baking and all things sweet.",
        "Every cookie is made with care, using delicious ingredients and a whole lot of love. Whether you're treating yourself or sharing something sweet with someone special, we're here to make every craving worth it.",
        "Thank you for supporting our little bakery. We can't wait to bake for you!",
      ],
      contactEmail: BAKERY_INFO.email,
      instagramHandle: BAKERY_INFO.instagramHandle,
      taxRate: 0,
    },
  };
}

function normalizeStore(raw: Partial<LocalStoreData>): LocalStoreData {
  const seed = buildSeedData();
  const slots = (raw.pickupSlots ?? seed.pickupSlots).map((slot) => {
    const maxOrders = slot.maxOrders ?? 5;
    const currentOrders = slot.currentOrders ?? Math.max(0, maxOrders - (slot.remaining ?? 0));
    const remaining = Math.max(0, maxOrders - currentOrders);
    return {
      ...slot,
      maxOrders,
      currentOrders,
      remaining,
      available: slot.available && remaining > 0,
    };
  });

  return {
    products: raw.products ?? seed.products,
    orders: raw.orders ?? seed.orders,
    recurringSchedule: raw.recurringSchedule ?? seed.recurringSchedule,
    scheduleOverride: raw.scheduleOverride ?? seed.scheduleOverride,
    pickupSlots: slots,
    bakerySettings: raw.bakerySettings ?? seed.bakerySettings,
  };
}

async function readStore(): Promise<LocalStoreData> {
  if (globalForStore.__graceCravingsStore) {
    return globalForStore.__graceCravingsStore;
  }
  try {
    const raw = await fs.readFile(DB_FILE, "utf8");
    const normalized = normalizeStore(
      JSON.parse(raw) as Partial<LocalStoreData>
    );
    globalForStore.__graceCravingsStore = normalized;
    return normalized;
  } catch {
    const seed = buildSeedData();
    globalForStore.__graceCravingsStore = seed;
    await writeStore(seed);
    return seed;
  }
}

async function writeStore(data: LocalStoreData): Promise<void> {
  globalForStore.__graceCravingsStore = data;
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(DB_FILE, JSON.stringify(data, null, 2), "utf8");
  } catch {
    // Fallback to in-memory store on read-only filesystems
  }
}

export async function getProducts(includeArchived = false) {
  const store = await readStore();
  const list = includeArchived
    ? store.products
    : store.products.filter((p) => !p.archived);
  return [...list].sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function upsertProduct(
  product: Product & { archived?: boolean }
) {
  const store = await readStore();
  const idx = store.products.findIndex((p) => p.id === product.id);
  if (idx >= 0) {
    store.products[idx] = product;
  } else {
    store.products.push(product);
  }
  await writeStore(store);
  return product;
}

export async function getOrders() {
  const store = await readStore();
  return [...store.orders].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function getOrderById(id: string) {
  const store = await readStore();
  return store.orders.find((o) => o.id === id) ?? null;
}

export async function getOrderByNumber(orderNumber: string) {
  const store = await readStore();
  return store.orders.find((o) => o.orderNumber === orderNumber) ?? null;
}

export async function getOrderByStripeSession(sessionId: string) {
  const store = await readStore();
  return store.orders.find((o) => o.stripeSessionId === sessionId) ?? null;
}

export async function createOrder(
  order: OrderRecord,
  pickupTimeId?: string,
  reserveSlotNow = true
) {
  const store = await readStore();
  if (pickupTimeId) {
    const slot = store.pickupSlots.find((s) => s.id === pickupTimeId);
    if (!slot || !slot.available || slot.remaining <= 0) {
      throw new Error("SLOT_FULL");
    }
    if (reserveSlotNow) {
      slot.currentOrders += 1;
      slot.remaining = Math.max(0, slot.maxOrders - slot.currentOrders);
      if (slot.remaining === 0) {
        slot.available = false;
      }
    }
  }
  store.orders.unshift({ ...order, pickupTimeId });
  await writeStore(store);
  return order;
}

export async function attachStripeSessionToOrder(
  orderId: string,
  stripeSessionId: string
) {
  const store = await readStore();
  const order = store.orders.find((o) => o.id === orderId);
  if (!order) return null;
  order.stripeSessionId = stripeSessionId;
  await writeStore(store);
  return order;
}

export async function markOrderPaid(
  orderId: string,
  stripePaymentIntentId?: string
) {
  const store = await readStore();
  const order = store.orders.find((o) => o.id === orderId);
  if (!order) return null;

  const wasPending = order.paymentStatus === "pending";
  order.status = "Paid";
  order.paymentStatus = "paid";
  if (stripePaymentIntentId) {
    order.stripePaymentIntentId = stripePaymentIntentId;
  }

  if (wasPending && order.pickupTimeId) {
    const slot = store.pickupSlots.find((s) => s.id === order.pickupTimeId);
    if (slot && slot.remaining > 0) {
      slot.currentOrders += 1;
      slot.remaining = Math.max(0, slot.maxOrders - slot.currentOrders);
      if (slot.remaining === 0) {
        slot.available = false;
      }
    }
  }

  await writeStore(store);
  return order;
}

export async function markOrderRefunded(orderId: string) {
  const store = await readStore();
  const order = store.orders.find((o) => o.id === orderId);
  if (!order) return null;

  const wasPaid = order.paymentStatus === "paid";
  order.status = "Refunded";
  order.paymentStatus = "refunded";

  if (wasPaid && order.pickupTimeId) {
    const slot = store.pickupSlots.find((s) => s.id === order.pickupTimeId);
    if (slot && slot.currentOrders > 0) {
      slot.currentOrders -= 1;
      slot.remaining = Math.max(0, slot.maxOrders - slot.currentOrders);
      if (slot.remaining > 0) {
        slot.available = true;
      }
    }
  }

  await writeStore(store);
  return order;
}

export async function updateOrderStatus(id: string, status: OrderStatus) {
  const store = await readStore();
  const order = store.orders.find((o) => o.id === id);
  if (!order) return null;
  order.status = status;
  if (
    status === "Paid" ||
    status === "Preparing" ||
    status === "Ready for Pickup" ||
    status === "Picked Up"
  ) {
    order.paymentStatus = "paid";
  } else if (status === "Refunded") {
    order.paymentStatus = "refunded";
  }
  await writeStore(store);
  return order;
}

export async function getPreorderConfig() {
  const store = await readStore();
  return evaluatePreorderWindow(store.recurringSchedule, store.scheduleOverride);
}

export async function getScheduleSettings() {
  const store = await readStore();
  return {
    recurringSchedule: store.recurringSchedule,
    scheduleOverride: store.scheduleOverride,
    pickupSlots: store.pickupSlots,
    evaluated: evaluatePreorderWindow(
      store.recurringSchedule,
      store.scheduleOverride
    ),
  };
}

export async function saveScheduleSettings(input: {
  recurringSchedule?: RecurringScheduleSettings;
  scheduleOverride?: ScheduleOverrideSettings;
  pickupSlots?: PickupSlot[];
}) {
  const store = await readStore();
  if (input.recurringSchedule) {
    store.recurringSchedule = input.recurringSchedule;
  }
  if (input.scheduleOverride) {
    store.scheduleOverride = input.scheduleOverride;
  }
  if (input.pickupSlots) {
    store.pickupSlots = input.pickupSlots.map((slot) => {
      const maxOrders = Math.max(1, Number(slot.maxOrders) || 5);
      const currentOrders = Math.max(0, Number(slot.currentOrders) || 0);
      const remaining = Math.max(0, maxOrders - currentOrders);
      return {
        ...slot,
        maxOrders,
        currentOrders,
        remaining,
        available: slot.available && remaining > 0,
      };
    });
  }
  await writeStore(store);
  return {
    recurringSchedule: store.recurringSchedule,
    scheduleOverride: store.scheduleOverride,
    pickupSlots: store.pickupSlots,
    evaluated: evaluatePreorderWindow(
      store.recurringSchedule,
      store.scheduleOverride
    ),
  };
}

export async function getPickupSlots() {
  const store = await readStore();
  return store.pickupSlots;
}

export async function getDashboardSummary() {
  const store = await readStore();
  const preorderConfig = evaluatePreorderWindow(
    store.recurringSchedule,
    store.scheduleOverride
  );
  const paidStatuses: OrderStatus[] = [
    "Paid",
    "Preparing",
    "Ready for Pickup",
    "Picked Up",
  ];
  const paidOrders = store.orders.filter((o) => paidStatuses.includes(o.status));
  const totalRevenue = paidOrders.reduce((sum, o) => sum + o.total, 0);
  const pendingOrders = store.orders.filter(
    (o) => o.status === "Paid" || o.status === "Preparing"
  ).length;
  const upcomingPickups = store.orders.filter(
    (o) =>
      o.status === "Paid" ||
      o.status === "Preparing" ||
      o.status === "Ready for Pickup"
  ).length;
  const activeProducts = store.products.filter(
    (p) => !p.archived && !p.soldOut
  ).length;

  const productTotals = new Map<
    string,
    { name: string; quantity: number; revenue: number }
  >();
  for (const order of paidOrders) {
    for (const item of order.items) {
      const existing = productTotals.get(item.productId) ?? {
        name: item.productName,
        quantity: 0,
        revenue: 0,
      };
      existing.quantity += item.quantity;
      existing.revenue += item.lineTotal;
      productTotals.set(item.productId, existing);
    }
  }

  const topProducts = Array.from(productTotals.values()).sort(
    (a, b) => b.revenue - a.revenue
  );

  return {
    metrics: {
      totalRevenue,
      totalOrders: paidOrders.length,
      pendingOrders,
      upcomingPickups,
      activeProducts,
      preorderStatus: preorderConfig.state,
    },
    recentOrders: [...store.orders]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
      .slice(0, 5),
    topProducts,
    preorderConfig,
    pickupSlots: store.pickupSlots,
  };
}

export async function getBakerySettings(): Promise<BakerySettings> {
  const store = await readStore();
  return store.bakerySettings;
}

export async function saveBakerySettings(
  settings: BakerySettings
): Promise<BakerySettings> {
  const store = await readStore();
  store.bakerySettings = settings;
  await writeStore(store);
  return store.bakerySettings;
}

export async function getAnalyticsSummary(): Promise<AnalyticsSummary> {
  const store = await readStore();
  const paidStatuses: OrderStatus[] = [
    "Paid",
    "Preparing",
    "Ready for Pickup",
    "Picked Up",
  ];
  const paidOrders = store.orders.filter((o) => paidStatuses.includes(o.status));

  const totalSales = paidOrders.reduce((sum, o) => sum + o.total, 0);
  const paidOrderCount = paidOrders.length;
  const averageOrderValue = paidOrderCount > 0 ? totalSales / paidOrderCount : 0;

  // Repeat customers (by email)
  const customerCounts = new Map<string, number>();
  for (const order of paidOrders) {
    const email = order.customerEmail.toLowerCase();
    customerCounts.set(email, (customerCounts.get(email) ?? 0) + 1);
  }
  const uniqueCustomers = customerCounts.size;
  const repeatCustomers = Array.from(customerCounts.values()).filter(
    (c) => c > 1
  ).length;

  // Product breakdown (include active catalog products even if 0 sold)
  const productStats = new Map<
    string,
    { name: string; quantity: number; revenue: number }
  >();
  for (const product of store.products.filter((p) => !p.archived)) {
    productStats.set(product.id, { name: product.name, quantity: 0, revenue: 0 });
  }
  for (const order of paidOrders) {
    for (const item of order.items) {
      const entry = productStats.get(item.productId) ?? {
        name: item.productName,
        quantity: 0,
        revenue: 0,
      };
      entry.quantity += item.quantity;
      entry.revenue += item.lineTotal;
      productStats.set(item.productId, entry);
    }
  }
  const productBreakdown = Array.from(productStats.values()).sort(
    (a, b) => b.quantity - a.quantity || b.revenue - a.revenue
  );
  const mostPopularCookie = productBreakdown[0] ?? null;
  const leastPopularCookie =
    productBreakdown.length > 0
      ? productBreakdown[productBreakdown.length - 1]
      : null;

  // Weekly sales grouped by Sunday pickup window
  const weeklyMap = new Map<string, { orders: number; revenue: number }>();
  const monthlyMap = new Map<string, { orders: number; revenue: number }>();
  for (const order of paidOrders) {
    const weekKey = order.pickupDateLabel || order.pickupDate;
    const w = weeklyMap.get(weekKey) ?? { orders: 0, revenue: 0 };
    w.orders += 1;
    w.revenue += order.total;
    weeklyMap.set(weekKey, w);

    const monthDate = new Date(`${order.pickupDate}T12:00:00`);
    const monthKey = Number.isNaN(monthDate.getTime())
      ? "Current Month"
      : monthDate.toLocaleDateString("en-US", { month: "long", year: "numeric" });
    const m = monthlyMap.get(monthKey) ?? { orders: 0, revenue: 0 };
    m.orders += 1;
    m.revenue += order.total;
    monthlyMap.set(monthKey, m);
  }

  return {
    totalSales,
    paidOrderCount,
    averageOrderValue,
    repeatCustomers,
    uniqueCustomers,
    mostPopularCookie,
    leastPopularCookie,
    productBreakdown,
    weeklySales: Array.from(weeklyMap.entries()).map(([label, v]) => ({
      label,
      ...v,
    })),
    monthlySales: Array.from(monthlyMap.entries()).map(([label, v]) => ({
      label,
      ...v,
    })),
  };
}
