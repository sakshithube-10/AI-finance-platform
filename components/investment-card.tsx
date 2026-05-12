'use client'

import { useTransition } from 'react'
import { Investment, deleteInvestment } from '@/app/actions/investments'
import { calculateCompoundInterest } from '@/lib/investment-calculations'
import { formatINR } from '@/lib/currency'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Trash2, TrendingUp, Calendar, Percent, Loader2 } from 'lucide-react'

interface InvestmentCardProps {
  investment: Investment
}

export function InvestmentCard({ investment }: InvestmentCardProps) {
  const [isPending, startTransition] = useTransition()
  
  const result = calculateCompoundInterest(
    investment.principal_amount,
    investment.interest_rate,
    investment.tenure_months
  )

  const handleDelete = () => {
    startTransition(async () => {
      await deleteInvestment(investment.id)
    })
  }

  const startDate = new Date(investment.start_date)
  const endDate = new Date(startDate)
  endDate.setMonth(endDate.getMonth() + investment.tenure_months)

  return (
    <Card className="border-border hover:shadow-lg transition-shadow">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-lg text-foreground">{investment.name}</CardTitle>
            <Badge variant="secondary" className="mt-1">{investment.investment_type}</Badge>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="text-muted-foreground hover:text-destructive"
            onClick={handleDelete}
            disabled={isPending}
          >
            {isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Trash2 className="w-4 h-4" />
            )}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <TrendingUp className="w-4 h-4" />
            <span>Principal</span>
          </div>
          <span className="text-right font-semibold text-foreground">
            {formatINR(investment.principal_amount)}
          </span>
          
          <div className="flex items-center gap-2 text-muted-foreground">
            <Percent className="w-4 h-4" />
            <span>Rate</span>
          </div>
          <span className="text-right font-semibold text-foreground">
            {investment.interest_rate}% p.a.
          </span>
          
          <div className="flex items-center gap-2 text-muted-foreground">
            <Calendar className="w-4 h-4" />
            <span>Duration</span>
          </div>
          <span className="text-right font-semibold text-foreground">
            {investment.tenure_months} months
          </span>
        </div>

        <div className="border-t border-border pt-4 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Expected Interest</span>
            <span className="font-semibold text-primary">{formatINR(result.totalInterest)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Maturity Value</span>
            <span className="font-bold text-lg text-foreground">{formatINR(result.maturityAmount)}</span>
          </div>
        </div>

        <div className="text-xs text-muted-foreground">
          Maturity: {endDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
        </div>
      </CardContent>
    </Card>
  )
}
