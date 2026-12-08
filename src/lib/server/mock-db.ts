import "server-only";
import { randomBytes, randomUUID, scrypt as _scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

/**
 * پایگاه‌داده‌ی آزمایشی درون‌حافظه‌ای تا زمان آماده شدن بک‌اند.
 * رمزها با scrypt و salt تصادفی هش می‌شوند؛ هیچ رمزی به‌صورت متن ساده ذخیره نمی‌شود.
 */
const scrypt = promisify(_scrypt) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>;

export type User = { id: string; name: string; phone: string; hash: string; createdAt: string };
export type OrderItem = { id: string; slug: string; name: string; price: number; qty: number };
export type Order = {
  id: string;
  userId: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  shippingCost: number;
  total: number;
  shipping: string;
  payment: "online" | "cod";
  address: Record<string, string>;
  status: "awaiting_payment" | "paid" | "processing" | "cancelled";
  createdAt: string;
};

type DB = { users: Map<string, User>; orders: Map<string, Order> };
const g = globalThis as unknown as { __mrdDb?: DB };
const db: DB = (g.__mrdDb ??= { users: new Map(), orders: new Map() });

export async function hashPassword(pw: string) {
  const salt = randomBytes(16);
  const key = await scrypt(pw, salt, 64);
  return `${salt.toString("hex")}:${key.toString("hex")}`;
}

export async function verifyPassword(pw: string, stored: string) {
  const [saltHex, keyHex] = stored.split(":");
  const key = await scrypt(pw, Buffer.from(saltHex, "hex"), 64);
  const expected = Buffer.from(keyHex, "hex");
  return expected.length === key.length && timingSafeEqual(expected, key);
}

export const users = {
  byPhone: (phone: string) => [...db.users.values()].find((u) => u.phone === phone),
  byId: (id: string) => db.users.get(id),
  async create(name: string, phone: string, password: string) {
    const user: User = { id: randomUUID(), name, phone, hash: await hashPassword(password), createdAt: new Date().toISOString() };
    db.users.set(user.id, user);
    return user;
  },
};

export const orders = {
  create(o: Omit<Order, "id" | "createdAt">) {
    const id = `MR-${Date.now().toString(36).toUpperCase()}${randomBytes(2).toString("hex").toUpperCase()}`;
    const order: Order = { ...o, id, createdAt: new Date().toISOString() };
    db.orders.set(id, order);
    return order;
  },
  get: (id: string) => db.orders.get(id),
  forUser: (userId: string) =>
    [...db.orders.values()].filter((o) => o.userId === userId).sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  setStatus(id: string, status: Order["status"]) {
    const o = db.orders.get(id);
    if (o) o.status = status;
    return o;
  },
};
