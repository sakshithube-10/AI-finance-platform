// Calculate compound interest
export function calculateCompoundInterest(
  principal: number,
  rate: number,
  time: number,
  compoundingFrequency: number = 12
): { maturityAmount: number; totalInterest: number; monthlyBreakdown: { month: number; balance: number; interest: number }[] } {
  const r = rate / 100
  const n = compoundingFrequency
  const t = time / 12 // Convert months to years
  
  const maturityAmount = principal * Math.pow(1 + r / n, n * t)
  const totalInterest = maturityAmount - principal
  
  // Monthly breakdown
  const monthlyBreakdown: { month: number; balance: number; interest: number }[] = []
  let currentBalance = principal
  
  for (let month = 1; month <= time; month++) {
    const monthlyRate = r / n
    const interest = currentBalance * monthlyRate
    currentBalance += interest
    monthlyBreakdown.push({
      month,
      balance: Math.round(currentBalance * 100) / 100,
      interest: Math.round(interest * 100) / 100
    })
  }
  
  return {
    maturityAmount: Math.round(maturityAmount * 100) / 100,
    totalInterest: Math.round(totalInterest * 100) / 100,
    monthlyBreakdown
  }
}

// Calculate simple interest
export function calculateSimpleInterest(
  principal: number,
  rate: number,
  time: number
): { maturityAmount: number; totalInterest: number } {
  const r = rate / 100
  const t = time / 12 // Convert months to years
  
  const totalInterest = principal * r * t
  const maturityAmount = principal + totalInterest
  
  return {
    maturityAmount: Math.round(maturityAmount * 100) / 100,
    totalInterest: Math.round(totalInterest * 100) / 100
  }
}
