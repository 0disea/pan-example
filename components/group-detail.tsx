"use client"

import { useState } from "react"
import {
  ArrowLeft,
  Plus,
  Receipt,
  ArrowRightLeft,
  Zap,
  Loader2,
  Check,
} from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  groups,
  expenses,
  calculateBalances,
} from "@/lib/mock-data"
import type { usePan } from "@/hooks/use-pan"
import type { Intent } from "@odisea-labs/pan"

type GroupDetailProps = {
  groupId: string
  onBack: () => void
  panHook: ReturnType<typeof usePan>
}

type SettleState = {
  key: string
  status: "sending" | "completed" | "failed"
  intentStatus?: string
  txHash?: string
}

export function GroupDetail({ groupId, onBack, panHook }: GroupDetailProps) {
  const group = groups.find((g) => g.id === groupId)
  const groupExpenses = expenses.filter((e) => e.groupId === groupId)
  const settlements = calculateBalances(groupId)
  const [addExpenseOpen, setAddExpenseOpen] = useState(false)
  const [settleStates, setSettleStates] = useState<Map<string, SettleState>>(new Map())

  if (!group) return null

  const yourBalance = settlements.reduce((acc, s) => {
    if (s.to.id === "1") return acc + s.amount
    if (s.from.id === "1") return acc - s.amount
    return acc
  }, 0)

  const handleSettle = async (fromId: string, toId: string, amount: number, toAddress: string) => {
    const key = `${fromId}-${toId}`
    setSettleStates((prev) => {
      const next = new Map(prev)
      next.set(key, { key, status: "sending", intentStatus: "pending" })
      return next
    })

    const intent = await panHook.transfer(toAddress, amount)
    if (!intent) {
      setSettleStates((prev) => {
        const next = new Map(prev)
        next.set(key, { key, status: "failed" })
        return next
      })
      return
    }

    const result = await panHook.pollIntent(intent.id, (update: Intent) => {
      setSettleStates((prev) => {
        const next = new Map(prev)
        next.set(key, { key, status: "sending", intentStatus: update.status })
        return next
      })
    })

    if (result?.status === "completed") {
      setSettleStates((prev) => {
        const next = new Map(prev)
        next.set(key, {
          key,
          status: "completed",
          txHash: result.results?.[0]?.txHash,
        })
        return next
      })
      panHook.getBalances()
    } else {
      setSettleStates((prev) => {
        const next = new Map(prev)
        next.set(key, { key, status: "failed" })
        return next
      })
    }
  }

  return (
    <div className="flex flex-col gap-4 p-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={onBack}
          className="text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-5 w-5" />
          <span className="sr-only">Go back</span>
        </Button>
        <div className="flex-1">
          <h1 className="text-xl font-bold text-foreground">{group.name}</h1>
          <p className="text-sm text-muted-foreground">
            {group.members.length} members
          </p>
        </div>
        <Dialog open={addExpenseOpen} onOpenChange={setAddExpenseOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90">
              <Plus className="h-4 w-4" />
              Add expense
            </Button>
          </DialogTrigger>
          <DialogContent className="border-border bg-card text-card-foreground">
            <DialogHeader>
              <DialogTitle>Add expense</DialogTitle>
            </DialogHeader>
            <div className="flex flex-col gap-4 pt-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="expense-desc" className="text-foreground">Description</Label>
                <Input
                  id="expense-desc"
                  placeholder="e.g. Dinner at Luigi's"
                  className="border-border bg-secondary text-foreground placeholder:text-muted-foreground"
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="expense-amount" className="text-foreground">Amount (USDC)</Label>
                <Input
                  id="expense-amount"
                  type="number"
                  placeholder="0.00"
                  className="border-border bg-secondary font-mono text-foreground placeholder:text-muted-foreground"
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label className="text-foreground">Paid by</Label>
                <div className="flex flex-wrap gap-2">
                  {group.members.map((m) => (
                    <button
                      key={m.id}
                      className="rounded-full border border-border bg-secondary px-3 py-1.5 text-sm text-secondary-foreground transition-colors hover:bg-primary/10 hover:border-primary/30"
                    >
                      {m.name}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <Label className="text-foreground">Split between</Label>
                <p className="text-xs text-muted-foreground">
                  Split equally among all {group.members.length} members
                </p>
              </div>
              <Button
                className="mt-2 w-full bg-primary text-primary-foreground hover:bg-primary/90"
                onClick={() => setAddExpenseOpen(false)}
              >
                Add expense
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Members row */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {group.members.map((m) => (
          <div
            key={m.id}
            className="flex shrink-0 flex-col items-center gap-1"
          >
            <Avatar className="h-10 w-10 border-2 border-border">
              <AvatarFallback className="bg-secondary text-xs text-secondary-foreground">
                {m.avatar}
              </AvatarFallback>
            </Avatar>
            <span className="max-w-[56px] truncate text-xs text-muted-foreground">
              {m.name}
            </span>
          </div>
        ))}
      </div>

      {/* Balance summary */}
      <Card className="border-border bg-card p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Your balance</p>
            <p
              className={`font-mono text-2xl font-bold ${
                yourBalance > 0
                  ? "text-success"
                  : yourBalance < 0
                    ? "text-destructive"
                    : "text-foreground"
              }`}
            >
              {yourBalance > 0
                ? `+$${yourBalance.toFixed(2)}`
                : yourBalance < 0
                  ? `-$${Math.abs(yourBalance).toFixed(2)}`
                  : "$0.00"}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-muted-foreground">Total expenses</p>
            <p className="font-mono text-lg font-semibold text-foreground">
              ${group.totalExpenses.toFixed(2)}
            </p>
          </div>
        </div>
      </Card>

      {/* Tabs */}
      <Tabs defaultValue="expenses" className="w-full">
        <TabsList className="w-full bg-secondary">
          <TabsTrigger
            value="expenses"
            className="flex-1 data-[state=active]:bg-card data-[state=active]:text-foreground"
          >
            Expenses
          </TabsTrigger>
          <TabsTrigger
            value="balances"
            className="flex-1 data-[state=active]:bg-card data-[state=active]:text-foreground"
          >
            Balances
          </TabsTrigger>
        </TabsList>

        <TabsContent value="expenses" className="mt-3 flex flex-col gap-2">
          {groupExpenses.map((expense) => {
            const perPerson = expense.amount / expense.splitBetween.length
            return (
              <Card
                key={expense.id}
                className="flex items-center gap-3 border-border bg-card p-3"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary">
                  <Receipt className="h-5 w-5 text-muted-foreground" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">
                    {expense.description}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Paid by {expense.paidBy.name} &middot;{" "}
                    {new Date(expense.date).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-mono text-sm font-semibold text-foreground">
                    ${expense.amount.toFixed(2)}
                  </p>
                  <p className="font-mono text-xs text-muted-foreground">
                    ${perPerson.toFixed(2)}/ea
                  </p>
                </div>
              </Card>
            )
          })}
        </TabsContent>

        <TabsContent value="balances" className="mt-3 flex flex-col gap-3">
          {settlements.length === 0 ? (
            <Card className="flex flex-col items-center gap-2 border-border bg-card p-6 text-center">
              <p className="text-muted-foreground">All settled up!</p>
            </Card>
          ) : (
            settlements.map((s) => {
              const key = `${s.from.id}-${s.to.id}`
              const settleState = settleStates.get(key)
              const isSending = settleState?.status === "sending"
              const isCompleted = settleState?.status === "completed"
              const isFailed = settleState?.status === "failed"

              return (
                <Card
                  key={key}
                  className="flex items-center gap-3 border-border bg-card p-4"
                >
                  <Avatar className="h-9 w-9">
                    <AvatarFallback className="bg-destructive/10 text-xs text-destructive">
                      {s.from.avatar}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex flex-1 items-center gap-2">
                    <div className="flex-1">
                      <p className="text-sm text-foreground">
                        <span className="font-medium">{s.from.name}</span>
                      </p>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <span>owes</span>
                        <ArrowRightLeft className="h-3 w-3" />
                        <span className="font-medium text-foreground">{s.to.name}</span>
                      </div>
                      {isCompleted && settleState.txHash && (
                        <p className="mt-0.5 font-mono text-xs text-muted-foreground">
                          tx: {settleState.txHash.slice(0, 6)}...{settleState.txHash.slice(-4)}
                        </p>
                      )}
                      {isSending && settleState.intentStatus && (
                        <p className="mt-0.5 text-xs text-muted-foreground capitalize">
                          {settleState.intentStatus}...
                        </p>
                      )}
                    </div>
                    <p className="font-mono text-sm font-bold text-foreground">
                      ${s.amount.toFixed(2)}
                    </p>
                  </div>
                  {(s.from.id === "1" || s.to.id === "1") && (
                    <Button
                      size="sm"
                      className={`gap-1.5 ${
                        isCompleted
                          ? "bg-success/20 text-success"
                          : isFailed
                            ? "bg-destructive/20 text-destructive"
                            : "bg-primary text-primary-foreground hover:bg-primary/90"
                      }`}
                      onClick={() => {
                        if (s.from.id === "1") {
                          handleSettle(s.from.id, s.to.id, s.amount, s.to.address)
                        }
                      }}
                      disabled={isSending || isCompleted || s.from.id !== "1"}
                    >
                      {isSending ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : isCompleted ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <Zap className="h-3.5 w-3.5" />
                      )}
                      {isSending
                        ? "Sending..."
                        : isCompleted
                          ? "Paid!"
                          : isFailed
                            ? "Retry"
                            : s.from.id === "1"
                              ? "Pay"
                              : "Remind"}
                    </Button>
                  )}
                </Card>
              )
            })
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
