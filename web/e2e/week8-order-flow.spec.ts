import { test, expect } from '@playwright/test';

const orderApiPattern = '**/api/week8/orders';

test('rejects quantity zero before sending', async ({ page }) => {
  let requests = 0;
  page.on('request', (request) => {
    if (
      request.method() === 'POST' &&
      new URL(request.url()).pathname === '/api/week8/orders'
    ) {
      requests += 1;
    }
  });
  await page.goto('/week8');
  await page.getByLabel('จำนวน').fill('0');
  await page.getByRole('button', { name: 'ส่งคำสั่งซื้อ' }).click();
  await expect(page.getByText('กรุณาระบุจำนวนตั้งแต่ 1 ถึง 99')).toBeVisible();
  expect(requests).toBe(0);
});

test('submits valid order and displays mock summary', async ({ page }) => {
  let sentBody: unknown = null;
  page.on('request', (request) => {
    if (
      request.method() === 'POST' &&
      new URL(request.url()).pathname === '/api/week8/orders'
    ) {
      sentBody = request.postDataJSON();
    }
  });

  await page.goto('/week8');
  await page.getByLabel('สินค้า').selectOption('notebook');
  await page.getByLabel('จำนวน').fill('2');

  const responsePromise = page.waitForResponse(
    (res) =>
      res.request().method() === 'POST' &&
      new URL(res.url()).pathname === '/api/week8/orders'
  );
  await page.getByRole('button', { name: 'ส่งคำสั่งซื้อ' }).click();

  const response = await responsePromise;
  expect(response.status()).toBe(201);
  expect(sentBody).toEqual({ productId: 'notebook', quantity: 2 });

  await expect(page.getByRole('status')).toContainText(
    'สมุด 2 ชิ้น (ราคาต่อหน่วย 12900 บาท) รวม 25800 บาท'
  );
});

test('shows pending state and disables submit button while waiting', async ({ page }) => {
  let releaseResponse: (() => void) | undefined;
  const holdPromise = new Promise<void>((resolve) => {
    releaseResponse = resolve;
  });

  await page.route(orderApiPattern, async (route) => {
    await holdPromise;
    await route.continue();
  });

  await page.goto('/week8');
  await page.getByLabel('สินค้า').selectOption('notebook');
  await page.getByLabel('จำนวน').fill('2');
  await page.getByRole('button', { name: 'ส่งคำสั่งซื้อ' }).click();

  const button = page.getByRole('button', { name: 'กำลังส่งคำสั่งซื้อ...' });
  await expect(button).toBeDisabled();
  await expect(page.getByRole('status')).toHaveText('กำลังส่งคำสั่งซื้อ...');

  releaseResponse?.();

  await expect(page.getByRole('status')).toContainText(
    'สมุด 2 ชิ้น (ราคาต่อหน่วย 12900 บาท) รวม 25800 บาท'
  );
  await expect(page.getByRole('button', { name: 'ส่งคำสั่งซื้อ' })).toBeEnabled();
});

test('shows HTTP 422 error and preserves form values', async ({ page }) => {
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
  await expect(page.getByLabel('สินค้า')).toHaveValue('pen');
  await expect(page.getByLabel('จำนวน')).toHaveValue('3');
});

test('shows network error and preserves form values', async ({ page }) => {
  await page.route(orderApiPattern, (route) => route.abort());

  await page.goto('/week8');
  await page.getByLabel('สินค้า').selectOption('notebook');
  await page.getByLabel('จำนวน').fill('2');
  await page.getByRole('button', { name: 'ส่งคำสั่งซื้อ' }).click();

  await expect(page.getByRole('alert')).toHaveText(
    'ไม่สามารถเชื่อมต่อ endpoint จำลองได้ กรุณาลองอีกครั้ง'
  );
  await expect(page.getByLabel('สินค้า')).toHaveValue('notebook');
  await expect(page.getByLabel('จำนวน')).toHaveValue('2');

  await page.unroute(orderApiPattern);
  await page.getByRole('button', { name: 'ลองใหม่อีกครั้ง' }).click();
  await expect(page.getByRole('status')).toContainText(
    'สมุด 2 ชิ้น (ราคาต่อหน่วย 12900 บาท) รวม 25800 บาท'
  );
});
