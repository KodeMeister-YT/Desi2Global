// Small helpers for generating readable demo IDs. Not cryptographically
// secure - this is a hackathon prototype, not a production ID scheme.

let orderCounter = 1;
let shipmentCounter = 1;

export function nextOrderId(): string {
  const id = `DNK-ORD-2026-${String(orderCounter).padStart(3, "0")}`;
  orderCounter += 1;
  return id;
}

export function nextShipmentId(): string {
  const id = `IND-DNK-${String(shipmentCounter).padStart(3, "0")}`;
  shipmentCounter += 1;
  return id;
}

export function randomPbeNumber(): string {
  const digits = Math.floor(100000 + Math.random() * 900000);
  return `DNK2026${digits}`;
}

export function randomId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

export function resetCounters() {
  orderCounter = 1;
  shipmentCounter = 1;
}
