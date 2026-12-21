# Week 8 — Checkpoint record
- ผู้เรียน: ภูมิ  เลขที่: 34
- Branch: `week8-microservice`
- สภาพแวดล้อม: Bun `1.4.5` บน Windows, SQLite `:memory:` + Drizzle ORM (`PRAGMA foreign_keys = ON`)
- คำสั่ง: `bun test test/orders.test.ts` และ `bun run check` (`eslint . && tsc --noEmit && bun test`) จาก `microservices/`
- ผลจริง: `orders.test.ts` ผ่านทั้งหมด 10 tests (`34 expect() calls`) และ `bun run check` ผ่านทั้งหมด (`eslint`, `tsc --noEmit`, และ `bun test` 33 tests across 6 files)
- จำนวน tests: 10 (ใน `orders.test.ts`) / 33 (รวมทั้ง `bun run check`) | ผ่าน: 10 / 33 | ไม่ผ่าน: 0

## กรณีที่ตรวจ
| กรณี | ข้อมูลเข้า | ผลที่คาด | ผลจริง | ผ่าน/ไม่ผ่าน |
|---|---|---|---|---|
| จำนวนที่สั่งถูกต้องและไม่ถูกต้อง | `quantity` = `1`, `5` และ `0`, `6`, `-1`, `1.5` | `1` และ `5` ผ่าน; `0`, `6`, `-1`, `1.5` ถูกปฏิเสธและไม่บันทึกข้อมูล | `1` และ `5` สร้าง order สำเร็จ; `0`, `6`, `-1`, `1.5` โยน `OrderError` และไม่พบข้อมูลค้างใน `orders` / `order_items` | ผ่าน |
| สินค้าไม่พบ | `productId = "unknown"`, `quantity = 2` | ไม่สร้างคำสั่งซื้อใหม่และไม่มีรายการสินค้าค้าง | โยน `OrderError` (`NOT_FOUND`) และจำนวนแถวใน `orders` / `order_items` เป็น `0` | ผ่าน |
| ราคาเปลี่ยนหลังซื้อ | สร้าง order `pen-01` ราคา `12900` แล้วอัปเดตราคาสินค้าเป็น `14900` | คำสั่งซื้อเดิมยังเก็บราคาต่อหน่วยขณะสั่งซื้อ (`12900`) | `order_items.unitPriceCents` ยังเป็น `12900` และ `productNameSnapshot` ยังเป็นชื่อเดิม | ผ่าน |
| เจ้าของยกเลิก `pending` | ผู้ใช้ A ยกเลิก order ของ A ที่สถานะ `pending` | ยกเลิกสำเร็จ สถานะเปลี่ยนเป็น `cancelled` | `cancelOrder` คืนสถานะ `cancelled` และใน DB อัปเดตเป็น `cancelled` | ผ่าน |
| ผู้ใช้อื่นยกเลิกคำสั่งซื้อ | B ขอให้ยกเลิก order ของ A ที่ `pending` | ปฏิเสธและสถานะไม่เปลี่ยน | โยน `OrderError` (`FORBIDDEN`) และสถานะใน DB ยังเป็น `pending` | ผ่าน |
| สถานะ `confirmed` หรือ `cancelled` | เจ้าของ A ขอให้ยกเลิก order สถานะ `confirmed` และ `cancelled` | ไม่อนุญาตให้ยกเลิกซ้ำ | โยน `OrderError` (`INVALID_STATE`) ทั้งสองกรณี | ผ่าน |
| บันทึกรายการสินค้าไม่สำเร็จ | trigger `BEFORE INSERT ON order_items` ให้ error | rollback และไม่มีคำสั่งซื้อใหม่ค้าง | transaction rollback ทั้งหมด ไม่พบแถวค้างใน `orders` และ `order_items` | ผ่าน |

## ข้อจำกัด
ผลตรวจครอบคลุม service และฐานข้อมูลด้วยข้อมูลจำลอง ยังไม่ยืนยัน API หรือการเข้าสู่ระบบจริง
