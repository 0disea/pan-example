"use client"

import { useState } from "react"
import { ArrowLeft, Check, Copy, ChevronDown } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Checkbox } from "@/components/ui/checkbox"
import { contacts } from "@/lib/mock-data"
import { cn } from "@/lib/utils"

type RequestFlowProps = {
  onBack: () => void
}

type Step = "select" | "amount" | "success"

export function RequestFlow({ onBack }: RequestFlowProps) {
  const [step, setStep] = useState<Step>("select")
  const [selectedContacts, setSelectedContacts] = useState<string[]>([])
  const [amount, setAmount] = useState("")
  const [note, setNote] = useState("")
  const [splitEvenly, setSplitEvenly] = useState(true)
  const [copied, setCopied] = useState(false)

  const selectedPeople = contacts.filter((c) =>
    selectedContacts.includes(c.id)
  )
  const perPerson = splitEvenly && selectedContacts.length > 0
    ? Number.parseFloat(amount || "0") / selectedContacts.length
    : Number.parseFloat(amount || "0")

  const toggleContact = (id: string) => {
    setSelectedContacts((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    )
  }

  if (step === "success") {
    return (
      <div className="flex flex-col items-center justify-center gap-6 p-4 pt-20">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
          <Check className="h-10 w-10 text-primary" />
        </div>
        <div className="text-center">
          <h2 className="text-2xl font-bold text-foreground">
            Request sent!
          </h2>
          <p className="mt-2 text-muted-foreground">
            Requested ${Number.parseFloat(amount).toFixed(2)} USDC
            {splitEvenly
              ? ` ($${perPerson.toFixed(2)} each)`
              : ""}{" "}
            from {selectedPeople.map((p) => p.name).join(", ")}
          </p>
        </div>
        <Button
          variant="outline"
          className="mt-2 gap-2 border-border text-foreground hover:bg-secondary bg-transparent"
          onClick={() => {
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
          }}
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 text-primary" />
              Copied!
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" />
              Copy payment link
            </>
          )}
        </Button>
        <Button
          className="w-full max-w-xs bg-primary text-primary-foreground hover:bg-primary/90"
          onClick={onBack}
        >
          Done
        </Button>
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
            else onBack()
          }}
          className="text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-5 w-5" />
          <span className="sr-only">Go back</span>
        </Button>
        <h1 className="text-xl font-bold text-foreground">Request USDC</h1>
      </div>

      {step === "select" && (
        <div className="flex flex-col gap-3">
          <p className="text-sm text-muted-foreground">
            Select who to request from
          </p>
          <div className="flex flex-col gap-2">
            {contacts.slice(1).map((c) => (
              <Card
                key={c.id}
                className={cn(
                  "flex cursor-pointer items-center gap-3 border-border bg-card p-3 transition-colors hover:bg-secondary/50",
                  selectedContacts.includes(c.id) && "border-primary bg-primary/5"
                )}
                onClick={() => toggleContact(c.id)}
              >
                <Checkbox
                  checked={selectedContacts.includes(c.id)}
                  className="border-border data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground"
                />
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
          <Button
            className="mt-4 w-full bg-primary text-primary-foreground hover:bg-primary/90"
            disabled={selectedContacts.length === 0}
            onClick={() => setStep("amount")}
          >
            Continue ({selectedContacts.length} selected)
          </Button>
        </div>
      )}

      {step === "amount" && (
        <div className="flex flex-col items-center gap-6 pt-4">
          <div className="flex items-center gap-2">
            <div className="flex -space-x-2">
              {selectedPeople.slice(0, 3).map((p) => (
                <Avatar key={p.id} className="h-8 w-8 border-2 border-background">
                  <AvatarFallback className="bg-secondary text-xs text-secondary-foreground">
                    {p.avatar}
                  </AvatarFallback>
                </Avatar>
              ))}
            </div>
            {selectedPeople.length > 3 && (
              <span className="text-sm text-muted-foreground">
                +{selectedPeople.length - 3} more
              </span>
            )}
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

          {selectedContacts.length > 1 && (
            <div className="flex items-center gap-3">
              <button
                className={cn(
                  "rounded-full border px-4 py-1.5 text-sm transition-colors",
                  splitEvenly
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-secondary text-secondary-foreground"
                )}
                onClick={() => setSplitEvenly(true)}
              >
                Split evenly
              </button>
              <button
                className={cn(
                  "rounded-full border px-4 py-1.5 text-sm transition-colors",
                  !splitEvenly
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-secondary text-secondary-foreground"
                )}
                onClick={() => setSplitEvenly(false)}
              >
                Full amount each
              </button>
            </div>
          )}

          {splitEvenly && selectedContacts.length > 1 && amount && (
            <p className="font-mono text-sm text-muted-foreground">
              ${perPerson.toFixed(2)} per person
            </p>
          )}

          <Input
            placeholder="What's this for? (optional)"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="mt-2 max-w-xs border-border bg-secondary text-center text-foreground placeholder:text-muted-foreground"
          />

          <Button
            className="mt-4 w-full max-w-xs bg-primary text-primary-foreground hover:bg-primary/90"
            disabled={!amount || Number.parseFloat(amount) <= 0}
            onClick={() => setStep("success")}
          >
            Send request
          </Button>
        </div>
      )}
    </div>
  )
}
