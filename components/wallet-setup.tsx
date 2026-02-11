"use client"

import { useState } from "react"
import { Wallet, Loader2, Check, Copy } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

type WalletSetupProps = {
  onComplete: () => void
  createWallet: () => Promise<unknown>
  loading: boolean
  error: string | null
}

export function WalletSetup({ onComplete, createWallet, loading, error }: WalletSetupProps) {
  const [walletAddress, setWalletAddress] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const handleCreate = async () => {
    const result = await createWallet() as { address?: string } | null
    if (result?.address) {
      setWalletAddress(result.address)
    }
  }

  if (walletAddress) {
    return (
      <div className="flex min-h-[80vh] flex-col items-center justify-center gap-6 p-4">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
          <Check className="h-10 w-10 text-primary" />
        </div>
        <div className="text-center">
          <h2 className="text-2xl font-bold text-foreground">Wallet created!</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Your multi-chain wallet is ready on Ethereum, Arbitrum, and Base testnets.
          </p>
        </div>
        <Card className="w-full max-w-sm border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Your wallet address</p>
          <div className="mt-1 flex items-center gap-2">
            <p className="flex-1 truncate font-mono text-sm text-foreground">{walletAddress}</p>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 shrink-0 text-muted-foreground hover:text-foreground"
              onClick={() => {
                navigator.clipboard.writeText(walletAddress)
                setCopied(true)
                setTimeout(() => setCopied(false), 2000)
              }}
            >
              {copied ? <Check className="h-4 w-4 text-primary" /> : <Copy className="h-4 w-4" />}
            </Button>
          </div>
        </Card>
        <Button
          className="w-full max-w-sm bg-primary text-primary-foreground hover:bg-primary/90"
          onClick={onComplete}
        >
          Continue to SplitFlow
        </Button>
      </div>
    )
  }

  return (
    <div className="flex min-h-[80vh] flex-col items-center justify-center gap-6 p-4">
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
        <Wallet className="h-10 w-10 text-primary" />
      </div>
      <div className="text-center">
        <h1 className="text-2xl font-bold text-foreground">Welcome to SplitFlow</h1>
        <p className="mt-2 max-w-xs text-sm text-muted-foreground">
          Create a wallet to split expenses, send USDC, and earn yield on your idle balance.
        </p>
      </div>
      <div className="flex w-full max-w-sm flex-col gap-3">
        <Card className="flex items-center gap-3 border-border bg-card p-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">1</div>
          <p className="text-sm text-foreground">Multi-chain wallet (ETH, Arbitrum, Base)</p>
        </Card>
        <Card className="flex items-center gap-3 border-border bg-card p-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">2</div>
          <p className="text-sm text-foreground">Send & settle debts with real USDC</p>
        </Card>
        <Card className="flex items-center gap-3 border-border bg-card p-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">3</div>
          <p className="text-sm text-foreground">Earn yield on idle USDC via DeFi</p>
        </Card>
      </div>
      {error && (
        <p className="text-sm text-destructive">{error}</p>
      )}
      <Button
        className="w-full max-w-sm gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
        onClick={handleCreate}
        disabled={loading}
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Creating wallet...
          </>
        ) : (
          <>
            <Wallet className="h-4 w-4" />
            Create wallet
          </>
        )}
      </Button>
    </div>
  )
}
