import { migrate } from "drizzle-orm/bun-sqlite/migrator";
import { catalogConfig } from "../config";
import { db, sqlite } from "./client";

try {
  migrate(db, { migrationsFolder: catalogConfig.migrationsFolder });
  console.log("Catalog database migrations applied.");
} finally {
  sqlite.close();
}
