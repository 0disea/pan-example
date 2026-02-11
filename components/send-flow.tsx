"use client"

import { useState } from "react"
import { ArrowLeft, Check, Loader2, ChevronDown } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { contacts } from "@/lib/mock-data"
import { cn } from "@/lib/utils"
import type { usePan } from "@/hooks/use-pan"
import type { Intent } from "@odisea-labs/pan"

type SendFlowProps = {
  onBack: () => void
  panHook: ReturnType<typeof usePan>
}

type Step = "select" | "amount" | "confirm" | "sending" | "success"

export function SendFlow({ onBack, panHook }: SendFlowProps) {
  const [step, setStep] = useState<Step>("select")
  const [selectedContact, setSelectedContact] = useState<string | null>(null)
  const [amount, setAmount] = useState("")
  const [note, setNote] = useState("")
  const [intentStatus, setIntentStatus] = useState<string>("pending")
  const [txHash, setTxHash] = useState<string | null>(null)
  const [gasCost, setGasCost] = useState<number | null>(null)
  const [sendError, setSendError] = useState<string | null>(null)

  const contact = contacts.find((c) => c.id === selectedContact)
  const quickAmounts = [5, 10, 25, 50, 100]

  const handleSend = async () => {
    if (!contact) return
    setStep("sending")
    setSendError(null)

    const intent = await panHook.transfer(contact.address, Number.parseFloat(amount))
    if (!intent) {
      setSendError(panHook.error || "Transfer failed")
      setStep("confirm")
      return
    }

    // Poll intent for completion
    const result = await panHook.pollIntent(intent.id, (update: Intent) => {
      setIntentStatus(update.status)
    })

    if (result?.status === "completed") {
      setTxHash(result.results?.[0]?.txHash ?? null)
      setGasCost(result.totalGasCostUsd ?? null)
      setStep("success")
      // Refresh balances after successful transfer
      panHook.getBalances()
    } else {
      setSendError(result?.errorMessage || "Transfer failed")
      setStep("confirm")
    }
  }

  if (step === "success") {
    return (
      <div className="flex flex-col items-center justify-center gap-6 p-4 pt-20">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
          <Check className="h-10 w-10 text-primary" />
        </div>
        <div className="text-center">
          <h2 className="text-2xl font-bold text-foreground">Sent!</h2>
          <p className="mt-2 text-muted-foreground">
            ${Number.parseFloat(amount).toFixed(2)} USDC sent to {contact?.name}
          </p>
          {txHash && (
            <p className="mt-1 font-mono text-xs text-muted-foreground">
              tx: {txHash.slice(0, 6)}...{txHash.slice(-4)}
            </p>
          )}
          {gasCost !== null && (
            <p className="mt-0.5 font-mono text-xs text-muted-foreground">
              Gas: ${gasCost.toFixed(4)}
            </p>
          )}
        </div>
        <Button
          className="mt-4 w-full max-w-xs bg-primary text-primary-foreground hover:bg-primary/90"
          onClick={onBack}
        >
          Done
        </Button>
      </div>
    )
  }

  if (step === "sending") {
    return (
      <div className="flex flex-col items-center justify-center gap-6 p-4 pt-20">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <div className="text-center">
          <h2 className="text-xl font-bold text-foreground">Sending USDC</h2>
          <p className="mt-2 text-sm text-muted-foreground capitalize">
            {intentStatus === "pending" && "Preparing transaction..."}
            {intentStatus === "planning" && "Planning execution..."}
            {intentStatus === "executing" && "Executing on-chain..."}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4 p-4">
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => {
            if (step === "amount") setStep("select")
            else if (step === "confirm") setStep("amount")
            else onBack()
          }}
          className="text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-5 w-5" />
          <span className="sr-only">Go back</span>
        </Button>
        <h1 className="text-xl font-bold text-foreground">Send USDC</h1>
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-2 px-2">
        {["Select", "Amount", "Confirm"].map((label, i) => {
          const stepIndex = ["select", "amount", "confirm"].indexOf(step)
          return (
            <div key={label} className="flex flex-1 flex-col items-center gap-1">
              <div
                className={cn(
                  "h-1 w-full rounded-full",
                  i <= stepIndex ? "bg-primary" : "bg-secondary"
                )}
              />
              <span
                className={cn(
                  "text-xs",
                  i <= stepIndex
                    ? "text-primary"
                    : "text-muted-foreground"
                )}
              >
                {label}
              </span>
            </div>
          )
        })}
      </div>

      {/* Select recipient */}
      {step === "select" && (
        <div className="flex flex-col gap-3">
          <Input
            placeholder="Search by name or address..."
            className="border-border bg-secondary text-foreground placeholder:text-muted-foreground"
          />
          <div className="flex flex-col gap-2">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Contacts
            </p>
            {contacts.slice(1).map((c) => (
              <Card
                key={c.id}
                className={cn(
                  "flex cursor-pointer items-center gap-3 border-border bg-card p-3 transition-colors hover:bg-secondary/50",
                  selectedContact === c.id && "border-primary bg-primary/5"
                )}
                onClick={() => {
                  setSelectedContact(c.id)
                  setStep("amount")
                }}
              >
                <Avatar className="h-10 w-10">
                  <AvatarFallback className="bg-secondary text-xs text-secondary-foreground">
                    {c.avatar}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="font-medium text-foreground">{c.name}</p>
                  <p className="font-mono text-xs text-muted-foreground">
                    {c.address}
                  </p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Enter amount */}
      {step === "amount" && contact && (
        <div className="flex flex-col items-center gap-6 pt-4">
          <div className="flex items-center gap-2">
            <Avatar className="h-8 w-8">
              <AvatarFallback className="bg-secondary text-xs text-secondary-foreground">
                {contact.avatar}
              </AvatarFallback>
            </Avatar>
            <span className="font-medium text-foreground">{contact.name}</span>
          </div>

          <div className="flex items-baseline gap-1">
            <span className="text-4xl font-bold text-muted-foreground">$</span>
            <input
              type="text"
              inputMode="decimal"
              value={amount}
              onChange={(e) => {
                const val = e.target.value.replace(/[^0-9.]/g, "")
                if (val.split(".").length <= 2) setAmount(val)
              }}
              placeholder="0.00"
              className="w-40 bg-transparent text-center font-mono text-5xl font-bold text-foreground outline-none placeholder:text-muted-foreground/30"
              autoFocus
            />
          </div>

          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <span>USDC</span>
            <ChevronDown className="h-3.5 w-3.5" />
          </div>

          {/* Quick amounts */}
          <div className="flex gap-2">
            {quickAmounts.map((qa) => (
              <button
                key={qa}
                onClick={() => setAmount(String(qa))}
                className={cn(
                  "rounded-full border border-border px-4 py-1.5 font-mono text-sm transition-colors",
                  amount === String(qa)
                    ? "border-primary bg-primary/10 text-primary"
                    : "bg-secondary text-secondary-foreground hover:bg-primary/5"
                )}
              >
                ${qa}
              </button>
            ))}
          </div>

          <Input
            placeholder="Add a note (optional)"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="mt-2 max-w-xs border-border bg-secondary text-center text-foreground placeholder:text-muted-foreground"
          />

          <Button
            className="mt-4 w-full max-w-xs bg-primary text-primary-foreground hover:bg-primary/90"
            disabled={!amount || Number.parseFloat(amount) <= 0}
            onClick={() => setStep("confirm")}
          >
            Review
          </Button>
        </div>
      )}

      {/* Confirm */}
      {step === "confirm" && contact && (
        <div className="flex flex-col items-center gap-6 pt-4">
          <Card className="w-full max-w-sm border-border bg-card p-6">
            <div className="flex flex-col items-center gap-4">
              <Avatar className="h-16 w-16">
                <AvatarFallback className="bg-primary/10 text-lg text-primary">
                  {contact.avatar}
                </AvatarFallback>
              </Avatar>
              <div className="text-center">
                <p className="text-sm text-muted-foreground">Sending to</p>
                <p className="text-lg font-semibold text-foreground">{contact.name}</p>
                <p className="font-mono text-xs text-muted-foreground">
                  {contact.address}
                </p>
              </div>
              <div className="my-2 h-px w-full bg-border" />
              <div className="text-center">
                <p className="font-mono text-4xl font-bold text-foreground">
                  ${Number.parseFloat(amount).toFixed(2)}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">USDC</p>
              </div>
              {note && (
                <p className="rounded-lg bg-secondary px-3 py-2 text-sm text-secondary-foreground">
                  {`"${note}"`}
                </p>
              )}
              <div className="my-2 h-px w-full bg-border" />
              <div className="flex w-full items-center justify-between text-sm">
                <span className="text-muted-foreground">Network</span>
                <span className="font-mono text-foreground">Arbitrum Sepolia</span>
              </div>
            </div>
          </Card>

          {sendError && (
            <p className="text-sm text-destructive">{sendError}</p>
          )}

          <Button
            className="w-full max-w-sm gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
            onClick={handleSend}
            disabled={panHook.loading}
          >
            {panHook.loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Sending...
              </>
            ) : (
              "Confirm and send"
            )}
          </Button>
        </div>
      )}
    </div>
  )
}
