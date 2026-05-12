import { getInvestments } from '@/app/actions/investments'
import { calculateCompoundInterest } from '@/lib/investment-calculations'
import { formatINR } from '@/lib/currency'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { TrendingUp, Plus } from 'lucide-react'
import { InvestmentForm } from '@/components/investment-form'
import { InvestmentCard } from '@/components/investment-card'
import { InvestmentCalculator } from '@/components/investment-calculator'

export default async function InvestmentsPage() {
  const investments = await getInvestments()
  
  const totalPrincipal = investments.reduce((sum, inv) => sum + inv.principal_amount, 0)
  const totalMaturity = investments.reduce((sum, inv) => {
    const result = calculateCompoundInterest(inv.principal_amount, inv.interest_rate, inv.tenure_months)
    return sum + result.maturityAmount
  }, 0)
  const totalInterest = totalMaturity - totalPrincipal

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center">
            <TrendingUp className="w-6 h-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Investment Tracker</h1>
            <p className="text-muted-foreground">Track your investments and calculate returns</p>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-border">
          <CardHeader className="pb-2">
            <CardDescription>Total Invested</CardDescription>
            <CardTitle className="text-2xl text-foreground">{formatINR(totalPrincipal)}</CardTitle>
          </CardHeader>
        </Card>
        <Card className="border-border">
          <CardHeader className="pb-2">
            <CardDescription>Expected Returns</CardDescription>
            <CardTitle className="text-2xl text-primary">{formatINR(totalInterest)}</CardTitle>
          </CardHeader>
        </Card>
        <Card className="border-border">
          <CardHeader className="pb-2">
            <CardDescription>Maturity Value</CardDescription>
            <CardTitle className="text-2xl text-foreground">{formatINR(totalMaturity)}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Add Investment Form */}
        <Card className="border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-foreground">
              <Plus className="w-5 h-5" />
              Add New Investment
            </CardTitle>
            <CardDescription>Track a new investment and monitor its growth</CardDescription>
          </CardHeader>
          <CardContent>
            <InvestmentForm />
          </CardContent>
        </Card>

        {/* Investment Calculator */}
        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-foreground">Investment Calculator</CardTitle>
            <CardDescription>Calculate potential returns on your investment</CardDescription>
          </CardHeader>
          <CardContent>
            <InvestmentCalculator />
          </CardContent>
        </Card>
      </div>

      {/* Investment List */}
      <div>
        <h2 className="text-xl font-semibold text-foreground mb-4">Your Investments</h2>
        {investments.length === 0 ? (
          <Card className="border-border">
            <CardContent className="py-12 text-center">
              <TrendingUp className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No investments added yet. Start tracking your investments above!</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {investments.map((investment) => (
              <InvestmentCard key={investment.id} investment={investment} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
