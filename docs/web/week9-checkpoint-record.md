# Week 9 Checkpoint Record

- **ชื่อผู้เรียน / Week**: ภูมิ / Week 9 (Web — แยก API client ออกจาก UI)
- **branch**: `week9-web` | **browser / OS**: Chromium (Playwright) / Windows (Bun `1.4.5`)
- **คำสั่งที่รัน**: `bun run test:e2e -- e2e/week9-api-client.spec.ts` และ `bun run check` (`eslint .`, `svelte-kit sync && svelte-check`, `vite build`, `playwright test`) จาก `web/` | **output จริง**: `eslint` ผ่าน, `svelte-check` 0 errors 0 warnings, `week9-api-client.spec.ts` ผ่าน **4 / 4**, และ `bun run check` ผ่านทั้งหมด **32 / 32 tests (14.3s)**

## ผลการตรวจแต่ละกรณี

| กรณีตรวจ | ผลที่คาด | ผลจริง | สถานะ |
| --- | --- | --- | --- |
| สั่งซื้อสำเร็จ (`201`) | ส่ง `POST /api/week8/orders` เฉพาะ `{ productId, quantity }`, ได้ `201`, แสดงสรุปคำสั่งซื้อ | ส่ง `POST` ไป `/api/week8/orders` ด้วย `{"productId":"notebook","quantity":2}` (2 fields) และหน้าแสดง `สมุด 2 ชิ้น (ราคาต่อหน่วย 12900 บาท) รวม 25800 บาท` | ผ่าน |
| Mock ตอบ HTTP `422` | แสดงข้อความผิดพลาดใน `role="alert"`, ปุ่ม `ลองใหม่อีกครั้ง`, คงค่าฟอร์ม | แสดง `กรุณาระบุจำนวนตั้งแต่ 1 ถึง 99` ใน `role="alert"`, มีปุ่ม `ลองใหม่อีกครั้ง`, และค่า `pen` / `3` ยังอยู่ | ผ่าน |
| Mock ตอบ HTTP `500` | แสดง HTTP error ใน `role="alert"`, ปุ่ม `ลองใหม่อีกครั้ง`, คงค่าฟอร์ม | แสดง `Internal Server Error` ใน `role="alert"`, มีปุ่ม `ลองใหม่อีกครั้ง`, และค่า `notebook` / `2` ยังอยู่ | ผ่าน |
| Network error (`route.abort`) | แยกเป็น network error, แจ้งเชื่อมต่อไม่ได้, ปุ่ม `ลองใหม่อีกครั้ง`, คงค่าฟอร์ม | แสดง `ไม่สามารถเชื่อมต่อ endpoint จำลองได้ กรุณาลองอีกครั้ง`, มีปุ่ม `ลองใหม่อีกครั้ง`, และค่า `notebook` / `2` ยังอยู่ | ผ่าน |
| ค้นหา dependency (`bun:sqlite\|drizzle-orm\|microservices/`) | ไม่พบใน `week9OrdersClient.ts` และ `week8/+page.svelte` | รัน `Select-String` บน Windows PowerShell (แทน `rg` ที่ไม่ได้ติดตั้งในเครื่อง) ไม่พบข้อความตรงกับรูปแบบทั้ง 2 ไฟล์ | ผ่าน |
| Pending state (ระหว่างรอ response) | ปุ่มเปลี่ยนเป็น `กำลังส่งคำสั่งซื้อ...`, `disabled`, แสดงสถานะ pending จน response กลับ | ปุ่ม `disabled` และ `role="status"` แสดง `กำลังส่งคำสั่งซื้อ...` ระหว่างหน่วง response; หลังปล่อย response แสดงผลสำเร็จและเปิดปุ่ม `สั่งซื้อ` กลับ | ผ่าน |

## รายละเอียดเพิ่มเติม
- **หลักฐานหรือ trace path ถ้ามี**: `web/e2e/week9-api-client.spec.ts` (ผลรันผ่านทั้งหมด 4/4 และ `bun run check` 32/32) | **ข้อจำกัด**: ทดสอบด้วย Web mock และ response จำลอง (`page.route`) ยังไม่ได้ตรวจ Microservice จริง, auth/session จริง หรือการบันทึกลงฐานข้อมูล
- **Mock target**: `POST /api/week8/orders` (`web/src/routes/api/week8/orders/+server.ts`) | **real target และ owner/acceptance ที่ยังขาด**: Order Service (`http://localhost:3102`, ยังไม่มี business order endpoint และยังไม่มี accepted contract สำหรับสร้างคำสั่งซื้อจาก Web)
- **เหตุผลที่ยังไม่ switch**: ยังไม่ถึงขั้นตอนเชื่อมข้าม Service (แผน Week 10) และ contract ระหว่าง Web กับ Order Service จริงยังไม่ accepted รวมถึง Order Service ใน Week 9 มีเพียง `/health` เท่านั้น
- **User flow โครงงาน (ระบบจองห้อง — Flow จองห้อง เช่น ห้อง 301)**:
  - **Page**: หน้าแบบฟอร์มจองห้อง (เช่น `web/src/routes/bookings/+page.svelte` ตามแผนโครงงาน)
  - **Component ที่ใช้ซ้ำ**: ใช้ component แสดงรายการทรัพยากร/ห้อง (เช่น `ResourceList.svelte` สำหรับเลือกห้องจาก `resources`) ส่วนฟอร์มจองยังไม่แยก component ย่อย
  - **State owner**: Page เป็นเจ้าของ state ทั้งหมด (`roomId` เช่น `ห้อง 301`, ช่วงเวลา/จำนวนชั่วโมง, `formState` แบบ `idle` / `submitting` / `success` / `error`, และ `errorMessage`)
  - **Client function**: `createRoomBooking({ roomId, ... })` (แยกไว้ใน `web/src/lib/api/` เพื่อส่ง `POST` และแยกผล `success`, `http-error`, `network-error` ออกจาก UI)
  - **Mock / Contract**: ใช้ข้อมูลห้องจำลองจาก Web mock (`resources`) และ endpoint จำลองฝั่ง Web ไปก่อน; contract จริงกับ Service จองห้องของฝั่ง Microservices ยังไม่ accepted
  - **ความพร้อมและสิ่งที่ยังต้องตรวจ**: แยกหน้าที่ระหว่าง Page กับ API client ตาม ownership map เรียบร้อยแล้ว แต่ยังไม่ได้สร้าง UI จองห้องจริงและยังไม่ได้ทดสอบเชื่อมต่อกับ Microservice จริงหรือระบบยืนยันตัวตนจริง (รอตรวจในสัปดาห์ถัดไป)
