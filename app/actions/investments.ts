'use server'

import { sql, isDatabaseConnected } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'
import { revalidatePath } from 'next/cache'

export interface Investment {
  id: number
  user_id: number
  name: string
  investment_type: string
  principal_amount: number
  interest_rate: number
  tenure_months: number
  start_date: string
  created_at: string
}

export async function addInvestment(formData: FormData) {
  const user = await getCurrentUser()
  if (!user) {
    return { error: 'Not authenticated' }
  }
  
  const name = formData.get('name') as string
  const investmentType = formData.get('investment_type') as string
  const principalAmount = parseFloat(formData.get('principal_amount') as string)
  const interestRate = parseFloat(formData.get('interest_rate') as string)
  const tenureMonths = parseInt(formData.get('tenure_months') as string)
  const startDate = formData.get('start_date') as string
  
  if (!name || !investmentType || !principalAmount || !interestRate || !tenureMonths || !startDate) {
    return { error: 'All fields are required' }
  }
  
  await sql`
    INSERT INTO investments (user_id, name, investment_type, principal_amount, interest_rate, tenure_months, start_date)
    VALUES (${user.id}, ${name}, ${investmentType}, ${principalAmount}, ${interestRate}, ${tenureMonths}, ${startDate})
  `
  
  revalidatePath('/investments')
  return { success: true }
}

export async function getInvestments(): Promise<Investment[]> {
  if (!isDatabaseConnected()) return []
  
  try {
    const user = await getCurrentUser()
    if (!user) return []
    
    const result = await sql`
      SELECT id, user_id, name, investment_type, principal_amount, interest_rate, tenure_months, start_date, created_at
      FROM investments
      WHERE user_id = ${user.id}
      ORDER BY created_at DESC
    `
    
    return result as Investment[]
  } catch (error) {
    console.error('Error fetching investments:', error)
    return []
  }
}

export async function deleteInvestment(investmentId: number) {
  const user = await getCurrentUser()
  if (!user) {
    return { error: 'Not authenticated' }
  }
  
  await sql`
    DELETE FROM investments
    WHERE id = ${investmentId} AND user_id = ${user.id}
  `
  
  revalidatePath('/investments')
  return { success: true }
}
