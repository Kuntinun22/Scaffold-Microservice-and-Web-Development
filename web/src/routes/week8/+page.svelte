<script lang="ts">
  import {
    isValidOrderQuantity,
    MAX_ORDER_QUANTITY,
    MIN_ORDER_QUANTITY,
    mockCatalog
  } from '../../lib/week8/mockCatalog';

  type OrderSuccess = {
    orderId: string;
    productId: string;
    productName: string;
    quantity: number;
    unitPriceBaht: number;
    totalBaht: number;
    status: string;
  };

  type FormState = 'idle' | 'submitting' | 'success' | 'error';

  let productId = $state('notebook');
  let quantityInput = $state('1');
  let formState = $state<FormState>('idle');
  let errorMessage = $state('');
  let orderResult = $state<OrderSuccess | null>(null);

  async function submitOrder() {
    errorMessage = '';
    orderResult = null;

    if (!productId) {
      formState = 'error';
      errorMessage = 'กรุณาเลือกสินค้า';
      return;
    }

    const rawQuantity = String(quantityInput ?? '').trim();
    const parsedQuantity = Number(rawQuantity);
    if (rawQuantity === '' || !isValidOrderQuantity(parsedQuantity)) {
      formState = 'error';
      errorMessage = `กรุณาระบุจำนวนตั้งแต่ ${MIN_ORDER_QUANTITY} ถึง ${MAX_ORDER_QUANTITY}`;
      return;
    }

    formState = 'submitting';

    try {
      const response = await fetch('/api/week8/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId,
          quantity: parsedQuantity
        })
      });

      const data = (await response.json().catch(() => null)) as
        | OrderSuccess
        | { error?: string }
        | null;

      if (!response.ok || !data || !('totalBaht' in data)) {
        formState = 'error';
        errorMessage =
          (data && 'error' in data && data.error) ||
          `ส่งคำสั่งซื้อไม่สำเร็จ (HTTP ${response.status})`;
        return;
      }

      orderResult = data;
      formState = 'success';
    } catch {
      formState = 'error';
      errorMessage = 'ไม่สามารถเชื่อมต่อ endpoint จำลองได้ กรุณาลองอีกครั้ง';
    }
  }

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    await submitOrder();
  }
</script>

<svelte:head>
  <title>Week 8 — แบบฟอร์มสั่งซื้อสินค้าจำลอง</title>
</svelte:head>

<main>
  <h1>แบบฟอร์มสั่งซื้อสินค้าจำลอง</h1>
  <p>ใช้ข้อมูลสินค้าและ endpoint จำลองใน Web เท่านั้น ไม่ได้เรียก Microservice หรือบันทึกลงฐานข้อมูล</p>

  <form novalidate onsubmit={handleSubmit}>
    <div>
      <label for="productId">สินค้า</label>
      <select
        id="productId"
        bind:value={productId}
        disabled={formState === 'submitting'}
      >
        <option value="">-- กรุณาเลือกสินค้า --</option>
        {#each mockCatalog as item (item.id)}
          <option value={item.id}>{item.name}</option>
        {/each}
      </select>
    </div>

    <div>
      <label for="quantity">จำนวน</label>
      <input
        id="quantity"
        type="number"
        min={MIN_ORDER_QUANTITY}
        max={MAX_ORDER_QUANTITY}
        step="1"
        bind:value={quantityInput}
        disabled={formState === 'submitting'}
        aria-invalid={formState === 'error' ? 'true' : undefined}
        aria-describedby={formState === 'error' ? 'order-error' : undefined}
      />
    </div>

    <button type="submit" disabled={formState === 'submitting'}>
      {formState === 'submitting' ? 'กำลังส่งคำสั่งซื้อ...' : 'ส่งคำสั่งซื้อ'}
    </button>
  </form>

  {#if formState === 'submitting'}
    <p role="status" aria-live="polite">กำลังส่งคำสั่งซื้อ...</p>
  {:else if formState === 'success' && orderResult}
    <section role="status" aria-live="polite">
      <p>ส่งคำสั่งซื้อจำลองสำเร็จ</p>
      <p>
        {orderResult.productName} {orderResult.quantity} ชิ้น (ราคาต่อหน่วย {orderResult.unitPriceBaht} บาท) รวม {orderResult.totalBaht} บาท
      </p>
      <p>รหัสอ้างอิงจำลอง: {orderResult.orderId}</p>
    </section>
  {:else if formState === 'error'}
    <div>
      <p id="order-error" role="alert">{errorMessage}</p>
      <button type="button" onclick={submitOrder}>ลองใหม่อีกครั้ง</button>
    </div>
  {/if}
</main>
