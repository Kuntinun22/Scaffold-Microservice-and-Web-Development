import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const serviceRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");

export const catalogConfig = {
  serviceName: "catalog" as const,
  port: Number(Bun.env.CATALOG_PORT ?? Bun.env.PORT ?? 3101),
  databasePath:
    Bun.env.CATALOG_DATABASE_PATH ??
    Bun.env.DATABASE_PATH ??
    resolve(serviceRoot, "data/catalog.sqlite"),
  migrationsFolder: resolve(serviceRoot, "drizzle"),
};
