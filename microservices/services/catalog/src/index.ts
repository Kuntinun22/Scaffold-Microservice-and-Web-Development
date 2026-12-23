import { migrate } from "drizzle-orm/bun-sqlite/migrator";
import { app } from "./app";
import { catalogConfig } from "./config";
import { db } from "./db/client";

if (import.meta.main) {
  migrate(db, { migrationsFolder: catalogConfig.migrationsFolder });
  app.listen(catalogConfig.port);
  console.log(
    `Catalog Service listening at http://localhost:${catalogConfig.port}`,
  );
}

export default app;
