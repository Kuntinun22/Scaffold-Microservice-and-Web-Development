import { migrate } from "drizzle-orm/bun-sqlite/migrator";
import { app } from "./app";
import { ordersConfig } from "./config";
import { db } from "./db/client";

if (import.meta.main) {
  migrate(db, { migrationsFolder: ordersConfig.migrationsFolder });
  app.listen(ordersConfig.port);
  console.log(
    `Order Service listening at http://localhost:${ordersConfig.port}`,
  );
}

export default app;
