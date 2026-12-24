                        import { expect, test } from '@playwright/test';

const orderApiPattern = '**/api/week8/orders';

test('sends POST with only productId and quantity and renders 201 summary', async ({ page }) => {
  let method = '';
  let pathname = '';
  let body: Record<string, unknown> | null = null;

  await page.route(orderApiPattern, async (route) => {
    const req = route.request();
    method = req.method();
    pathname = new URL(req.url()).pathname;
    body = req.postDataJSON() as Record<string, unknown>;

    await route.fulfill({
      status: 201,
      contentType: 'application/json',
      body: JSON.stringify({
        orderId: 'mock-w9-001',
        productId: 'notebook',
        productName: 'สมุด',
        quantity: 2,
        unitPriceBaht: 12900,
        totalBaht: 25800,
        status: 'mock-created'
      })
    });
  });

  await page.goto('/week8');
  await page.getByLabel('สินค้า').selectOption('notebook');
  await page.getByLabel('จำนวน').fill('2');
  await page.getByRole('button', { name: 'ส่งคำสั่งซื้อ' }).click();

  expect(method).toBe('POST');
  expect(pathname).toBe('/api/week8/orders');
  expect(body).toEqual({ productId: 'notebook', quantity: 2 });
  expect(Object.keys(body ?? {})).toHaveLength(2);

  await expect(page.getByRole('status')).toContainText(
    'สมุด 2 ชิ้น (ราคาต่อหน่วย 12900 บาท) รวม 25800 บาท'
  );
});

test('handles HTTP 422 response from mock and keeps form values', async ({ page }) => {
  await page.route(orderApiPattern, (route) =>
    route.fulfill({
      status: 422,
      contentType: 'application/json',
      body: JSON.stringify({ error: 'กรุณาระบุจำนวนตั้งแต่ 1 ถึง 99' })
    })
  );

  await page.goto('/week8');
  await page.getByLabel('สินค้า').selectOption('pen');
  await page.getByLabel('จำนวน').fill('3');
  await page.getByRole('button', { name: 'ส่งคำสั่งซื้อ' }).click();

  await expect(page.getByRole('alert')).toHaveText('กรุณาระบุจำนวนตั้งแต่ 1 ถึง 99');
  await expect(page.getByRole('button', { name: 'ลองใหม่อีกครั้ง' })).toBeVisible();
  await expect(page.getByLabel('สินค้า')).toHaveValue('pen');
  await expect(page.getByLabel('จำนวน')).toHaveValue('3');
});

test('handles HTTP 500 response and keeps form values', async ({ page }) => {
  await page.route(orderApiPattern, (route) =>
    route.fulfill({
      status: 500,
      contentType: 'application/json',
      body: JSON.stringify({ error: 'Internal Server Error' })
    })
  );

  await page.goto('/week8');
  await page.getByLabel('สินค้า').selectOption('notebook');
  await page.getByLabel('จำนวน').fill('2');
  await page.getByRole('button', { name: 'ส่งคำสั่งซื้อ' }).click();

  await expect(page.getByRole('alert')).toHaveText('Internal Server Error');
  await expect(page.getByRole('button', { name: 'ลองใหม่อีกครั้ง' })).toBeVisible();
  await expect(page.getByLabel('สินค้า')).toHaveValue('notebook');
  await expect(page.getByLabel('จำนวน')).toHaveValue('2');
});

test('handles network failure via route.abort separately from HTTP error', async ({ page }) => {
  await page.route(orderApiPattern, (route) => route.abort());

  await page.goto('/week8');
  await page.getByLabel('สินค้า').selectOption('notebook');
  await page.getByLabel('จำนวน').fill('2');
  await page.getByRole('button', { name: 'ส่งคำสั่งซื้อ' }).click();

  await expect(page.getByRole('alert')).toHaveText(
    'ไม่สามารถเชื่อมต่อ endpoint จำลองได้ กรุณาลองอีกครั้ง'
  );
  await expect(page.getByRole('button', { name: 'ลองใหม่อีกครั้ง' })).toBeVisible();
  await expect(page.getByLabel('สินค้า')).toHaveValue('notebook');
  await expect(page.getByLabel('จำนวน')).toHaveValue('2');
});
