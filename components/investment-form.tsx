'use client'

import { useState, useTransition } from 'react'
import { addInvestment } from '@/app/actions/investments'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Loader2 } from 'lucide-react'

const investmentTypes = [
  'Fixed Deposit',
  'Recurring Deposit',
  'Mutual Fund',
  'PPF',
  'NPS',
  'Stocks',
  'Bonds',
  'Gold',
  'Real Estate',
  'Other',
]

export function InvestmentForm() {
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [investmentType, setInvestmentType] = useState('')

  const handleSubmit = (formData: FormData) => {
    setError(null)
    formData.set('investment_type', investmentType)
    
    startTransition(async () => {
      const result = await addInvestment(formData)
      if (result?.error) {
        setError(result.error)
      }
    })
  }

  return (
    <form action={handleSubmit} className="space-y-4">
      {error && (
        <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-destructive text-sm">
          {error}
        </div>
      )}
      
      <div className="space-y-2">
        <Label htmlFor="name">Investment Name</Label>
        <Input
          id="name"
          name="name"
          placeholder="e.g., SBI FD - Jan 2024"
          required
          disabled={isPending}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="investment_type">Investment Type</Label>
        <Select value={investmentType} onValueChange={setInvestmentType} required disabled={isPending}>
          <SelectTrigger>
            <SelectValue placeholder="Select type" />
          </SelectTrigger>
          <SelectContent>
            {investmentTypes.map((t) => (
              <SelectItem key={t} value={t}>{t}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-4 grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="principal_amount">Principal Amount (₹)</Label>
          <Input
            id="principal_amount"
            name="principal_amount"
            type="number"
            placeholder="100000"
            min="1"
            required
            disabled={isPending}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="interest_rate">Interest Rate (%)</Label>
          <Input
            id="interest_rate"
            name="interest_rate"
            type="number"
            step="0.01"
            placeholder="7.5"
            min="0"
            max="100"
            required
            disabled={isPending}
          />
        </div>
      </div>

      <div className="grid gap-4 grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="tenure_months">Duration (Months)</Label>
          <Input
            id="tenure_months"
            name="tenure_months"
            type="number"
            placeholder="12"
            min="1"
            required
            disabled={isPending}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="start_date">Start Date</Label>
          <Input
            id="start_date"
            name="start_date"
            type="date"
            required
            disabled={isPending}
          />
        </div>
      </div>

      <Button type="submit" className="w-full" disabled={isPending}>
        {isPending ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Adding...
          </>
        ) : (
          'Add Investment'
        )}
      </Button>
    </form>
  )
}
