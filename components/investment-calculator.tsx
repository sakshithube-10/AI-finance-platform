'use client'

import { useState, useMemo } from 'react'
import { calculateCompoundInterest, calculateSimpleInterest } from '@/lib/investment-calculations'
import { formatINR } from '@/lib/currency'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend
} from 'recharts'

export function InvestmentCalculator() {
  const [principal, setPrincipal] = useState(100000)
  const [rate, setRate] = useState(7.5)
  const [duration, setDuration] = useState(12)
  const [interestType, setInterestType] = useState<'compound' | 'simple'>('compound')

  const result = useMemo(() => {
    if (interestType === 'compound') {
      return calculateCompoundInterest(principal, rate, duration)
    }
    return calculateSimpleInterest(principal, rate, duration)
  }, [principal, rate, duration, interestType])

  const chartData = useMemo(() => {
    if (interestType === 'simple') {
      const monthlyInterest = (principal * (rate / 100)) / 12
      return Array.from({ length: duration + 1 }, (_, i) => ({
        month: i,
        balance: Math.round(principal + (monthlyInterest * i)),
        interest: Math.round(monthlyInterest * i)
      }))
    }
    
    const compoundResult = calculateCompoundInterest(principal, rate, duration)
    return [
      { month: 0, balance: principal, interest: 0 },
      ...compoundResult.monthlyBreakdown.map(item => ({
        ...item,
        interest: Math.round(item.balance - principal)
      }))
    ]
  }, [principal, rate, duration, interestType])

  return (
    <div className="space-y-6">
      <Tabs value={interestType} onValueChange={(v) => setInterestType(v as 'compound' | 'simple')}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="compound">Compound Interest</TabsTrigger>
          <TabsTrigger value="simple">Simple Interest</TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="space-y-4">
        <div className="space-y-2">
          <div className="flex justify-between">
            <Label>Principal Amount</Label>
            <span className="text-sm font-semibold text-primary">{formatINR(principal)}</span>
          </div>
          <Slider
            value={[principal]}
            onValueChange={([v]) => setPrincipal(v)}
            min={10000}
            max={10000000}
            step={10000}
          />
          <Input
            type="number"
            value={principal}
            onChange={(e) => setPrincipal(Number(e.target.value))}
            className="mt-2"
          />
        </div>

        <div className="space-y-2">
          <div className="flex justify-between">
            <Label>Interest Rate (% per annum)</Label>
            <span className="text-sm font-semibold text-primary">{rate}%</span>
          </div>
          <Slider
            value={[rate]}
            onValueChange={([v]) => setRate(v)}
            min={1}
            max={20}
            step={0.1}
          />
        </div>

        <div className="space-y-2">
          <div className="flex justify-between">
            <Label>Duration (Months)</Label>
            <span className="text-sm font-semibold text-primary">{duration} months</span>
          </div>
          <Select value={duration.toString()} onValueChange={(v) => setDuration(Number(v))}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="6">6 months</SelectItem>
              <SelectItem value="12">1 year</SelectItem>
              <SelectItem value="24">2 years</SelectItem>
              <SelectItem value="36">3 years</SelectItem>
              <SelectItem value="60">5 years</SelectItem>
              <SelectItem value="120">10 years</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Results */}
      <div className="grid grid-cols-3 gap-4 p-4 bg-secondary/50 rounded-xl">
        <div className="text-center">
          <p className="text-xs text-muted-foreground">Principal</p>
          <p className="text-sm font-semibold text-foreground">{formatINR(principal)}</p>
        </div>
        <div className="text-center">
          <p className="text-xs text-muted-foreground">Interest</p>
          <p className="text-sm font-semibold text-primary">{formatINR(result.totalInterest)}</p>
        </div>
        <div className="text-center">
          <p className="text-xs text-muted-foreground">Total</p>
          <p className="text-sm font-bold text-foreground">{formatINR(result.maturityAmount)}</p>
        </div>
      </div>

      {/* Chart */}
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis 
              dataKey="month" 
              stroke="hsl(var(--muted-foreground))"
              tick={{ fill: 'hsl(var(--muted-foreground))' }}
              tickFormatter={(v) => `${v}m`}
            />
            <YAxis 
              stroke="hsl(var(--muted-foreground))"
              tick={{ fill: 'hsl(var(--muted-foreground))' }}
              tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'hsl(var(--card))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '8px',
                color: 'hsl(var(--foreground))'
              }}
              formatter={(value: number) => formatINR(value)}
              labelFormatter={(label) => `Month ${label}`}
            />
            <Legend />
            <Line 
              type="monotone" 
              dataKey="balance" 
              stroke="hsl(var(--primary))" 
              strokeWidth={2}
              dot={false}
              name="Total Balance"
            />
            <Line 
              type="monotone" 
              dataKey="interest" 
              stroke="hsl(var(--accent))" 
              strokeWidth={2}
              dot={false}
              name="Interest Earned"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
