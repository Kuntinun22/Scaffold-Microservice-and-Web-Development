# Week 7 Authentication Demo Contract

Status: PROPOSED — local teaching fixture only

## Endpoint: GET /api/v1/week7/demo/resources

| Cookie / session | ผู้ใช้ / role | Status ที่คาด | Response body ที่คาด | ข้อมูลที่ห้ามคืน |
| --- | --- | --- | --- | --- |
| ไม่มี cookie | ไม่มี | 401 | `{"error":{"code":"UNAUTHENTICATED"}}` | รายการสินค้า |
| unknown | ไม่มี | 401 | `{"error":{"code":"UNAUTHENTICATED"}}` | รายการสินค้า |
| week7-test-buyer | buyer-01 / buyer | 200 | `{"data":[{"id":"res-201","code":"NOTE-BOOK-01","name":"notebook"},{"id":"res-202","code":"PEN-BLUE-02","name":"pen"}]}` | ข้อมูล admin audit |
| week7-test-admin | admin-01 / admin | 200 | `{"data":[{"id":"res-201","code":"NOTE-BOOK-01","name":"notebook"},{"id":"res-202","code":"PEN-BLUE-02","name":"pen"}]}` | ข้อมูล admin audit จาก endpoint นี้ |

## Endpoint: GET /api/v1/week7/demo/admin/audit

| Cookie / session | ผู้ใช้ / role | Status ที่คาด | Response body ที่คาด | ข้อมูลที่ห้ามคืน |
| --- | --- | --- | --- | --- |
| ไม่มี cookie | ไม่มี | 401 | `{"error":{"code":"UNAUTHENTICATED"}}` | ข้อมูล admin audit |
| unknown | ไม่มี | 401 | `{"error":{"code":"UNAUTHENTICATED"}}` | ข้อมูล admin audit |
| week7-test-buyer | buyer-01 / buyer | 403 | `{"error":{"code":"FORBIDDEN"}}` | ข้อมูล admin audit |
| week7-test-admin | admin-01 / admin | 200 | `{"data":{"allowed":true}}` | ข้อมูลอื่นนอกขอบเขต |

## ข้อจำกัด

เป็นข้อเสนอ Demo สำหรับการเรียนเท่านั้น ยังไม่ได้ทดสอบจริง ไม่ใช่ระบบ Login จริง และไม่มีการส่ง Contract นี้ให้ Web ใช้