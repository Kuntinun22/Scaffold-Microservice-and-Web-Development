import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { Database } from "bun:sqlite";
import { drizzle } from "drizzle-orm/bun-sqlite";
import { catalogConfig } from "../config";
import * as schema from "./schema";

export function createCatalogDb(databasePath = catalogConfig.databasePath) {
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

export const { sqlite, db } = createCatalogDb();
