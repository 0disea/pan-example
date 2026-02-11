"use client"

import { useEffect } from "react"
import {
  ArrowUpRight,
  ArrowDownLeft,
  TrendingUp,
  Users,
  ChevronRight,
  Wallet,
} from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { FundWallet } from "@/components/fund-wallet"
import {
  groups,
  activityFeed,
  getYourNetBalance,
  calculateBalances,
} from "@/lib/mock-data"
import type { usePan } from "@/hooks/use-pan"

type DashboardProps = {
  onViewGroups: () => void
  onSend: () => void
  onRequest: () => void
  onGroupSelect: (id: string) => void
  panHook: ReturnType<typeof usePan>
}

export function Dashboard({
  onViewGroups,
  onSend,
  onRequest,
  onGroupSelect,
  panHook,
}: DashboardProps) {
  const netBalance = getYourNetBalance()
  const isPositive = netBalance >= 0

  useEffect(() => {
    if (!panHook.yields) {
      panHook.getYields()
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="flex flex-col gap-6 p-4">
      {/* Wallet balance card */}
      <Card className="relative overflow-hidden border-border bg-card p-6">
        <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-primary/5" />
        <div className="absolute -right-4 top-4 h-16 w-16 rounded-full bg-primary/10" />
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Wallet className="h-4 w-4 text-primary" />
            <p className="text-sm text-muted-foreground">Wallet balance</p>
          </div>
          <FundWallet />
        </div>
        <div className="mt-1 flex items-baseline gap-2">
          <span className="font-mono text-4xl font-bold tracking-tight text-foreground">
            ${panHook.totalUsdcBalance.toFixed(2)}
          </span>
          <span className="text-sm font-medium text-muted-foreground">USDC</span>
        </div>
        {panHook.wallet && (
          <p className="mt-1 font-mono text-xs text-muted-foreground">
            {panHook.wallet.address}
          </p>
        )}

        <div className="mt-4 flex gap-3">
          <Button
            className="flex-1 gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
            onClick={onSend}
          >
            <ArrowUpRight className="h-4 w-4" />
            Send
          </Button>
          <Button
            variant="outline"
            className="flex-1 gap-2 border-border text-foreground hover:bg-secondary bg-transparent"
            onClick={onRequest}
          >
            <ArrowDownLeft className="h-4 w-4" />
            Request
          </Button>
        </div>
      </Card>

      {/* Net balance + Earn stats row */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Net owed</p>
          <p
            className={`mt-1 font-mono text-xl font-bold ${
              isPositive ? "text-success" : "text-destructive"
            }`}
          >
            {isPositive ? "+" : "-"}${Math.abs(netBalance).toFixed(2)}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {isPositive ? "owed to you" : "you owe"}
          </p>
        </Card>
        <Card className="border-border bg-card p-4">
          <div className="flex items-center gap-1">
            <TrendingUp className="h-3 w-3 text-primary" />
            <p className="text-xs text-muted-foreground">Best APY</p>
          </div>
          <p className="mt-1 font-mono text-xl font-bold text-primary">
            {panHook.yields?.best?.apy?.toFixed(2) ?? "—"}%
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {panHook.yields?.best?.chain ?? "Loading..."}
          </p>
        </Card>
      </div>

      {/* Groups preview */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">Your groups</h2>
          <Button
            variant="ghost"
            size="sm"
            className="gap-1 text-primary hover:text-primary/80"
            onClick={onViewGroups}
          >
            View all
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
        <div className="flex flex-col gap-3">
          {groups.map((group) => {
            const settlements = calculateBalances(group.id)
            const yourSettlement = settlements.find(
              (s) => s.from.id === "1" || s.to.id === "1"
            )
            let balanceAmount = 0
            let balanceLabel = "Settled up"
            if (yourSettlement) {
              if (yourSettlement.to.id === "1") {
                balanceAmount = yourSettlement.amount
                balanceLabel = "you are owed"
              } else {
                balanceAmount = -yourSettlement.amount
                balanceLabel = "you owe"
              }
            }

            return (
              <Card
                key={group.id}
                className="cursor-pointer border-border bg-card p-4 transition-colors hover:bg-secondary/50"
                onClick={() => onGroupSelect(group.id)}
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <Users className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-foreground">{group.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {group.members.length} members
                    </p>
                  </div>
                  <div className="text-right">
                    <p
                      className={`font-mono text-sm font-semibold ${
                        balanceAmount > 0
                          ? "text-success"
                          : balanceAmount < 0
                            ? "text-destructive"
                            : "text-muted-foreground"
                      }`}
                    >
                      {balanceAmount > 0
                        ? `+$${balanceAmount.toFixed(2)}`
                        : balanceAmount < 0
                          ? `-$${Math.abs(balanceAmount).toFixed(2)}`
                          : "$0.00"}
                    </p>
                    <p className="text-xs text-muted-foreground">{balanceLabel}</p>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      </section>

      {/* Recent activity */}
      <section>
        <h2 className="mb-3 text-lg font-semibold text-foreground">
          Recent activity
        </h2>
        <div className="flex flex-col gap-2">
          {activityFeed.slice(0, 4).map((item) => (
            <Card
              key={item.id}
              className="flex items-center gap-3 border-border bg-card p-3"
            >
              <Avatar className="h-9 w-9 bg-secondary">
                <AvatarFallback className="bg-secondary text-xs text-secondary-foreground">
                  {item.user.avatar}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <p className="text-sm text-foreground">
                  <span className="font-medium">{item.user.name}</span>{" "}
                  <span className="text-muted-foreground">
                    {item.description}
                  </span>
                </p>
                {item.groupName && (
                  <p className="text-xs text-muted-foreground">
                    in {item.groupName}
                  </p>
                )}
              </div>
              {item.amount && (
                <span className="font-mono text-sm font-medium text-foreground">
                  ${item.amount.toFixed(2)}
                </span>
              )}
            </Card>
          ))}
        </div>
      </section>
    </div>
  )
}
