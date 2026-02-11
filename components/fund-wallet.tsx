"use client"

import { Coins } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

export function FundWallet() {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className="gap-2 border-border bg-transparent text-muted-foreground"
            disabled
          >
            <Coins className="h-3.5 w-3.5" />
            Get test USDC
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          <p>Testnet faucet temporarily unavailable</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}
