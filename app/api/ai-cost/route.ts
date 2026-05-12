import { estimateCost, formatEstimateResponse } from '@/lib/cost-estimator'

export async function POST(req: Request) {
  const { message }: { message: string } = await req.json()

  // Generate cost estimate using our smart estimation engine
  const estimate = estimateCost(message)
  const response = formatEstimateResponse(estimate, message)

  return Response.json({ response, estimate })
}
