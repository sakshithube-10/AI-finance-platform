'use server'

import { sql, isDatabaseConnected } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'
import { revalidatePath } from 'next/cache'

export interface Expense {
  id: number
  user_id: number
  category: string
  amount: number
  description: string
  expense_date: string
  created_at: string
}

export async function addExpense(formData: FormData) {
  const user = await getCurrentUser()
  if (!user) {
    return { error: 'Not authenticated' }
  }
  
  const category = formData.get('category') as string
  const amount = parseFloat(formData.get('amount') as string)
  const description = formData.get('description') as string
  const expenseDate = formData.get('expense_date') as string
  
  if (!category || !amount || !expenseDate) {
    return { error: 'Missing required fields' }
  }
  
  await sql`
    INSERT INTO expenses (user_id, category, amount, description, expense_date)
    VALUES (${user.id}, ${category}, ${amount}, ${description || ''}, ${expenseDate})
  `
  
  revalidatePath('/expenses')
  return { success: true }
}

export async function getExpenses(month?: number, year?: number): Promise<Expense[]> {
  if (!isDatabaseConnected()) return []
  
  try {
    const user = await getCurrentUser()
    if (!user) return []
    
    const currentDate = new Date()
    const targetMonth = month ?? currentDate.getMonth() + 1
    const targetYear = year ?? currentDate.getFullYear()
    
    const result = await sql`
      SELECT id, user_id, category, amount, description, expense_date, created_at
      FROM expenses
      WHERE user_id = ${user.id}
        AND EXTRACT(MONTH FROM expense_date) = ${targetMonth}
        AND EXTRACT(YEAR FROM expense_date) = ${targetYear}
      ORDER BY expense_date DESC
    `
    
    return result as Expense[]
  } catch (error) {
    console.error('Error fetching expenses:', error)
    return []
  }
}

export async function deleteExpense(expenseId: number) {
  const user = await getCurrentUser()
  if (!user) {
    return { error: 'Not authenticated' }
  }
  
  await sql`
    DELETE FROM expenses
    WHERE id = ${expenseId} AND user_id = ${user.id}
  `
  
  revalidatePath('/expenses')
  return { success: true }
}

export async function getExpenseSummary(month?: number, year?: number) {
  if (!isDatabaseConnected()) return { total: 0, byCategory: [] }
  
  try {
    const user = await getCurrentUser()
    if (!user) return { total: 0, byCategory: [] }
    
    const currentDate = new Date()
    const targetMonth = month ?? currentDate.getMonth() + 1
    const targetYear = year ?? currentDate.getFullYear()
    
    const result = await sql`
      SELECT category, SUM(amount) as total
      FROM expenses
      WHERE user_id = ${user.id}
        AND EXTRACT(MONTH FROM expense_date) = ${targetMonth}
        AND EXTRACT(YEAR FROM expense_date) = ${targetYear}
      GROUP BY category
      ORDER BY total DESC
    `
    
    const total = result.reduce((sum, item) => sum + parseFloat(item.total as string), 0)
    
    return {
      total,
      byCategory: result as { category: string; total: number }[]
    }
  } catch (error) {
    console.error('Error fetching expense summary:', error)
    return { total: 0, byCategory: [] }
  }
}
