import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import {
  findMockProduct,
  isValidOrderQuantity,
  MAX_ORDER_QUANTITY,
  MIN_ORDER_QUANTITY
} from '../../../../lib/week8/mockCatalog';

export const POST: RequestHandler = async ({ request }) => {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return json(
      { error: 'ข้อมูลคำขอไม่ถูกต้อง (ต้องเป็น JSON)' },
      { status: 400 }
    );
  }

  if (typeof payload !== 'object' || payload === null) {
    return json(
      { error: 'รูปแบบข้อมูลคำขอไม่ถูกต้อง' },
      { status: 400 }
    );
  }

  // Only read productId and quantity; ignore any price or owner sent by the client.
  const body = payload as Record<string, unknown>;
  const productId = typeof body.productId === 'string' ? body.productId.trim() : '';
  const quantity = body.quantity;

  if (!productId) {
    return json({ error: 'กรุณาเลือกสินค้า' }, { status: 422 });
  }

  const product = findMockProduct(productId);
  if (!product) {
    return json({ error: 'ไม่พบสินค้าที่เลือกในรายการจำลอง' }, { status: 422 });
  }

  if (!isValidOrderQuantity(quantity)) {
    return json(
      {
        error: `กรุณาระบุจำนวนตั้งแต่ ${MIN_ORDER_QUANTITY} ถึง ${MAX_ORDER_QUANTITY}`
      },
      { status: 422 }
    );
  }

  return json(
    {
      orderId: `mock-${crypto.randomUUID().slice(0, 8)}`,
      productId: product.id,
      productName: product.name,
      quantity,
      unitPriceBaht: product.unitPriceBaht,
      totalBaht: product.unitPriceBaht * quantity,
      status: 'mock-created'
    },
    { status: 201 }
  );
};
