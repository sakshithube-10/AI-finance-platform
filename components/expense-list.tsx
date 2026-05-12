'use client'

import { useTransition } from 'react'
import { Expense, deleteExpense } from '@/app/actions/expenses'
import { formatINR } from '@/lib/currency'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Trash2, Loader2, IndianRupee } from 'lucide-react'

interface ExpenseListProps {
  expenses: Expense[]
}

const categoryColors: Record<string, string> = {
  'Food & Dining': 'bg-orange-100 text-orange-800',
  'Transportation': 'bg-blue-100 text-blue-800',
  'Shopping': 'bg-pink-100 text-pink-800',
  'Entertainment': 'bg-purple-100 text-purple-800',
  'Bills & Utilities': 'bg-yellow-100 text-yellow-800',
  'Healthcare': 'bg-red-100 text-red-800',
  'Education': 'bg-indigo-100 text-indigo-800',
  'Groceries': 'bg-green-100 text-green-800',
  'Rent': 'bg-slate-100 text-slate-800',
  'Personal Care': 'bg-cyan-100 text-cyan-800',
  'Travel': 'bg-teal-100 text-teal-800',
  'Investment': 'bg-emerald-100 text-emerald-800',
  'Other': 'bg-gray-100 text-gray-800',
}

function ExpenseItem({ expense }: { expense: Expense }) {
  const [isPending, startTransition] = useTransition()

  const handleDelete = () => {
    startTransition(async () => {
      await deleteExpense(expense.id)
    })
  }

  const date = new Date(expense.expense_date)

  return (
    <div className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-secondary/50 transition-colors">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
          <IndianRupee className="w-5 h-5 text-primary" />
        </div>
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge className={categoryColors[expense.category] || categoryColors['Other']}>
              {expense.category}
            </Badge>
            <span className="text-xs text-muted-foreground">
              {date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
            </span>
          </div>
          <p className="text-sm text-muted-foreground">
            {expense.description || 'No description'}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-4">
        <span className="font-semibold text-lg text-foreground">
          {formatINR(expense.amount)}
        </span>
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
    </div>
  )
}

export function ExpenseList({ expenses }: ExpenseListProps) {
  if (expenses.length === 0) {
    return (
      <div className="text-center py-12">
        <IndianRupee className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
        <p className="text-muted-foreground">No expenses recorded this month.</p>
        <p className="text-sm text-muted-foreground mt-1">Add your first expense above!</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {expenses.map((expense) => (
        <ExpenseItem key={expense.id} expense={expense} />
      ))}
    </div>
  )
}
