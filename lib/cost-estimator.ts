// Smart cost estimation engine for Indian occasions

export interface CostBreakdown {
  category: string
  budget: number
  midRange: number
  premium: number
}

export interface CostEstimate {
  occasion: string
  location: string
  guestCount: number
  breakdown: CostBreakdown[]
  totals: {
    budget: number
    midRange: number
    premium: number
  }
  tips: string[]
}

// Base costs per person/item in INR for different occasions
const occasionData: Record<string, {
  categories: { name: string; budgetPP: number; midPP: number; premiumPP: number; isPerPerson: boolean }[]
  tips: string[]
}> = {
  wedding: {
    categories: [
      { name: 'Venue & Decoration', budgetPP: 800, midPP: 2000, premiumPP: 5000, isPerPerson: true },
      { name: 'Catering & Food', budgetPP: 1200, midPP: 2500, premiumPP: 5000, isPerPerson: true },
      { name: 'Photography & Video', budgetPP: 150, midPP: 400, premiumPP: 1000, isPerPerson: true },
      { name: 'Music & Entertainment', budgetPP: 100, midPP: 300, premiumPP: 800, isPerPerson: true },
      { name: 'Bridal Wear & Makeup', budgetPP: 0, midPP: 0, premiumPP: 0, isPerPerson: false },
      { name: 'Invitations & Stationery', budgetPP: 50, midPP: 150, premiumPP: 400, isPerPerson: true },
    ],
    tips: [
      'Book venues during off-season (April-July) for 20-30% discounts',
      'Consider weekday weddings for better rates',
      'Opt for local flowers instead of imported ones',
      'Hire a wedding planner to negotiate better vendor deals',
      'Choose buffet style over plated service to reduce costs',
    ]
  },
  birthday: {
    categories: [
      { name: 'Venue Rental', budgetPP: 200, midPP: 500, premiumPP: 1500, isPerPerson: true },
      { name: 'Catering & Cake', budgetPP: 400, midPP: 800, premiumPP: 1500, isPerPerson: true },
      { name: 'Decorations & Theme', budgetPP: 100, midPP: 300, premiumPP: 800, isPerPerson: true },
      { name: 'Entertainment & Games', budgetPP: 50, midPP: 200, premiumPP: 500, isPerPerson: true },
      { name: 'Return Gifts', budgetPP: 100, midPP: 300, premiumPP: 700, isPerPerson: true },
      { name: 'Photography', budgetPP: 30, midPP: 100, premiumPP: 300, isPerPerson: true },
    ],
    tips: [
      'Host at home to save on venue costs',
      'Order cake from local bakeries instead of premium brands',
      'DIY decorations using Pinterest ideas',
      'Book entertainers directly instead of through agencies',
      'Buy return gifts in bulk from wholesale markets',
    ]
  },
  housewarming: {
    categories: [
      { name: 'Pooja & Religious Ceremony', budgetPP: 100, midPP: 200, premiumPP: 500, isPerPerson: true },
      { name: 'Catering & Snacks', budgetPP: 300, midPP: 600, premiumPP: 1200, isPerPerson: true },
      { name: 'Decorations & Flowers', budgetPP: 50, midPP: 150, premiumPP: 400, isPerPerson: true },
      { name: 'Return Gifts', budgetPP: 100, midPP: 250, premiumPP: 500, isPerPerson: true },
      { name: 'Music & Setup', budgetPP: 30, midPP: 100, premiumPP: 300, isPerPerson: true },
    ],
    tips: [
      'Keep the guest list intimate for meaningful celebrations',
      'Order sweets from local shops instead of premium brands',
      'Use marigold and local flowers for traditional decor',
      'Prepare some dishes at home to reduce catering costs',
      'Gift useful household items as return gifts',
    ]
  },
  corporate: {
    categories: [
      { name: 'Venue & Setup', budgetPP: 500, midPP: 1500, premiumPP: 4000, isPerPerson: true },
      { name: 'Catering & Beverages', budgetPP: 800, midPP: 1500, premiumPP: 3000, isPerPerson: true },
      { name: 'Audio Visual & Tech', budgetPP: 150, midPP: 400, premiumPP: 1000, isPerPerson: true },
      { name: 'Entertainment & Anchoring', budgetPP: 100, midPP: 300, premiumPP: 800, isPerPerson: true },
      { name: 'Awards & Gifts', budgetPP: 200, midPP: 500, premiumPP: 1500, isPerPerson: true },
      { name: 'Branding & Decor', budgetPP: 100, midPP: 300, premiumPP: 800, isPerPerson: true },
    ],
    tips: [
      'Book corporate rates at hotels for better pricing',
      'Use in-house AV equipment when available',
      'Opt for cocktail style instead of sit-down dinner',
      'Partner with sponsors to offset costs',
      'Plan during weekdays for venue discounts',
    ]
  },
  diwali: {
    categories: [
      { name: 'Sweets & Snacks', budgetPP: 200, midPP: 400, premiumPP: 800, isPerPerson: true },
      { name: 'Decorations & Diyas', budgetPP: 50, midPP: 150, premiumPP: 400, isPerPerson: true },
      { name: 'Fireworks', budgetPP: 100, midPP: 300, premiumPP: 800, isPerPerson: true },
      { name: 'Gifts for Family', budgetPP: 150, midPP: 400, premiumPP: 1000, isPerPerson: true },
      { name: 'New Clothes', budgetPP: 200, midPP: 500, premiumPP: 1500, isPerPerson: true },
      { name: 'Pooja Items', budgetPP: 50, midPP: 100, premiumPP: 300, isPerPerson: true },
    ],
    tips: [
      'Make sweets at home for authentic taste and savings',
      'Buy decorations from local markets like Sarojini or Lajpat',
      'Opt for eco-friendly fireworks or skip them entirely',
      'Shop for clothes during pre-Diwali sales',
      'DIY rangoli and decorations with family',
    ]
  },
  travel: {
    categories: [
      { name: 'Transportation', budgetPP: 500, midPP: 1500, premiumPP: 4000, isPerPerson: true },
      { name: 'Accommodation', budgetPP: 1000, midPP: 3000, premiumPP: 8000, isPerPerson: true },
      { name: 'Food & Dining', budgetPP: 600, midPP: 1200, premiumPP: 2500, isPerPerson: true },
      { name: 'Activities & Sightseeing', budgetPP: 300, midPP: 800, premiumPP: 2000, isPerPerson: true },
      { name: 'Shopping & Souvenirs', budgetPP: 200, midPP: 500, premiumPP: 1500, isPerPerson: true },
      { name: 'Miscellaneous', budgetPP: 200, midPP: 400, premiumPP: 1000, isPerPerson: true },
    ],
    tips: [
      'Book flights 2-3 months in advance for best rates',
      'Travel during off-season for 30-40% savings',
      'Use hostel or Airbnb for budget accommodation',
      'Eat at local restaurants instead of tourist spots',
      'Book combo tickets for attractions',
    ]
  },
  general: {
    categories: [
      { name: 'Venue & Setup', budgetPP: 300, midPP: 700, premiumPP: 1500, isPerPerson: true },
      { name: 'Food & Catering', budgetPP: 400, midPP: 800, premiumPP: 1500, isPerPerson: true },
      { name: 'Decorations', budgetPP: 100, midPP: 250, premiumPP: 600, isPerPerson: true },
      { name: 'Entertainment', budgetPP: 50, midPP: 150, premiumPP: 400, isPerPerson: true },
      { name: 'Gifts & Favors', budgetPP: 100, midPP: 250, premiumPP: 500, isPerPerson: true },
      { name: 'Miscellaneous', budgetPP: 50, midPP: 150, premiumPP: 300, isPerPerson: true },
    ],
    tips: [
      'Plan ahead to get better vendor rates',
      'Compare quotes from multiple vendors',
      'Consider off-peak timings for venue discounts',
      'DIY some decorations to save costs',
      'Buy supplies in bulk for better prices',
    ]
  },
}

// Location multipliers (metro cities are more expensive)
const locationMultipliers: Record<string, number> = {
  'mumbai': 1.3,
  'delhi': 1.2,
  'bangalore': 1.15,
  'bengaluru': 1.15,
  'chennai': 1.1,
  'kolkata': 1.05,
  'hyderabad': 1.1,
  'pune': 1.1,
  'ahmedabad': 1.0,
  'jaipur': 0.95,
  'goa': 1.25,
  'kerala': 1.1,
  'default': 1.0,
}

export function detectOccasion(query: string): string {
  const q = query.toLowerCase()
  
  // Check for specific occasions - order matters, more specific first
  if (q.includes('wedding') || q.includes('shaadi') || q.includes('marriage') || q.includes('vivah')) return 'wedding'
  if (q.includes('diwali') || q.includes('deepavali') || q.includes('deepawali')) return 'diwali'
  if (q.includes('housewarming') || q.includes('griha pravesh') || q.includes('house warming') || q.includes('gruhapravesam')) return 'housewarming'
  if (q.includes('corporate') || q.includes('office party') || q.includes('annual day') || q.includes('team outing') || q.includes('conference') || q.includes('seminar')) return 'corporate'
  if (q.includes('travel') || q.includes('trip') || q.includes('vacation') || q.includes('tour') || q.includes('holiday')) return 'travel'
  if (q.includes('birthday') || q.includes('bday') || q.includes('birth day')) return 'birthday'
  if (q.includes('holi')) return 'diwali' // Use similar category for festivals
  if (q.includes('party') || q.includes('celebration') || q.includes('function') || q.includes('event')) return 'birthday' // General events default to birthday-style estimation
  
  return 'general' // Return general if no match found
}

export function detectLocation(query: string): string {
  const q = query.toLowerCase()
  for (const city of Object.keys(locationMultipliers)) {
    if (q.includes(city)) return city
  }
  return 'default'
}

export function detectGuestCount(query: string): number {
  const match = query.match(/(\d+)\s*(people|guests|persons|pax|members)/i)
  if (match) return parseInt(match[1])
  
  // Check for travel-specific patterns
  const travelMatch = query.match(/for\s*(\d+)\s*(people|persons|pax)?/i)
  if (travelMatch) return parseInt(travelMatch[1])
  
  // Default guest counts based on occasion
  const q = query.toLowerCase()
  if (q.includes('wedding')) return 300
  if (q.includes('corporate')) return 100
  if (q.includes('birthday')) return 30
  return 50
}

export function detectDays(query: string): number {
  const match = query.match(/(\d+)\s*(days?|nights?)/i)
  if (match) return parseInt(match[1])
  return 1
}

export function estimateCost(query: string): CostEstimate {
  const occasion = detectOccasion(query)
  const location = detectLocation(query)
  const guestCount = detectGuestCount(query)
  const days = detectDays(query)
  
  const multiplier = locationMultipliers[location] || 1.0
  const data = occasionData[occasion] || occasionData.general
  
  const breakdown: CostBreakdown[] = data.categories.map(cat => {
    const count = cat.isPerPerson ? guestCount : 1
    const dayMultiplier = occasion === 'travel' ? days : 1
    
    // Fixed costs for certain categories
    let budget = cat.budgetPP * count * dayMultiplier * multiplier
    let midRange = cat.midPP * count * dayMultiplier * multiplier
    let premium = cat.premiumPP * count * dayMultiplier * multiplier
    
    // Special handling for bridal wear (fixed cost)
    if (cat.name === 'Bridal Wear & Makeup') {
      budget = 50000
      midRange = 150000
      premium = 500000
    }
    
    return {
      category: cat.name,
      budget: Math.round(budget),
      midRange: Math.round(midRange),
      premium: Math.round(premium),
    }
  })
  
  const totals = breakdown.reduce((acc, item) => ({
    budget: acc.budget + item.budget,
    midRange: acc.midRange + item.midRange,
    premium: acc.premium + item.premium,
  }), { budget: 0, midRange: 0, premium: 0 })
  
  const occasionName = occasion === 'general' ? 'Event/Occasion' : occasion.charAt(0).toUpperCase() + occasion.slice(1)
  
  return {
    occasion: occasionName,
    location: location === 'default' ? 'General India' : location.charAt(0).toUpperCase() + location.slice(1),
    guestCount,
    breakdown,
    totals,
    tips: data.tips,
  }
}

export function formatEstimateResponse(estimate: CostEstimate, query: string): string {
  const days = detectDays(query)
  const isTravel = estimate.occasion.toLowerCase() === 'travel'
  
  let response = `## ${estimate.occasion} Cost Estimate\n\n`
  response += `**Location:** ${estimate.location}\n`
  response += isTravel 
    ? `**Travelers:** ${estimate.guestCount} people | **Duration:** ${days} days\n\n`
    : `**Guest Count:** ${estimate.guestCount} people\n\n`
  
  response += `### Detailed Breakdown\n\n`
  response += `| Category | Budget | Mid-Range | Premium |\n`
  response += `|----------|--------|-----------|--------|\n`
  
  for (const item of estimate.breakdown) {
    response += `| ${item.category} | ₹${item.budget.toLocaleString('en-IN')} | ₹${item.midRange.toLocaleString('en-IN')} | ₹${item.premium.toLocaleString('en-IN')} |\n`
  }
  
  response += `\n### Total Estimated Cost\n\n`
  response += `- **Budget-Friendly:** ₹${estimate.totals.budget.toLocaleString('en-IN')}\n`
  response += `- **Mid-Range:** ₹${estimate.totals.midRange.toLocaleString('en-IN')}\n`
  response += `- **Premium:** ₹${estimate.totals.premium.toLocaleString('en-IN')}\n\n`
  
  response += `### Money-Saving Tips\n\n`
  for (const tip of estimate.tips) {
    response += `- ${tip}\n`
  }
  
  response += `\n*Note: These are estimated costs and may vary based on specific requirements, vendors, and current market conditions.*`
  
  return response
}
