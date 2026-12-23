# Week 9: Service boundary map
## Catalog Service
- หน้าที่และตาราง/fields: ดูแลข้อมูลสินค้าและราคาปัจจุบัน — ตาราง `products` (`id`, `sku`, `name`, `priceCents`, `createdAt`)
- Entry point: `microservices/services/catalog/src/index.ts`
- Config: `microservices/services/catalog/src/config.ts`
- Schema: `microservices/services/catalog/src/db/schema.ts`
- Migration folder: `microservices/services/catalog/drizzle/`
- SQLite path: `microservices/services/catalog/data/catalog.sqlite`
- Port และ health URL: `3101`, `http://localhost:3101/health`
## Order Service
- หน้าที่และตาราง/fields: ดูแลคำสั่งซื้อและราคา ณ เวลาสั่งซื้อ — ตาราง `orders` (`id`, `ownerId`, `status`, `createdAt`) และ `order_items` (`orderId`, `productId`, `productNameSnapshot`, `unitPriceCents`, `quantity`)
- Entry point: `microservices/services/orders/src/index.ts`
- Config: `microservices/services/orders/src/config.ts`
- Schema: `microservices/services/orders/src/db/schema.ts`
- Migration folder: `microservices/services/orders/drizzle/`
- SQLite path: `microservices/services/orders/data/orders.sqlite`
- Port และ health URL: `3102`, `http://localhost:3102/health`
## Dependency ที่อนุญาตและที่ห้าม
- อนุญาต/แผน Week 10: Web เรียก API ตาม contract; การสื่อสารผ่าน HTTP ระหว่าง Catalog กับ Order Service เป็นแผนใน Week 10 ยังไม่สร้างในสัปดาห์นี้
- ห้าม: import `schema`/`client` หรือเปิดไฟล์ฐานข้อมูลของอีก Service โดยตรง
## Trade-off
- ประโยชน์: แยกการพัฒนา แก้ไข และ deploy ตามเจ้าของข้อมูลได้; ต้นทุน: ต้องรันและดูแลหลาย process รวมถึงจัดการการเรียกผ่าน HTTP เพิ่มขึ้น
## Acceptance cases (สำหรับตรวจใน Action ถัดไป)
| กรณีที่ตรวจ | ผลที่คาด | ผลจริง | สถานะ |
|---|---|---|---|
| ฐานข้อมูล | Catalog และ Order ใช้ไฟล์ SQLite แยกคนละไฟล์ (`catalog.sqlite` / `orders.sqlite`) | `catalog.sqlite` มีเฉพาะ `products` และ `orders.sqlite` มีเฉพาะ `orders`, `order_items` | ผ่าน |
| Port | Catalog รันบน port `3101` และ Order รันบน port `3102` | เปิดรันแยก 2 process พร้อมกันได้บน port `3101` และ `3102` | ผ่าน |
| Health | แต่ละ Service ตอบ `200` ที่ `/health` | `http://localhost:3101/health` ตอบ `200 {"status":"ok","service":"catalog","database":"ok"}` และ `http://localhost:3102/health` ตอบ `200 {"status":"ok","service":"orders","database":"ok"}` | ผ่าน |
| ขอบเขต | ไม่เปิด DB หรือ import `schema`/`client` ข้าม Service | ไม่พบการ import `schema`/`client` หรือเปิดไฟล์ DB ข้าม Service | ผ่าน |
