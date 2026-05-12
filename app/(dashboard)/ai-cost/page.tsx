'use client'

import React from "react"

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Sparkles, Send, Loader2, RefreshCw, PartyPopper, Cake, Home, Briefcase, Plane, Heart, IndianRupee, TrendingDown, Lightbulb } from 'lucide-react'
import { formatINR } from '@/lib/currency'
import type { CostEstimate } from '@/lib/cost-estimator'

const suggestedQueries = [
  { text: 'Cost of a traditional Indian wedding in Delhi for 300 guests', icon: Heart },
  { text: 'Budget for a 1st birthday party for 50 guests', icon: Cake },
  { text: 'Diwali celebration expenses for 20 family members', icon: PartyPopper },
  { text: 'House warming ceremony budget in Bangalore for 100 guests', icon: Home },
  { text: 'Corporate annual day event for 200 people in Mumbai', icon: Briefcase },
  { text: 'Goa trip for 4 people for 5 days', icon: Plane },
]

interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  estimate?: CostEstimate
}

export default function AICostPage() {
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return
    await sendMessage(input)
    setInput('')
  }

  const sendMessage = async (text: string) => {
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
    }
    
    setMessages(prev => [...prev, userMessage])
    setIsLoading(true)

    try {
      const res = await fetch('/api/ai-cost', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text }),
      })
      
      const data = await res.json()
      
      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.response,
        estimate: data.estimate,
      }
      
      setMessages(prev => [...prev, assistantMessage])
    } catch {
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'Sorry, there was an error generating the estimate. Please try again.',
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleSuggestionClick = (query: string) => {
    if (isLoading) return
    sendMessage(query)
  }

  const handleReset = () => {
    setMessages([])
    setInput('')
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center">
            <Sparkles className="w-6 h-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Smart Cost Estimator</h1>
            <p className="text-muted-foreground">Get instant cost estimates for any occasion in India</p>
          </div>
        </div>
      </div>

      {/* Chat Area */}
      <Card className="border-border min-h-[600px] flex flex-col">
        <CardHeader className="border-b border-border">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-foreground">Cost Estimation</CardTitle>
              <CardDescription>Ask about any event or occasion costs</CardDescription>
            </div>
            {messages.length > 0 && (
              <Button variant="outline" size="sm" onClick={handleReset}>
                <RefreshCw className="w-4 h-4 mr-2" />
                New Estimate
              </Button>
            )}
          </div>
        </CardHeader>
        
        <CardContent className="flex-1 flex flex-col p-0">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {messages.length === 0 ? (
              <div className="space-y-6">
                <div className="text-center py-8">
                  <Sparkles className="w-12 h-12 mx-auto text-primary mb-4" />
                  <h3 className="text-lg font-semibold text-foreground mb-2">
                    What occasion are you planning?
                  </h3>
                  <p className="text-muted-foreground max-w-md mx-auto">
                    Get detailed cost breakdowns for weddings, birthdays, festivals, travel, corporate events, and more!
                  </p>
                </div>
                
                {/* Suggestions */}
                <div className="grid gap-3 md:grid-cols-2">
                  {suggestedQueries.map((query, index) => {
                    const Icon = query.icon
                    return (
                      <button
                        key={index}
                        onClick={() => handleSuggestionClick(query.text)}
                        className="flex items-center gap-3 p-4 rounded-xl border border-border bg-card hover:border-primary/50 hover:bg-secondary/50 transition-all text-left group"
                      >
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                          <Icon className="w-5 h-5 text-primary" />
                        </div>
                        <span className="text-sm font-medium text-foreground">{query.text}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            ) : (
              messages.map((message) => (
                <div key={message.id} className="space-y-4">
                  {message.role === 'user' ? (
                    <div className="flex gap-4 justify-end">
                      <div className="max-w-[80%] rounded-2xl px-4 py-3 bg-primary text-primary-foreground">
                        <p className="text-sm">{message.content}</p>
                      </div>
                      <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center flex-shrink-0">
                        <span className="text-sm font-semibold text-accent-foreground">U</span>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {/* Assistant header */}
                      <div className="flex gap-4">
                        <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                          <Sparkles className="w-4 h-4 text-primary-foreground" />
                        </div>
                        <div className="flex-1">
                          {message.estimate && (
                            <div className="space-y-4">
                              {/* Estimate Header */}
                              <div className="bg-secondary/50 rounded-xl p-4">
                                <h3 className="text-lg font-semibold text-foreground mb-2">
                                  {message.estimate.occasion} Cost Estimate
                                </h3>
                                <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                                  <span>Location: <strong className="text-foreground">{message.estimate.location}</strong></span>
                                  <span>Guests: <strong className="text-foreground">{message.estimate.guestCount}</strong></span>
                                </div>
                              </div>

                              {/* Cost Breakdown Table */}
                              <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                  <thead>
                                    <tr className="border-b border-border">
                                      <th className="text-left py-3 px-2 text-muted-foreground font-medium">Category</th>
                                      <th className="text-right py-3 px-2 text-muted-foreground font-medium">Budget</th>
                                      <th className="text-right py-3 px-2 text-muted-foreground font-medium">Mid-Range</th>
                                      <th className="text-right py-3 px-2 text-muted-foreground font-medium">Premium</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {message.estimate.breakdown.map((item, idx) => (
                                      <tr key={idx} className="border-b border-border/50">
                                        <td className="py-3 px-2 text-foreground">{item.category}</td>
                                        <td className="py-3 px-2 text-right text-foreground">{formatINR(item.budget)}</td>
                                        <td className="py-3 px-2 text-right text-foreground">{formatINR(item.midRange)}</td>
                                        <td className="py-3 px-2 text-right text-foreground">{formatINR(item.premium)}</td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>

                              {/* Total Cards */}
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <Card className="bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-800">
                                  <CardContent className="p-4">
                                    <div className="flex items-center gap-2 mb-1">
                                      <TrendingDown className="w-4 h-4 text-green-600" />
                                      <span className="text-sm text-green-700 dark:text-green-400">Budget-Friendly</span>
                                    </div>
                                    <p className="text-xl font-bold text-green-800 dark:text-green-300">
                                      {formatINR(message.estimate.totals.budget)}
                                    </p>
                                  </CardContent>
                                </Card>
                                <Card className="bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800">
                                  <CardContent className="p-4">
                                    <div className="flex items-center gap-2 mb-1">
                                      <IndianRupee className="w-4 h-4 text-blue-600" />
                                      <span className="text-sm text-blue-700 dark:text-blue-400">Mid-Range</span>
                                    </div>
                                    <p className="text-xl font-bold text-blue-800 dark:text-blue-300">
                                      {formatINR(message.estimate.totals.midRange)}
                                    </p>
                                  </CardContent>
                                </Card>
                                <Card className="bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800">
                                  <CardContent className="p-4">
                                    <div className="flex items-center gap-2 mb-1">
                                      <Sparkles className="w-4 h-4 text-amber-600" />
                                      <span className="text-sm text-amber-700 dark:text-amber-400">Premium</span>
                                    </div>
                                    <p className="text-xl font-bold text-amber-800 dark:text-amber-300">
                                      {formatINR(message.estimate.totals.premium)}
                                    </p>
                                  </CardContent>
                                </Card>
                              </div>

                              {/* Money Saving Tips */}
                              <Card className="border-primary/20 bg-primary/5">
                                <CardContent className="p-4">
                                  <div className="flex items-center gap-2 mb-3">
                                    <Lightbulb className="w-5 h-5 text-primary" />
                                    <h4 className="font-semibold text-foreground">Money-Saving Tips</h4>
                                  </div>
                                  <ul className="space-y-2">
                                    {message.estimate.tips.map((tip, idx) => (
                                      <li key={idx} className="flex gap-2 text-sm text-muted-foreground">
                                        <span className="text-primary">•</span>
                                        {tip}
                                      </li>
                                    ))}
                                  </ul>
                                </CardContent>
                              </Card>

                              <p className="text-xs text-muted-foreground italic">
                                Note: These are estimated costs and may vary based on specific requirements, vendors, and current market conditions.
                              </p>
                            </div>
                          )}
                          
                          {!message.estimate && (
                            <div className="bg-secondary rounded-2xl px-4 py-3">
                              <p className="text-sm text-secondary-foreground whitespace-pre-wrap">{message.content}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
            
            {isLoading && (
              <div className="flex gap-4 justify-start">
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                  <Sparkles className="w-4 h-4 text-primary-foreground" />
                </div>
                <div className="bg-secondary rounded-2xl px-4 py-3">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span className="text-sm">Calculating costs...</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <div className="p-4 border-t border-border">
            <form onSubmit={handleSubmit} className="flex gap-3">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about any event or occasion costs... (e.g., 'Wedding in Mumbai for 500 guests')"
                disabled={isLoading}
                className="flex-1"
              />
              <Button type="submit" disabled={!input.trim() || isLoading}>
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </Button>
            </form>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
