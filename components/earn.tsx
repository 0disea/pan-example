"use client"

import { useState, useEffect } from "react"
import {
  TrendingUp,
  ArrowDownToLine,
  ArrowUpFromLine,
  Loader2,
  Check,
  AlertCircle,
} from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { AllYieldsResponse, Intent } from "@odisea-labs/pan"

type EarnProps = {
  totalUsdcBalance: number
  yields: AllYieldsResponse | null
  loading: boolean
  error: string | null
  onGetYields: () => Promise<AllYieldsResponse | null>
  onLend: (amount: number) => Promise<{ id: string } | null>
  onWithdraw: (amount: number, chain?: string) => Promise<{ id: string } | null>
  onPollIntent: (intentId: string, onUpdate?: (intent: Intent) => void) => Promise<Intent | null>
  onRefreshBalances: () => Promise<unknown>
}

type IntentProgress = {
  id: string
  status: string
  action: "lend" | "withdraw"
  txHash?: string
  gasCostUsd?: number
}

export function Earn({
  totalUsdcBalance,
  yields,
  loading,
  error,
  onGetYields,
  onLend,
  onWithdraw,
  onPollIntent,
  onRefreshBalances,
}: EarnProps) {
  const [depositAmount, setDepositAmount] = useState("")
  const [withdrawAmount, setWithdrawAmount] = useState("")
  const [activeIntent, setActiveIntent] = useState<IntentProgress | null>(null)

  useEffect(() => {
    if (!yields) {
      onGetYields()
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const handleDeposit = async () => {
    const amount = Number.parseFloat(depositAmount)
    if (!amount || amount <= 0) return
    const intent = await onLend(amount)
    if (intent) {
      setActiveIntent({ id: intent.id, status: "pending", action: "lend" })
      setDepositAmount("")
      const result = await onPollIntent(intent.id, (update) => {
        setActiveIntent((prev) => prev ? { ...prev, status: update.status } : null)
      })
      if (result) {
        setActiveIntent({
          id: result.id,
          status: result.status,
          action: "lend",
          txHash: result.results?.[0]?.txHash,
          gasCostUsd: result.totalGasCostUsd,
        })
        await onRefreshBalances()
        setTimeout(() => setActiveIntent(null), 5000)
      }
    }
  }

  const handleWithdraw = async () => {
    const amount = Number.parseFloat(withdrawAmount)
    if (!amount || amount <= 0) return
    const intent = await onWithdraw(amount)
    if (intent) {
      setActiveIntent({ id: intent.id, status: "pending", action: "withdraw" })
      setWithdrawAmount("")
      const result = await onPollIntent(intent.id, (update) => {
        setActiveIntent((prev) => prev ? { ...prev, status: update.status } : null)
      })
      if (result) {
        setActiveIntent({
          id: result.id,
          status: result.status,
          action: "withdraw",
          txHash: result.results?.[0]?.txHash,
          gasCostUsd: result.totalGasCostUsd,
        })
        await onRefreshBalances()
        setTimeout(() => setActiveIntent(null), 5000)
      }
    }
  }

  const bestApy = yields?.best?.apy ?? 0
  const bestChain = yields?.best?.chain ?? "—"
  const bestReasoning = yields?.best?.reasoning ?? ""

  return (
    <div className="flex flex-col gap-6 p-4">
      <div>
        <h1 className="text-xl font-bold text-foreground">Earn</h1>
        <p className="text-sm text-muted-foreground">
          Earn yield on your idle USDC via DeFi lending
        </p>
      </div>

      {/* APY Card */}
      <Card className="relative overflow-hidden border-border bg-card p-6">
        <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-primary/5" />
        <div className="absolute -right-4 top-4 h-16 w-16 rounded-full bg-primary/10" />
        <div className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-primary" />
          <p className="text-sm font-medium text-muted-foreground">Best available APY</p>
        </div>
        <p className="mt-2 font-mono text-4xl font-bold tracking-tight text-foreground">
          {bestApy.toFixed(2)}%
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          on {bestChain}
        </p>
        {bestReasoning && (
          <p className="mt-2 text-xs text-muted-foreground">{bestReasoning}</p>
        )}
      </Card>

      {/* Wallet Balance */}
      <Card className="border-border bg-card p-4">
        <p className="text-sm text-muted-foreground">Available USDC</p>
        <p className="mt-1 font-mono text-2xl font-bold text-foreground">
          ${totalUsdcBalance.toFixed(2)}
        </p>
      </Card>

      {/* Intent Progress */}
      {activeIntent && (
        <Card className="border-border bg-card p-4">
          <div className="flex items-center gap-2">
            {activeIntent.status === "completed" ? (
              <Check className="h-4 w-4 text-primary" />
            ) : activeIntent.status === "failed" ? (
              <AlertCircle className="h-4 w-4 text-destructive" />
            ) : (
              <Loader2 className="h-4 w-4 animate-spin text-primary" />
            )}
            <p className="text-sm font-medium text-foreground">
              {activeIntent.action === "lend" ? "Deposit" : "Withdrawal"}{" "}
              {activeIntent.status === "completed"
                ? "completed"
                : activeIntent.status === "failed"
                  ? "failed"
                  : activeIntent.status}
            </p>
          </div>
          {activeIntent.txHash && (
            <p className="mt-1 font-mono text-xs text-muted-foreground">
              tx: {activeIntent.txHash.slice(0, 6)}...{activeIntent.txHash.slice(-4)}
            </p>
          )}
          {activeIntent.gasCostUsd !== undefined && (
            <p className="mt-0.5 text-xs text-muted-foreground">
              Gas: ${activeIntent.gasCostUsd.toFixed(4)}
            </p>
          )}
        </Card>
      )}

      {/* Deposit */}
      <Card className="border-border bg-card p-4">
        <div className="flex items-center gap-2 mb-3">
          <ArrowDownToLine className="h-4 w-4 text-primary" />
          <p className="font-medium text-foreground">Deposit USDC</p>
        </div>
        <div className="flex gap-2">
          <Input
            type="text"
            inputMode="decimal"
            placeholder="Amount"
            value={depositAmount}
            onChange={(e) => {
              const val = e.target.value.replace(/[^0-9.]/g, "")
              if (val.split(".").length <= 2) setDepositAmount(val)
            }}
            className="flex-1 border-border bg-secondary font-mono text-foreground placeholder:text-muted-foreground"
          />
          <Button
            className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
            onClick={handleDeposit}
            disabled={loading || !depositAmount || Number.parseFloat(depositAmount) <= 0}
          >
            {loading && activeIntent?.action === "lend" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              "Start earning"
            )}
          </Button>
        </div>
      </Card>

      {/* Withdraw */}
      <Card className="border-border bg-card p-4">
        <div className="flex items-center gap-2 mb-3">
          <ArrowUpFromLine className="h-4 w-4 text-muted-foreground" />
          <p className="font-medium text-foreground">Withdraw</p>
        </div>
        <div className="flex gap-2">
          <Input
            type="text"
            inputMode="decimal"
            placeholder="Amount"
            value={withdrawAmount}
            onChange={(e) => {
              const val = e.target.value.replace(/[^0-9.]/g, "")
              if (val.split(".").length <= 2) setWithdrawAmount(val)
            }}
            className="flex-1 border-border bg-secondary font-mono text-foreground placeholder:text-muted-foreground"
          />
          <Button
            variant="outline"
            className="gap-2 border-border bg-transparent text-foreground hover:bg-secondary"
            onClick={handleWithdraw}
            disabled={loading || !withdrawAmount || Number.parseFloat(withdrawAmount) <= 0}
          >
            {loading && activeIntent?.action === "withdraw" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              "Withdraw"
            )}
          </Button>
        </div>
      </Card>

      {/* All Rates */}
      {yields && yields.rates.length > 0 && (
        <section>
          <h2 className="mb-3 text-lg font-semibold text-foreground">All rates</h2>
          <div className="flex flex-col gap-2">
            {yields.rates.map((rate, i) => (
              <Card
                key={`${rate.chain}-${rate.asset}-${i}`}
                className="flex items-center justify-between border-border bg-card p-3"
              >
                <div>
                  <p className="text-sm font-medium text-foreground">{rate.chain}</p>
                  <p className="text-xs text-muted-foreground">{rate.asset}</p>
                </div>
                <p className="font-mono text-sm font-bold text-primary">
                  {rate.apy.toFixed(2)}%
                </p>
              </Card>
            ))}
          </div>
        </section>
      )}

      {error && (
        <p className="text-sm text-destructive">{error}</p>
      )}
    </div>
  )
}
