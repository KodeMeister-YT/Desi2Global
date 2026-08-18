// ============================================================================
// pricingService
//
// Transparent, intentionally simple pricing model for the prototype.
// Platform fee is a small flat amount (not a percentage commission) per
// the project brief's "transparent economics" requirement.
// ============================================================================

const PLATFORM_FEE_INR = 50;

export function estimateShipping(weightKg: number, quantity: number): number {
  const totalWeight = weightKg * quantity;
  // Simple flat-rate-plus-weight model for demo purposes only.
  const estimate = 500 + totalWeight * 350;
  return Math.round(estimate / 10) * 10; // round to nearest 10
}

export function calculatePricing(
  unitPrice: number,
  quantity: number,
  weightKg: number
) {
  const productPrice = unitPrice * quantity;
  const shippingEstimate = estimateShipping(weightKg, quantity);
  const platformFee = PLATFORM_FEE_INR;
  const totalAmount = productPrice + shippingEstimate + platformFee;
  const sellerEarnings = productPrice - platformFee;

  return {
    productPrice,
    shippingEstimate,
    platformFee,
    totalAmount,
    sellerEarnings,
  };
}
