'use client'

import { useState, useTransition } from 'react'
import { addExpense } from '@/app/actions/expenses'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Loader2 } from 'lucide-react'

const expenseCategories = [
  { value: 'Food & Dining', emoji: 'F' },
  { value: 'Transportation', emoji: 'T' },
  { value: 'Shopping', emoji: 'S' },
  { value: 'Entertainment', emoji: 'E' },
  { value: 'Bills & Utilities', emoji: 'B' },
  { value: 'Healthcare', emoji: 'H' },
  { value: 'Education', emoji: 'Ed' },
  { value: 'Groceries', emoji: 'G' },
  { value: 'Rent', emoji: 'R' },
  { value: 'Personal Care', emoji: 'P' },
  { value: 'Travel', emoji: 'Tr' },
  { value: 'Investment', emoji: 'I' },
  { value: 'Other', emoji: 'O' },
]

export function ExpenseForm() {
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [category, setCategory] = useState('')

  const handleSubmit = (formData: FormData) => {
    setError(null)
    formData.set('category', category)
    
    startTransition(async () => {
      const result = await addExpense(formData)
      if (result?.error) {
        setError(result.error)
      } else {
        // Reset form
        setCategory('')
        const form = document.getElementById('expense-form') as HTMLFormElement
        form?.reset()
      }
    })
  }

  return (
    <form id="expense-form" action={handleSubmit} className="space-y-4">
      {error && (
        <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-destructive text-sm">
          {error}
        </div>
      )}
      
      <div className="space-y-2">
        <Label htmlFor="category">Category</Label>
        <Select value={category} onValueChange={setCategory} required disabled={isPending}>
          <SelectTrigger>
            <SelectValue placeholder="Select category" />
          </SelectTrigger>
          <SelectContent>
            {expenseCategories.map((cat) => (
              <SelectItem key={cat.value} value={cat.value}>
                <span className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-primary/10 text-primary text-xs flex items-center justify-center font-semibold">
                    {cat.emoji}
                  </span>
                  {cat.value}
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-4 grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="amount">Amount (₹)</Label>
          <Input
            id="amount"
            name="amount"
            type="number"
            placeholder="500"
            min="1"
            step="0.01"
            required
            disabled={isPending}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="expense_date">Date</Label>
          <Input
            id="expense_date"
            name="expense_date"
            type="date"
            defaultValue={new Date().toISOString().split('T')[0]}
            required
            disabled={isPending}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description (Optional)</Label>
        <Textarea
          id="description"
          name="description"
          placeholder="Add a note..."
          rows={2}
          disabled={isPending}
        />
      </div>

      <Button type="submit" className="w-full" disabled={isPending}>
        {isPending ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Adding...
          </>
        ) : (
          'Add Expense'
        )}
      </Button>
    </form>
  )
}
