import { and, eq } from "drizzle-orm";
import type { BunSQLiteDatabase } from "drizzle-orm/bun-sqlite";
import * as schema from "./db/schema";

export type OrdersDb = BunSQLiteDatabase<typeof schema>;

export type CreateOrderInput = {
  productId: string;
  quantity: number;
};

export type OrderErrorCode =
  | "VALIDATION_ERROR"
  | "NOT_FOUND"
  | "FORBIDDEN"
  | "INVALID_STATE";

/** Domain error thrown by order service operations. */
export class OrderError extends Error {
  readonly code: OrderErrorCode;

  constructor(code: OrderErrorCode, message: string) {
    super(message);
    this.name = "OrderError";
    this.code = code;
  }
}

function assertNonEmptyString(value: unknown, fieldName: string): string {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new OrderError("VALIDATION_ERROR", `${fieldName} is required`);
  }
  return value.trim();
}

function assertValidQuantity(quantity: unknown): number {
  if (
    typeof quantity !== "number" ||
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    quantity > 5
  ) {
    throw new OrderError(
      "VALIDATION_ERROR",
      "quantity must be an integer between 1 and 5",
    );
  }
  return quantity;
}

/**
 * Create a pending order and its item snapshot inside a single transaction.
 * Price, product name, and owner are always sourced from trusted server/DB state.
 */
export function createOrder(
  db: OrdersDb,
  actorId: string,
  input: CreateOrderInput,
) {
  const ownerId = assertNonEmptyString(actorId, "actorId");
  const productId = assertNonEmptyString(input?.productId, "productId");
  const quantity = assertValidQuantity(input?.quantity);

  return db.transaction((tx) => {
    const product = tx
      .select()
      .from(schema.products)
      .where(eq(schema.products.id, productId))
      .get();

    if (!product) {
      throw new OrderError("NOT_FOUND", `Product not found: ${productId}`);
    }

    const order = {
      id: crypto.randomUUID(),
      ownerId,
      status: "pending" as const,
      createdAt: new Date(),
    };

    tx.insert(schema.orders).values(order).run();

    const item = {
      orderId: order.id,
      productId: product.id,
      productNameSnapshot: product.name,
      unitPriceCents: product.priceCents,
      quantity,
    };

    tx.insert(schema.orderItems).values(item).run();

    return {
      ...order,
      items: [item],
      totalCents: product.priceCents * quantity,
    };
  });
}

/**
 * Cancel a pending order owned by actorId.
 * Rejects missing orders, non-owners, and non-pending statuses.
 */
export function cancelOrder(
  db: OrdersDb,
  actorId: string,
  orderId: string,
) {
  const ownerId = assertNonEmptyString(actorId, "actorId");
  const targetOrderId = assertNonEmptyString(orderId, "orderId");

  return db.transaction((tx) => {
    const existing = tx
      .select()
      .from(schema.orders)
      .where(eq(schema.orders.id, targetOrderId))
      .get();

    if (!existing) {
      throw new OrderError("NOT_FOUND", `Order not found: ${targetOrderId}`);
    }

    if (existing.ownerId !== ownerId) {
      throw new OrderError(
        "FORBIDDEN",
        "Only the order owner can cancel this order",
      );
    }

    if (existing.status !== "pending") {
      throw new OrderError(
        "INVALID_STATE",
        `Cannot cancel order with status ${existing.status}`,
      );
    }

    const updated = tx
      .update(schema.orders)
      .set({ status: "cancelled" })
      .where(
        and(
          eq(schema.orders.id, targetOrderId),
          eq(schema.orders.ownerId, ownerId),
          eq(schema.orders.status, "pending"),
        ),
      )
      .returning()
      .get();

    if (!updated) {
      throw new OrderError("INVALID_STATE", "Order state changed concurrently");
    }

    return updated;
  });
}
