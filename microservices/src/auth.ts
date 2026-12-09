
import { Elysia } from 'elysia';

type DemoUser = {
  id: string;
  role: 'buyer' | 'admin';
};

// ข้อมูล Session สำหรับทดสอบ
const demoSessions = new Map<string, DemoUser>([
  ['week7-test-buyer', { id: 'buyer-01', role: 'buyer' }],
  ['week7-test-admin', { id: 'admin-01', role: 'admin' }]
]);

export const authDemoRoutes = new Elysia({
  name: 'week7-auth-demo'
})
  // ตรวจสอบ Session จาก Cookie
  .derive(({ cookie: { demo_session } }) => {
    const sessionId = demo_session?.value;

    const currentUser =
      typeof sessionId === 'string'
        ? demoSessions.get(sessionId) ?? null
        : null;

    return { currentUser };
  })

  // Endpoint สำหรับดูรายการสินค้า
  .get('/api/v1/week7/demo/products', ({ currentUser, status }) => {
    if (!currentUser) {
      return status(401, {
        error: { code: 'UNAUTHENTICATED' }
      });
    }

    return {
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
    };
  })

  // Endpoint สำหรับ Admin Audit
  .get('/api/v1/week7/demo/admin/audit', ({ currentUser, status }) => {
    if (!currentUser) {
      return status(401, {
        error: { code: 'UNAUTHENTICATED' }
      });
    }

    if (currentUser.role !== 'admin') {
      return status(403, {
        error: { code: 'FORBIDDEN' }
      });
    }

    return {
      data: {
        allowed: true
      }
    };
  });
