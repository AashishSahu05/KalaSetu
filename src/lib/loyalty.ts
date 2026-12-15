import { LoyaltyTier } from "@prisma/client";

export interface LoyaltyBenefits {
  tier: LoyaltyTier;
  label: string;
  platformFeePercent: number;
  feeDiscountNote: string;
  perks: string[];
  nextTierHint: string;
}

export function computeLoyaltyTier(
  lifetimeSpendInr: number,
  completedOrders: number
): LoyaltyTier {
  if (lifetimeSpendInr >= 250000 || completedOrders >= 12) {
    return LoyaltyTier.PLATINUM;
  }
  if (lifetimeSpendInr >= 75000 || completedOrders >= 5) {
    return LoyaltyTier.GOLD;
  }
  if (lifetimeSpendInr >= 15000 || completedOrders >= 2) {
    return LoyaltyTier.SILVER;
  }
  return LoyaltyTier.STANDARD;
}

export function getLoyaltyBenefits(tier: LoyaltyTier): LoyaltyBenefits {
  switch (tier) {
    case LoyaltyTier.PLATINUM:
      return {
        tier,
        label: "Platinum Patron",
        platformFeePercent: 2.0,
        feeDiscountNote: "3.0% fee reduction (2.0% vs 5.0% base)",
        perks: [
          "Lowest 2.0% platform facilitation fee on orders & contracts",
          "Priority access to new seasonal artisan capsule drops",
          "Eligible for consent-based artisan co-creations & zero-fee dispute mediation",
          "Priority packaging & logistics scheduling support",
        ],
        nextTierHint: "Highest patron tier unlocked.",
      };
    case LoyaltyTier.GOLD:
      return {
        tier,
        label: "Gold Guild Member",
        platformFeePercent: 3.0,
        feeDiscountNote: "2.0% fee reduction (3.0% vs 5.0% base)",
        perks: [
          "Reduced 3.0% platform facilitation fee",
          "Early previews for Varanasi, Lucknow, and Bhadohi studio editions",
          "Dedicated replacement & inspection resolution desk",
        ],
        nextTierHint: "Reach ₹2,50,000 spend or 12 orders for Platinum (2.0% fee).",
      };
    case LoyaltyTier.SILVER:
      return {
        tier,
        label: "Silver Collector",
        platformFeePercent: 4.0,
        feeDiscountNote: "1.0% fee reduction (4.0% vs 5.0% base)",
        perks: [
          "Reduced 4.0% platform facilitation fee",
          "Repeat purchase points & downloadable verified sourcing invoices",
          "Protected replacement assistance for transit damage",
        ],
        nextTierHint: "Reach ₹75,000 spend or 5 orders for Gold (3.0% fee).",
      };
    default:
      return {
        tier: LoyaltyTier.STANDARD,
        label: "Standard Member",
        platformFeePercent: 5.0,
        feeDiscountNote: "Base 5.0% facilitation fee (volume discounts start at Silver)",
        perks: [
          "Direct workshop pricing with full artisan attribution",
          "QR Digital Craft Passport & verified sourcing records",
          "Earn points on every completed direct, custom, or bulk order",
        ],
        nextTierHint: "Complete 2 orders or ₹15,000 spend to unlock Silver (4.0% fee).",
      };
  }
}
