# Ownership map

- **Page และ state**: `web/src/routes/week8/+page.svelte` ดูแลฟอร์ม (`productId`, `quantityInput`), ตรวจข้อมูลเบื้องต้นใน browser (`1–99`), และจัดการ UI state (`idle`, `submitting`, `success`, `error`) รวมถึงปุ่ม `ลองใหม่อีกครั้ง` โดยไม่เรียก `fetch` ตรง ๆ
- **API client**: `web/src/lib/api/week9OrdersClient.ts` *(ไฟล์ที่วางแผนสร้างใน Action 2 — ยังไม่มีในระบบ)* ดูแลการส่ง `POST /api/week8/orders`, ตรวจ response shape, และคืนผลลัพธ์แบบมีโครงสร้างให้ page
- **Web mock**: `POST /api/week8/orders` (`web/src/routes/api/week8/orders/+server.ts`) ตรวจ `productId` และ `quantity` ซ้ำกับ `mockCatalog.ts` แล้วคำนวณยอดรวมและตอบกลับตาม contract เดิม (`201` / `422`)
- **Component**: ยังไม่แยก component ย่อยเพิ่ม เพราะฟอร์มนี้ใช้เฉพาะในหน้า `/week8` หน้าเดียว
- **Request body**: `{ productId: string, quantity: number }` เท่านั้น (ไม่ส่ง `price`, `total`, `ownerId` หรือ `status` จาก browser)
- **Response และข้อผิดพลาด**:
  - **Success (`201`)**: คืน `{ orderId, productId, productName, quantity, unitPriceBaht, totalBaht, status }`
  - **HTTP error (`422` / `500`)**: แปลงข้อความจาก `{ error }` (หรือ status code) แล้วส่งกลับให้ page แสดงใน `role="alert"` โดยคงค่าฟอร์ม
  - **Network error**: จับ exception จาก `fetch` แล้วคืนข้อความเชื่อมต่อไม่ได้ให้ page แสดงใน `role="alert"` พร้อมปุ่ม `ลองใหม่อีกครั้ง`

# Acceptance cases
| กรณี | ข้อมูลเข้า | ส่ง request หรือไม่ | ผลที่คาดบนหน้าจอ |
| --- | --- | --- | --- |
| ข้อมูลถูกต้อง | `productId = "notebook"`, `quantity = 2` | ส่ง request | Mock ตอบ `201` และหน้าเว็บแสดง `สมุด 2 ชิ้น (ราคาต่อหน่วย 12900 บาท) รวม 25800 บาท` |
| จำนวนไม่ถูกต้องใน browser | `productId = "notebook"`, `quantity = 0` (หรือ `100`, `1.5`) | ไม่ส่ง request | แสดง `กรุณาระบุจำนวนตั้งแต่ 1 ถึง 99` ใน `role="alert"` และคงค่าฟอร์ม |
| ไม่ได้เลือกสินค้า | `productId = ""`, `quantity = 2` | ไม่ส่ง request | แสดง `กรุณาเลือกสินค้า` ใน `role="alert"` |
| สถานะระหว่างรอ | `productId = "notebook"`, `quantity = 2` (หน่วง response) | ส่ง request | ปุ่มถูก `disabled` และแสดง `กำลังส่งคำสั่งซื้อ...` จนกว่าจะได้ผล |
| Mock ตอบ HTTP `422` | ข้อมูลไม่ผ่าน mock validation (เช่น `productId = "unknown"`, `quantity = 2`) | ส่ง request | Mock ตอบ `422`, client แยกเป็น HTTP error และหน้าแสดงข้อความแก้ไขใน `role="alert"` |
| Mock ตอบ HTTP `500` | Mock คืน status `500` (มี HTTP response กลับมา) | ส่ง request | Client แยกเป็น HTTP error, หน้าแสดงข้อความผิดพลาดใน `role="alert"`, คงค่าฟอร์ม และมีปุ่ม `ลองใหม่อีกครั้ง` |
| Network error | ตัดการเชื่อมต่อ (`abort` / `Offline`, ไม่มี HTTP response) | ส่ง request | Client แยกเป็น network error, หน้าแสดงข้อความเชื่อมต่อไม่ได้ใน `role="alert"`, คงค่าฟอร์ม และกด `ลองใหม่อีกครั้ง` แล้วส่งสำเร็จ |

# Contract และ changeover
- **ปลายทาง mock**: `/api/week8/orders` | **contract จริง**: ยังไม่ accepted (ยังใช้ Web mock อยู่) | **หลักฐานที่ต้องมี**: ต้องตรวจ URL, รูปแบบ request/response, และ error contract ร่วมกับเจ้าของ Order Service ก่อนเปลี่ยนไปเชื่อม API จริงใน Week 10
