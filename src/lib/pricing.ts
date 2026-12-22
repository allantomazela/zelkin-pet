interface PriceInput {
  pricePerNight: number
  nights: number
  petsCount: number
  cleaningFee: number
  serviceFeePercent: number
  securityDeposit: number
}

export interface PriceBreakdown {
  baseTotal: number
  petExtraFee: number
  cleaningFee: number
  serviceFee: number
  securityDeposit: number
  stayTotal: number
  amountDueNow: number
}

export function calculatePriceBreakdown({
  pricePerNight,
  nights,
  petsCount,
  cleaningFee,
  serviceFeePercent,
  securityDeposit,
}: PriceInput): PriceBreakdown {
  const baseTotal = pricePerNight * nights
  const petExtraFee = petsCount > 1 ? (petsCount - 1) * 35 * nights : 0
  const serviceFee = Number(((baseTotal + petExtraFee) * (serviceFeePercent / 100)).toFixed(2))
  const stayTotal = Number((baseTotal + petExtraFee + cleaningFee + serviceFee).toFixed(2))

  return {
    baseTotal,
    petExtraFee,
    cleaningFee,
    serviceFee,
    securityDeposit,
    stayTotal,
    amountDueNow: Number((stayTotal + securityDeposit).toFixed(2)),
  }
}
