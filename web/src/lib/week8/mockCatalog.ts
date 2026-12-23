export type MockProduct = {
  id: string;
  name: string;
  unitPriceBaht: number;
};

export const MIN_ORDER_QUANTITY = 1;
export const MAX_ORDER_QUANTITY = 99;

export const mockCatalog: readonly MockProduct[] = [
  { id: 'notebook', name: 'สมุด', unitPriceBaht: 12900 },
  { id: 'pen', name: 'ปากกา', unitPriceBaht: 2500 }
];

export function findMockProduct(productId: string): MockProduct | undefined {
  return mockCatalog.find((item) => item.id === productId);
}

export function isValidOrderQuantity(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= MIN_ORDER_QUANTITY &&
    value <= MAX_ORDER_QUANTITY
  );
}
