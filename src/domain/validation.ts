import { formatRupees } from "./money";
import { calculateOrderTotalPaise } from "./pricing";
import type { Order } from "./types";

export function isValidIndianMobile(mobile: string): boolean {
  return /^\d{10}$/.test(mobile.trim());
}

export function isValidDimensionFt(value: number): boolean {
  return Number.isFinite(value) && value > 0 && value <= 100;
}

export function buildWhatsAppUrl(
  whatsappNumber: string,
  order: Order,
  shopName: string,
): string {
  const cleanNumber = whatsappNumber.replace(/\D/g, "");
  const firstItem = order.items[0];
  const totalText = formatRupees(calculateOrderTotalPaise(order));

  const lines = [
    `Hello ${shopName}, I sent an order request.`,
    `Request: ${order.id}`,
    `Name: ${order.customer.name}`,
    `Mobile: ${order.customer.mobile}`,
  ];

  if (firstItem) {
    lines.push(
      `Product: ${firstItem.materialName} (${firstItem.widthFt} x ${firstItem.heightFt} ft)`,
    );
    if (firstItem.wording.trim()) {
      lines.push(`Wording: ${firstItem.wording.trim()}`);
    }
    if (firstItem.attachmentName) {
      lines.push(`File name: ${firstItem.attachmentName}`);
    }
  }

  lines.push(`Needed by: ${order.neededBy}`);
  lines.push(`Estimate (before GST): ${totalText}`);

  const message = encodeURIComponent(lines.join("\n"));
  return `https://wa.me/${cleanNumber}?text=${message}`;
}
