import "server-only";
import { randomBytes } from "node:crypto";
import { db } from "./db";
import { hashPassword } from "./password";
import type { OrderStatus, PaymentMethod, Prisma } from "@/generated/prisma/client";

/** Datenzugriff für Benutzer und Bestellungen. */

export const users = {
  byPhone: (phone: string) => db.user.findUnique({ where: { phone } }),
  byId: (id: string) => db.user.findUnique({ where: { id } }),
  async create(name: string, phone: string, password: string) {
    return db.user.create({ data: { name, phone, hash: await hashPassword(password) } });
  },
};

export class StockError extends Error {}

type NewOrder = {
  userId: string;
  items: { productId: string; qty: number }[];
  shipping: string;
  payment: PaymentMethod;
  address: Record<string, string>;
  coupon?: string;
  note?: string;
  totals: (subtotal: number) => { discount: number; shippingCost: number; total: number; error?: string };
};

const orderId = () => `MR-${Date.now().toString(36).toUpperCase()}${randomBytes(2).toString("hex").toUpperCase()}`;

export const orders = {
  /**
   * Legt eine Bestellung an. Preise kommen ausschließlich aus der Datenbank; der Bestand wird
   * in derselben Transaktion atomar reserviert (UPDATE … WHERE stock >= qty).
   */
  async create(input: NewOrder) {
    return db.$transaction(async (tx) => {
      const ids = input.items.map((i) => i.productId);
      const products = await tx.product.findMany({ where: { id: { in: ids }, active: true } });
      const lines = input.items.map(({ productId, qty }) => {
        const p = products.find((x) => x.id === productId);
        if (!p) throw new StockError("یکی از کالاهای سبد دیگر موجود نیست.");
        return { productId: p.id, slug: p.slug, name: p.name, price: p.price, qty };
      });
      for (const l of lines) {
        const r = await tx.product.updateMany({ where: { id: l.productId, stock: { gte: l.qty } }, data: { stock: { decrement: l.qty } } });
        if (r.count !== 1) throw new StockError(`موجودی «${l.name}» کافی نیست.`);
      }
      const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
      const t = input.totals(subtotal);
      if (t.error) throw new StockError(t.error);
      return tx.order.create({
        data: {
          id: orderId(),
          userId: input.userId,
          subtotal,
          discount: t.discount,
          shippingCost: t.shippingCost,
          total: t.total,
          coupon: input.coupon || null,
          note: input.note || null,
          shipping: input.shipping,
          payment: input.payment,
          address: input.address,
          status: input.payment === "ONLINE" ? "AWAITING_PAYMENT" : "PROCESSING",
          items: { create: lines },
        },
      });
    });
  },

  get: (id: string) => db.order.findUnique({ where: { id }, include: { items: true } }),
  byAuthority: (authority: string) => db.order.findUnique({ where: { authority } }),

  forUser: (userId: string) =>
    db.order.findMany({ where: { userId }, include: { items: true }, orderBy: { createdAt: "desc" } }),

  setAuthority: (id: string, authority: string) => db.order.update({ where: { id }, data: { authority } }),

  /** Zahlung bestätigt – nur aus AWAITING_PAYMENT heraus (idempotent). */
  async markPaid(id: string, refId: string) {
    const r = await db.order.updateMany({
      where: { id, status: "AWAITING_PAYMENT" },
      data: { status: "PAID", refId, paidAt: new Date() },
    });
    return r.count === 1;
  },

  /** Statuswechsel; bei Stornierung wird der reservierte Bestand zurückgebucht. */
  async setStatus(id: string, status: OrderStatus) {
    return db.$transaction(async (tx) => {
      const o = await tx.order.findUnique({ where: { id }, include: { items: true } });
      if (!o) return null;
      if (o.status === status) return o;
      if (o.status === "CANCELLED") throw new Error("Stornierte Bestellungen können nicht reaktiviert werden.");
      if (status === "CANCELLED") {
        for (const i of o.items) {
          await tx.product.updateMany({ where: { id: i.productId }, data: { stock: { increment: i.qty } } });
        }
      }
      return tx.order.update({ where: { id }, data: { status } });
    });
  },
};

export type OrderWithItems = Prisma.OrderGetPayload<{ include: { items: true } }>;
