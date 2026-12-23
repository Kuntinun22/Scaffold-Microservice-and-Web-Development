import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { Database } from "bun:sqlite";
import { drizzle } from "drizzle-orm/bun-sqlite";
import { ordersConfig } from "../config";
import * as schema from "./schema";

export function createOrdersDb(databasePath = ordersConfig.databasePath) {
  if (databasePath !== ":memory:") {
    mkdirSync(dirname(resolve(databasePath)), { recursive: true });
  }

  const sqlite = new Database(databasePath);
  sqlite.exec("PRAGMA foreign_keys = ON;");

  return {
    sqlite,
    db: drizzle(sqlite, { schema }),
  };
}

export const { sqlite, db } = createOrdersDb();
