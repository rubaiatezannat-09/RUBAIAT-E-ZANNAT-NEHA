// Server-authoritative BDT pricing & delivery rules (placeholders marked in README & siteContent)
export const DELIVERY_CHARGE_BDT = 80;
export const FREE_DELIVERY_THRESHOLD_BDT = 2000;

export function calculateDeliveryChargeBdt(subtotalBdt: number): number {
  if (subtotalBdt <= 0) {
    return 0;
  }
  return subtotalBdt >= FREE_DELIVERY_THRESHOLD_BDT ? 0 : DELIVERY_CHARGE_BDT;
}

export function generateOrderNumber(): string {
  const now = new Date();
  const y = now.getFullYear().toString().slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `CC-${y}${m}${d}-${rand}`;
}
