import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const serviceRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");

export const ordersConfig = {
  serviceName: "orders" as const,
  port: Number(Bun.env.ORDERS_PORT ?? Bun.env.PORT ?? 3102),
  databasePath:
    Bun.env.ORDERS_DATABASE_PATH ??
    Bun.env.DATABASE_PATH ??
    resolve(serviceRoot, "data/orders.sqlite"),
  migrationsFolder: resolve(serviceRoot, "drizzle"),
};
