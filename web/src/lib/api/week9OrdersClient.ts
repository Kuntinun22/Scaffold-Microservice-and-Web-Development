export type Week9OrderRequest = {
  productId: string;
  quantity: number;
};

export type Week9OrderSuccess = {
  orderId: string;
  productId: string;
  productName: string;
  quantity: number;
  unitPriceBaht: number;
  totalBaht: number;
  status: string;
};

export type Week9OrderResult =
  | {
      kind: 'success';
      status: number;
      order: Week9OrderSuccess;
    }
  | {
      kind: 'http-error';
      status: number;
      message: string;
    }
  | {
      kind: 'network-error';
      message: string;
    };

function isOrderSuccess(value: unknown): value is Week9OrderSuccess {
  if (typeof value !== 'object' || value === null) return false;
  const row = value as Record<string, unknown>;
  return (
    typeof row.orderId === 'string' &&
    typeof row.productId === 'string' &&
    typeof row.productName === 'string' &&
    typeof row.quantity === 'number' &&
    typeof row.unitPriceBaht === 'number' &&
    typeof row.totalBaht === 'number' &&
    typeof row.status === 'string'
  );
}

function extractErrorMessage(value: unknown): string | null {
  if (typeof value !== 'object' || value === null) return null;
  const row = value as Record<string, unknown>;
  return typeof row.error === 'string' && row.error.trim().length > 0
    ? row.error
    : null;
}

/**
 * Submit an order to the Week 8 Web mock endpoint.
 * Sends only productId and quantity, and separates success, HTTP error, and network error.
 */
export async function createWeek9Order(
  input: Week9OrderRequest,
  fetchFn: typeof fetch = fetch
): Promise<Week9OrderResult> {
  let response: Response;
  try {
    response = await fetchFn('/api/week8/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        productId: input.productId,
        quantity: input.quantity
      })
    });
  } catch {
    return {
      kind: 'network-error',
      message: 'ไม่สามารถเชื่อมต่อ endpoint จำลองได้ กรุณาลองอีกครั้ง'
    };
  }

  const payload = (await response.json().catch(() => null)) as unknown;

  if (!response.ok) {
    return {
      kind: 'http-error',
      status: response.status,
      message:
        extractErrorMessage(payload) ??
        `ส่งคำสั่งซื้อไม่สำเร็จ (HTTP ${response.status})`
    };
  }

  if (!isOrderSuccess(payload)) {
    return {
      kind: 'http-error',
      status: response.status,
      message: 'ข้อมูลตอบกลับจาก endpoint จำลองไม่ถูกต้อง'
    };
  }

  return {
    kind: 'success',
    status: response.status,
    order: payload
  };
}
