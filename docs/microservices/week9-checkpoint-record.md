# Week 9 checkpoint
- Branch: `week9-microservice`
- OS / runtime version: Windows, Bun `1.4.5`
- Working directory และคำสั่งที่ใช้: `microservices/` — `bun services/catalog/src/db/migrate.ts`, `bun services/orders/src/db/migrate.ts`, `bun run check`, รัน `services/catalog/src/index.ts` (port `3101`) และ `services/orders/src/index.ts` (port `3102`) แล้วยิง `GET /health`
- ผู้ตรวจ / วันที่: ภูมิ / 2026-12-23
## ผลตรวจร่วม
| กรณีที่ตรวจ | ผลที่คาด | ผลจริง | สถานะ |
|---|---|---|---|
| Catalog health | HTTP 200 และชื่อ Catalog | `HTTP 200` `{"status":"ok","service":"catalog","database":"ok"}` ที่ `http://localhost:3101/health` | ผ่าน |
| Order health | HTTP 200 และชื่อ Order | `HTTP 200` `{"status":"ok","service":"orders","database":"ok"}` ที่ `http://localhost:3102/health` | ผ่าน |
| migration / check | ตรวจ output จริง | `Catalog database migrations applied.`, `Orders database migrations applied.`, `bun run check` (`eslint .`, `tsc --noEmit`, `bun test`) ผ่าน 33/33 tests | ผ่าน |
| ขอบเขต DB / imports | ไม่เข้าถึงข้าม Service โดยตรง | `catalog.sqlite` มีเฉพาะ `products`, `orders.sqlite` มีเฉพาะ `orders`, `order_items`; ไม่พบการ import `schema`/`client` ข้าม Service | ผ่าน |
| Git status / diff | เฉพาะไฟล์ใน scope; ไม่ stage SQLite ทดสอบ | `git status` มีเฉพาะ `week9-boundary-map.md`, `week9-checkpoint-record.md`, `services/catalog/**`, `services/orders/**` (ไม่มีไฟล์ `.sqlite` ถูก stage) | ผ่าน |
- ข้อผิดพลาดหรือสิ่งที่ยังไม่ได้ตรวจ: ยังไม่ได้ทดสอบ business API routes, ระบบ auth/login จริง หรือการเรียก HTTP ข้าม Service (ซึ่งเป็นขอบเขตของสัปดาห์ถัดไป)
- แนวทางแก้และผลตรวจซ้ำ: ไม่พบ error ระหว่างรันตรวจ
## คำตอบรายบุคคล
- ชื่อผู้เรียน: ภูมิ
- คำถาม / คำตอบด้วยตนเอง: 
- **คำถาม:** ทำไม Order Service ถึงไม่ควรเปิดฐานข้อมูลหรือ import schema ของ Catalog Service โดยตรง?
- **คำตอบ:** เพราะแต่ละ Service ต้องเป็นเจ้าของข้อมูลของตัวเอง ถ้า Order ไปผูกกับตารางของ Catalog โดยตรง เวลา Catalog แก้โครงสร้างตารางจะทำให้ Order พังตามไปด้วย จึงควรแยกฐานข้อมูลกันและรอสื่อสารผ่าน API แทน
- Feedback / สิ่งที่ต้องตรวจซ้ำ: ผล `HTTP 200` จาก `/health` ยืนยันแค่ว่าแต่ละ Service เปิดใช้งานและเช็กฐานข้อมูลตัวเองด้วย `SELECT 1` ได้เท่านั้น ยังไม่รวมการสร้างออเดอร์หรือการคุยกันข้าม Service (อยู่ในแผนสัปดาห์ถัดไป) และก่อน push ควรตรวจ `git status` กับ branch `week9-microservice` ให้เรียบร้อยเพื่อแยก PR ของ Week 9 ออกจากงานอื่นให้ชัดเจน
