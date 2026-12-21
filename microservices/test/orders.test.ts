import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { Database } from "bun:sqlite";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/bun-sqlite";
import { migrate } from "drizzle-orm/bun-sqlite/migrator";
import * as schema from "../src/db/schema";
import {
  cancelOrder,
  createOrder,
  OrderError,
  type CreateOrderInput,
  type OrdersDb,
} from "../src/orders";

let sqlite: Database;
let db: OrdersDb;

const actorA = "user-a";
const actorB = "user-b";

beforeEach(() => {
  sqlite = new Database(":memory:");
  sqlite.exec("PRAGMA foreign_keys = ON;");
  db = drizzle(sqlite, { schema });
  migrate(db, { migrationsFolder: "./drizzle" });

  db.insert(schema.products)
    .values({
      id: "pen-01",
      sku: "PEN-01",
      name: "Blue Pen",
      priceCents: 12900,
      createdAt: new Date("2026-01-01T00:00:00Z"),
    })
    .run();
});

afterEach(() => {
  sqlite.close();
});

describe("createOrder", () => {
  test("creates a pending order and item snapshot with DB price", () => {
    const created = createOrder(db, actorA, {
      productId: "pen-01",
      quantity: 2,
    });

    expect(created.ownerId).toBe(actorA);
    expect(created.status).toBe("pending");
    expect(created.totalCents).toBe(25800);
    expect(created.items).toEqual([
      {
        orderId: created.id,
        productId: "pen-01",
        productNameSnapshot: "Blue Pen",
        unitPriceCents: 12900,
        quantity: 2,
      },
    ]);

    const savedOrders = db.select().from(schema.orders).all();
    const savedItems = db.select().from(schema.orderItems).all();
    expect(savedOrders).toHaveLength(1);
    expect(savedItems).toHaveLength(1);
  });

  test("accepts boundary quantities 1 and 5", () => {
    const minOrder = createOrder(db, actorA, {
      productId: "pen-01",
      quantity: 1,
    });
    const maxOrder = createOrder(db, actorA, {
      productId: "pen-01",
      quantity: 5,
    });

    expect(minOrder.items[0]?.quantity).toBe(1);
    expect(minOrder.totalCents).toBe(12900);
    expect(maxOrder.items[0]?.quantity).toBe(5);
    expect(maxOrder.totalCents).toBe(64500);
  });

  test("rejects quantities 0, 6, -1, and 1.5 without saving anything", () => {
    for (const badQuantity of [0, 6, -1, 1.5]) {
      expect(() =>
        createOrder(db, actorA, { productId: "pen-01", quantity: badQuantity }),
      ).toThrow(OrderError);
    }

    expect(db.select().from(schema.orders).all()).toHaveLength(0);
    expect(db.select().from(schema.orderItems).all()).toHaveLength(0);
  });

  test("rejects unknown productId without creating an order", () => {
    expect(() =>
      createOrder(db, actorA, { productId: "unknown", quantity: 2 }),
    ).toThrow(OrderError);

    expect(db.select().from(schema.orders).all()).toHaveLength(0);
    expect(db.select().from(schema.orderItems).all()).toHaveLength(0);
  });

  test("ignores forged ownerId, productName, or priceCents in input", () => {
    const untrustedInput = {
      productId: "pen-01",
      quantity: 2,
      ownerId: actorB,
      productNameSnapshot: "Fake Product",
      priceCents: 1,
      unitPriceCents: 1,
    } as CreateOrderInput;

    const created = createOrder(db, actorA, untrustedInput);

    expect(created.ownerId).toBe(actorA);
    expect(created.items[0]?.productNameSnapshot).toBe("Blue Pen");
    expect(created.items[0]?.unitPriceCents).toBe(12900);
    expect(created.totalCents).toBe(25800);
  });

  test("preserves price and name snapshot after product changes", () => {
    const created = createOrder(db, actorA, {
      productId: "pen-01",
      quantity: 2,
    });

    db.update(schema.products)
      .set({ name: "Premium Pen", priceCents: 14900 })
      .where(eq(schema.products.id, "pen-01"))
      .run();

    const savedItem = db
      .select()
      .from(schema.orderItems)
      .where(eq(schema.orderItems.orderId, created.id))
      .get();

    expect(savedItem?.productNameSnapshot).toBe("Blue Pen");
    expect(savedItem?.unitPriceCents).toBe(12900);
  });

  test("rolls back order if order_items insert fails", () => {
    sqlite.exec(`
      CREATE TRIGGER fail_order_items_insert
      BEFORE INSERT ON order_items
      BEGIN
        SELECT RAISE(ABORT, 'simulated order_items failure');
      END;
    `);

    expect(() =>
      createOrder(db, actorA, { productId: "pen-01", quantity: 2 }),
    ).toThrow(/simulated order_items failure/);

    expect(db.select().from(schema.orders).all()).toHaveLength(0);
    expect(db.select().from(schema.orderItems).all()).toHaveLength(0);
  });
});

describe("cancelOrder", () => {
  test("allows owner to cancel a pending order", () => {
    const created = createOrder(db, actorA, {
      productId: "pen-01",
      quantity: 2,
    });

    const cancelled = cancelOrder(db, actorA, created.id);
    expect(cancelled.status).toBe("cancelled");

    const saved = db
      .select()
      .from(schema.orders)
      .where(eq(schema.orders.id, created.id))
      .get();
    expect(saved?.status).toBe("cancelled");
  });

  test("prevents another user from cancelling an order", () => {
    const created = createOrder(db, actorA, {
      productId: "pen-01",
      quantity: 1,
    });

    expect(() => cancelOrder(db, actorB, created.id)).toThrow(OrderError);

    const saved = db
      .select()
      .from(schema.orders)
      .where(eq(schema.orders.id, created.id))
      .get();
    expect(saved?.status).toBe("pending");
  });

  test("prevents cancelling confirmed or already cancelled orders", () => {
    const confirmedOrder = createOrder(db, actorA, {
      productId: "pen-01",
      quantity: 1,
    });
    db.update(schema.orders)
      .set({ status: "confirmed" })
      .where(eq(schema.orders.id, confirmedOrder.id))
      .run();

    expect(() => cancelOrder(db, actorA, confirmedOrder.id)).toThrow(
      OrderError,
    );

    const cancelledOrder = createOrder(db, actorA, {
      productId: "pen-01",
      quantity: 1,
    });
    cancelOrder(db, actorA, cancelledOrder.id);

    expect(() => cancelOrder(db, actorA, cancelledOrder.id)).toThrow(
      OrderError,
    );
  });
});
