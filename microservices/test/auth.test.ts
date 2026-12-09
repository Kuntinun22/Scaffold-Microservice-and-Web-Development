
import { expect, test } from 'bun:test';
import { authDemoRoutes } from '../src/auth';

function request(path: string, cookie?: string) {
  const headers: Record<string, string> = {};
  if (cookie) {
    headers.cookie = cookie;
  }

  return authDemoRoutes.handle(
    new Request('http://localhost' + path, { headers })
  );
}

// ไม่มี Cookie ต้องได้ 401
test('rejects a request without a session', async () => {
  const response = await request('/api/v1/week7/demo/products');

  expect(response.status).toBe(401);
  expect(await response.json()).toEqual({
    error: { code: 'UNAUTHENTICATED' }
  });
});

// Session ที่ไม่รู้จักต้องได้ 401
test('rejects an unknown session', async () => {
  const response = await request(
    '/api/v1/week7/demo/products',
    'demo_session=unknown'
  );

  expect(response.status).toBe(401);
  expect(await response.json()).toEqual({
    error: { code: 'UNAUTHENTICATED' }
  });
});

// Buyer ดูสมุดและปากกาได้ แต่ดู Admin Audit ไม่ได้
test('allows buyer resources but denies admin audit', async () => {
  const cookie = 'demo_session=week7-test-buyer';

  const resources = await request(
    '/api/v1/week7/demo/products',
    cookie
  );

  const audit = await request(
    '/api/v1/week7/demo/admin/audit',
    cookie
  );

  expect(resources.status).toBe(200);
  expect(await resources.json()).toEqual({
    data: [
      {
        id: 'res-201',
        code: 'NOTE-BOOK-01',
        name: 'notebook'
      },
      {
        id: 'res-202',
        code: 'PEN-BLUE-02',
        name: 'pen'
      }
    ]
  });

  expect(audit.status).toBe(403);
  expect(await audit.json()).toEqual({
    error: { code: 'FORBIDDEN' }
  });
});

// Admin ดูรายการสินค้าและ Admin Audit ได้
test('allows admin resources and admin audit', async () => {
  const cookie = 'demo_session=week7-test-admin';

  const resources = await request(
    '/api/v1/week7/demo/products',
    cookie
  );

  const audit = await request(
    '/api/v1/week7/demo/admin/audit',
    cookie
  );

  expect(resources.status).toBe(200);
  expect(await resources.json()).toEqual({
    data: [
      {
        id: 'res-201',
        code: 'NOTE-BOOK-01',
        name: 'notebook'
      },
      {
        id: 'res-202',
        code: 'PEN-BLUE-02',
        name: 'pen'
      }
    ]
  });

  expect(audit.status).toBe(200);
  expect(await audit.json()).toEqual({
    data: { allowed: true }
  });
});
