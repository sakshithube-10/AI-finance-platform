import { getCurrentUser } from '@/lib/auth'
import { getExpenseSummary, getExpenses } from '@/app/actions/expenses'
import { getInvestments } from '@/app/actions/investments'
import { calculateCompoundInterest } from '@/lib/investment-calculations'
import { formatINR } from '@/lib/currency'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { TrendingUp, Wallet, Sparkles, ArrowRight, IndianRupee, PiggyBank, Receipt } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default async function DashboardPage() {
  let user = null
  let expenseSummary = { total: 0, byCategory: [] as { category: string; total: number }[] }
  let investments: Awaited<ReturnType<typeof getInvestments>> = []
  let recentExpenses: Awaited<ReturnType<typeof getExpenses>> = []
  
  try {
    user = await getCurrentUser()
    const results = await Promise.all([
      getExpenseSummary(),
      getInvestments(),
      getExpenses()
    ])
    expenseSummary = results[0]
    investments = results[1]
    recentExpenses = results[2]
  } catch {
    // Database not connected - show default state
  }

  // Calculate total investment value with interest
  const totalInvestmentValue = investments.reduce((total, inv) => {
    const result = calculateCompoundInterest(
      inv.principal_amount,
      inv.interest_rate,
      inv.tenure_months
    )
    return total + result.maturityAmount
  }, 0)

  const totalPrincipal = investments.reduce((total, inv) => total + inv.principal_amount, 0)
  const totalExpectedInterest = totalInvestmentValue - totalPrincipal

  const quickStats = [
    {
      title: 'Total Investments',
      value: formatINR(totalPrincipal),
      description: `Expected returns: ${formatINR(totalExpectedInterest)}`,
      icon: PiggyBank,
      color: 'text-primary',
      bgColor: 'bg-primary/10',
    },
    {
      title: 'Monthly Expenses',
      value: formatINR(expenseSummary.total),
      description: `${expenseSummary.byCategory.length} categories tracked`,
      icon: Receipt,
      color: 'text-accent',
      bgColor: 'bg-accent/10',
    },
    {
      title: 'Active Investments',
      value: investments.length.toString(),
      description: 'Across various instruments',
      icon: TrendingUp,
      color: 'text-chart-3',
      bgColor: 'bg-chart-3/10',
    },
  ]

  const quickActions = [
    {
      title: 'AI Cost Estimator',
      description: 'Get instant cost estimates for any occasion',
      icon: Sparkles,
      href: '/ai-cost',
      color: 'bg-primary',
    },
    {
      title: 'Track Investment',
      description: 'Add and monitor your investments',
      icon: TrendingUp,
      href: '/investments',
      color: 'bg-chart-3',
    },
    {
      title: 'Add Expense',
      description: 'Record your daily expenses',
      icon: Wallet,
      href: '/expenses',
      color: 'bg-accent',
    },
  ]

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold text-foreground">
          Welcome back, {user?.name}!
        </h1>
        <p className="text-muted-foreground">
          Here&apos;s an overview of your financial health
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        {quickStats.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.title} className="border-border hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                  <Icon className={`w-4 h-4 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">{stat.value}</div>
                <p className="text-xs text-muted-foreground mt-1">{stat.description}</p>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-xl font-semibold text-foreground mb-4">Quick Actions</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {quickActions.map((action) => {
            const Icon = action.icon
            return (
              <Link key={action.title} href={action.href}>
                <Card className="border-border hover:shadow-lg hover:border-primary/50 transition-all cursor-pointer group h-full">
                  <CardHeader>
                    <div className={`w-12 h-12 rounded-xl ${action.color} flex items-center justify-center mb-3`}>
                      <Icon className="w-6 h-6 text-primary-foreground" />
                    </div>
                    <CardTitle className="text-lg text-foreground group-hover:text-primary transition-colors">
                      {action.title}
                    </CardTitle>
                    <CardDescription>{action.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button variant="ghost" className="p-0 h-auto text-primary group-hover:gap-2 transition-all">
                      Get Started <ArrowRight className="w-4 h-4 ml-1" />
                    </Button>
                  </CardContent>
                </Card>
              </Link>
            )
          })}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Expenses */}
        <Card className="border-border">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-foreground">Recent Expenses</CardTitle>
              <CardDescription>Your latest spending activity</CardDescription>
            </div>
            <Link href="/expenses">
              <Button variant="outline" size="sm">View All</Button>
            </Link>
          </CardHeader>
          <CardContent>
            {recentExpenses.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">
                No expenses recorded this month
              </p>
            ) : (
              <div className="space-y-4">
                {recentExpenses.slice(0, 5).map((expense) => (
                  <div key={expense.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center">
                        <IndianRupee className="w-5 h-5 text-accent" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{expense.category}</p>
                        <p className="text-sm text-muted-foreground">{expense.description || 'No description'}</p>
                      </div>
                    </div>
                    <span className="font-semibold text-foreground">{formatINR(expense.amount)}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Investment Summary */}
        <Card className="border-border">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-foreground">Your Investments</CardTitle>
              <CardDescription>Portfolio overview</CardDescription>
            </div>
            <Link href="/investments">
              <Button variant="outline" size="sm">View All</Button>
            </Link>
          </CardHeader>
          <CardContent>
            {investments.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">
                No investments added yet
              </p>
            ) : (
              <div className="space-y-4">
                {investments.slice(0, 5).map((investment) => {
                  const result = calculateCompoundInterest(
                    investment.principal_amount,
                    investment.interest_rate,
                    investment.tenure_months
                  )
                  return (
                    <div key={investment.id} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                          <TrendingUp className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{investment.name}</p>
                          <p className="text-sm text-muted-foreground">{investment.investment_type} @ {investment.interest_rate}%</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-foreground">{formatINR(result.maturityAmount)}</p>
                        <p className="text-xs text-primary">+{formatINR(result.totalInterest)}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
