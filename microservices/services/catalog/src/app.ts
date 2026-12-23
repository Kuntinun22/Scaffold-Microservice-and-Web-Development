import { sql } from "drizzle-orm";
import { Elysia, t } from "elysia";
import { db as defaultDb } from "./db/client";

export function createCatalogApp(db = defaultDb) {
  return new Elysia().get(
    "/health",
    ({ set }) => {
      try {
        db.get(sql`SELECT 1`);
        return {
          status: "ok" as const,
          service: "catalog" as const,
          database: "ok" as const,
        };
      } catch {
        set.status = 503;
        return {
          status: "error" as const,
          service: "catalog" as const,
          database: "error" as const,
        };
      }
    },
    {
      response: {
        200: t.Object({
          status: t.Literal("ok"),
          service: t.Literal("catalog"),
          database: t.Literal("ok"),
        }),
        503: t.Object({
          status: t.Literal("error"),
          service: t.Literal("catalog"),
          database: t.Literal("error"),
        }),
      },
    },
  );
}

export const app = createCatalogApp();
