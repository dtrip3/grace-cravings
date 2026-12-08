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
}

const DATA_DIR = path.join(process.cwd(), ".data");
const DB_FILE = path.join(DATA_DIR, "grace-cravings-db.json");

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
  };
}

async function readStore(): Promise<LocalStoreData> {
  try {
    const raw = await fs.readFile(DB_FILE, "utf8");
    return normalizeStore(JSON.parse(raw) as Partial<LocalStoreData>);
  } catch {
    const seed = buildSeedData();
    await writeStore(seed);
    return seed;
  }
}

async function writeStore(data: LocalStoreData): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DB_FILE, JSON.stringify(data, null, 2), "utf8");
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

export async function createOrder(order: OrderRecord, pickupTimeId?: string) {
  const store = await readStore();
  if (pickupTimeId) {
    const slot = store.pickupSlots.find((s) => s.id === pickupTimeId);
    if (!slot || !slot.available || slot.remaining <= 0) {
      throw new Error("SLOT_FULL");
    }
    slot.currentOrders += 1;
    slot.remaining = Math.max(0, slot.maxOrders - slot.currentOrders);
    if (slot.remaining === 0) {
      slot.available = false;
    }
  }
  store.orders.unshift(order);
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
