import { getExpenses, getExpenseSummary } from '@/app/actions/expenses'
import { formatINR } from '@/lib/currency'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Wallet, Plus } from 'lucide-react'
import { ExpenseForm } from '@/components/expense-form'
import { ExpenseList } from '@/components/expense-list'
import { ExpenseChart } from '@/components/expense-chart'

export default async function ExpensesPage() {
  const currentDate = new Date()
  const [expenses, summary] = await Promise.all([
    getExpenses(),
    getExpenseSummary()
  ])

  const monthName = currentDate.toLocaleString('en-IN', { month: 'long', year: 'numeric' })

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-accent flex items-center justify-center">
            <Wallet className="w-6 h-6 text-accent-foreground" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Monthly Expense Tracker</h1>
            <p className="text-muted-foreground">Track and analyze your spending for {monthName}</p>
          </div>
        </div>
      </div>

      {/* Summary Card */}
      <Card className="border-border bg-gradient-to-br from-accent/10 to-primary/5">
        <CardHeader>
          <CardDescription>Total Spending This Month</CardDescription>
          <CardTitle className="text-4xl text-foreground">{formatINR(summary.total)}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            {expenses.length} transactions across {summary.byCategory.length} categories
          </p>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Add Expense Form */}
        <Card className="border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-foreground">
              <Plus className="w-5 h-5" />
              Add Expense
            </CardTitle>
            <CardDescription>Record a new expense</CardDescription>
          </CardHeader>
          <CardContent>
            <ExpenseForm />
          </CardContent>
        </Card>

        {/* Category Breakdown */}
        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-foreground">Spending by Category</CardTitle>
            <CardDescription>Visual breakdown of your expenses</CardDescription>
          </CardHeader>
          <CardContent>
            <ExpenseChart data={summary.byCategory} total={summary.total} />
          </CardContent>
        </Card>
      </div>

      {/* Expense List */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-foreground">Recent Transactions</CardTitle>
          <CardDescription>All expenses for {monthName}</CardDescription>
        </CardHeader>
        <CardContent>
          <ExpenseList expenses={expenses} />
        </CardContent>
      </Card>
    </div>
  )
}
