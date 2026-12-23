# Week 8 Checkpoint Record

- ชื่อผู้เรียน: ภูมิ
- Branch: `week8-web`
- สภาพแวดล้อม: Windows, Bun `1.4.5`, Chromium (Playwright)
- วันที่ตรวจ: 2026-12-24

## คำสั่งและผลที่รันจริง
- คำสั่ง: `bun run test:e2e -- e2e/week8-order-flow.spec.ts` และ `bun run check` (`bun run lint && bun run typecheck && bun run test`) จาก `web/`
- Output จริง:
  - `eslint .`: ผ่าน (0 errors)
  - `svelte-check`: `svelte-check found 0 errors and 0 warnings`
  - `vite build`: สำเร็จ (SSR + client)
  - `playwright test`: **28 passed (13.5s)** โดยใน `e2e/week8-order-flow.spec.ts` ผ่าน **5 / 5** กรณี

## ผลการทดสอบ
| กรณี | ผลที่คาด | ผลที่ตรวจจริง | สถานะ |
| --- | --- | --- | --- |
| จำนวนเป็น `0` ใน browser | แจ้ง `กรุณาระบุจำนวนตั้งแต่ 1 ถึง 99` และไม่ส่ง request | แสดงข้อความเตือนในหน้าเว็บ และจำนวน `POST /api/week8/orders` เป็น `0` | ผ่าน |
| สั่งซื้อสำเร็จ (`notebook`, `2`) | ส่งเฉพาะ `{ productId, quantity }`, ได้ `201`, แสดงยอดรวมจาก response | ส่ง `{ productId: "notebook", quantity: 2 }`, ตอบ `201`, แสดง `สมุด 2 ชิ้น (ราคาต่อหน่วย 12900 บาท) รวม 25800 บาท` | ผ่าน |
| ระหว่างรอ response | ปุ่มส่งถูก `disabled` และแสดงสถานะ `กำลังส่งคำสั่งซื้อ...` | ปุ่มเปลี่ยนเป็น `กำลังส่งคำสั่งซื้อ...` และถูก `disabled`, `role="status"` แสดง `กำลังส่งคำสั่งซื้อ...` แล้วกลับมาเปิดปุ่มเมื่อจบ | ผ่าน |
| Mock ตอบ HTTP `422` | แสดงข้อความ error ใน `role="alert"` และคงค่าฟอร์ม | แสดง `กรุณาระบุจำนวนตั้งแต่ 1 ถึง 99` และค่า `pen` / `3` ยังคงอยู่ | ผ่าน |
| Network error + กดลองใหม่ | แจ้งเชื่อมต่อไม่ได้, คงค่าฟอร์ม, และมีปุ่ม `ลองใหม่อีกครั้ง` | แสดง `ไม่สามารถเชื่อมต่อ endpoint จำลองได้ กรุณาลองอีกครั้ง`, คงค่า `notebook` / `2`, และกด `ลองใหม่อีกครั้ง` แล้วส่งสำเร็จ | ผ่าน |

## ตรวจความเข้าใจรายบุคคล
- กรณีสำเร็จ พร้อมชี้ code/test: ใน `web/src/routes/week8/+page.svelte` ฟังก์ชัน `submitOrder()` ตรวจข้อมูลก่อนส่ง `{ productId, quantity }` ไปยัง `POST /api/week8/orders` (`web/src/routes/api/week8/orders/+server.ts`) ซึ่งคำนวณยอดรวมจาก `mockCatalog.ts` แล้วส่งกลับสถานะ `201` และตรวจซ้ำใน `e2e/week8-order-flow.spec.ts` (`submits valid order and displays mock summary`)
- กรณีผิดพลาด พร้อมชี้ code/test: ใน `submitOrder()` ถ้าจำนวนไม่ผ่านช่วง `1–99` จะหยุดก่อน `fetch` (ไม่ส่ง request) ส่วนถ้าเกิด HTTP error หรือ network error จะตั้ง `formState = 'error'` แสดงข้อความใน `role="alert"` พร้อมปุ่ม `ลองใหม่อีกครั้ง` โดยไม่ล้างค่า `productId` และ `quantityInput`; ตรวจครบใน `e2e/week8-order-flow.spec.ts`
- Feedback และสิ่งที่ต้องตรวจซ้ำ: ผ่านครบทุกกรณีที่ตรวจ; คงต้องทดสอบเชื่อมกับ Microservice API จริงในสัปดาห์ถัดไป

## ข้อจำกัด
- การทดสอบนี้เป็นการทดสอบหน้าเว็บ `/week8` กับ Web mock (`POST /api/week8/orders` และ `mockCatalog.ts`) เท่านั้น ไม่ใช่ Microservice integration และไม่มีการบันทึกลงฐานข้อมูลจริง
- ตอนเทสอัตโนมัติใช้ page.route จำลองช่วงรอโหลด, error 500 และเน็ตหลุด ส่วนตอนกดเทสเองใน Chrome DevTools ก็ลองทั้งเปิด Offline และดัก fetch ให้คืน 500 ดูด้วย