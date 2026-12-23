import { migrate } from "drizzle-orm/bun-sqlite/migrator";
import { ordersConfig } from "../config";
import { db, sqlite } from "./client";

try {
  migrate(db, { migrationsFolder: ordersConfig.migrationsFolder });
  console.log("Orders database migrations applied.");
} finally {
  sqlite.close();
}
